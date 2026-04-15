"use client";

import { useCallback } from "react";
import { useConversationStore } from "@/stores/useConversationStore";
import { useSettingsStore } from "@/stores/useSettingsStore";
import { useProfileStore } from "@/stores/useProfileStore";
import { parseExtractedInfo, mergeExtractedInfo } from "@/lib/profile/extractor";
import type { Message } from "@/types/chat";

/** 剥离 <extracted> 标签 */
export function stripExtractedTags(content: string): string {
  return content.replace(/<extracted>[\s\S]*?<\/extracted>/g, "").trim();
}

/** 解析 SSE 流并逐步更新消息 */
async function consumeSSEStream(
  response: Response,
  convId: string,
  aiMessageId: string,
  updateMessage: (cid: string, mid: string, content: string) => void,
) {
  const reader = response.body?.getReader();
  if (!reader) throw new Error("无法读取响应流");

  const decoder = new TextDecoder();
  let buffer = "";
  let fullContent = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() || "";

    let currentEvent = "";
    for (const line of lines) {
      if (line.startsWith("event: ")) {
        currentEvent = line.slice(7);
      } else if (line.startsWith("data: ") && currentEvent) {
        const data = line.slice(6);
        if (currentEvent === "token") {
          try {
            const parsed = JSON.parse(data);
            fullContent += parsed.content;
            updateMessage(convId, aiMessageId, fullContent);
          } catch {
            // 忽略解析错误
          }
        } else if (currentEvent === "error") {
          try {
            const parsed = JSON.parse(data);
            throw new Error(parsed.message || "流式传输错误");
          } catch (e) {
            if (e instanceof Error && e.message !== "流式传输错误") {
              throw e;
            }
          }
        }
        currentEvent = "";
      }
    }
  }

  return fullContent;
}

export function useChat() {
  const {
    activeConversationId,
    addMessage,
    updateMessage,
    setMessageStreaming,
    setStreaming,
    isStreaming,
    createConversation,
    getActiveConversation,
  } = useConversationStore();

  const apiKey = useSettingsStore((s) => s.apiKey);

  /** 构建请求 headers */
  const buildHeaders = useCallback(() => {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (apiKey) {
      headers["x-api-key"] = apiKey;
    }
    return headers;
  }, [apiKey]);

  /** 构建请求 body */
  const buildBody = useCallback(
    (historyMessages: Array<{ role: string; content: string }>) => {
      return JSON.stringify({
        messages: historyMessages,
        profile: useProfileStore.getState().profile,
        completeness: useProfileStore.getState().completeness,
        turnCount: historyMessages.filter((m) => m.role === "user").length,
        trustLevel: 0,
        intakeAnswers: useProfileStore.getState().intakeAnswers,
      });
    },
    []
  );

  /** 提取信息并更新 Profile */
  const extractAndUpdate = useCallback(
    (fullContent: string, aiMessageId: string) => {
      if (!fullContent) return;
      const extractions = parseExtractedInfo(fullContent);
      if (extractions.length > 0) {
        const currentProfile = useProfileStore.getState().profile;
        const updatedProfile = mergeExtractedInfo(
          currentProfile,
          extractions,
          aiMessageId
        );
        useProfileStore.getState().updateProfile(updatedProfile);
      }
    },
    []
  );

  /**
   * AI 主动开场 — intake 完成后调用，不创建用户消息
   */
  const triggerAIGreeting = useCallback(async () => {
    let convId = activeConversationId;
    if (!convId) {
      convId = createConversation();
    }

    // 只创建 AI 消息占位，不创建用户消息
    const aiMessageId = crypto.randomUUID();
    const aiMessage: Message = {
      id: aiMessageId,
      role: "assistant",
      content: "",
      timestamp: Date.now(),
      isStreaming: true,
    };
    addMessage(convId, aiMessage);
    setStreaming(true);

    try {
      // 获取报告摘要（如果有）
      const lastReport = useProfileStore.getState().lastReportContent;
      const reportSnippet = lastReport
        ? lastReport.slice(0, 800).replace(/\n{3,}/g, "\n\n")
        : "";

      const greetingInstruction = reportSnippet
        ? `[系统指令：用户刚看完AI生成的人生时间线报告，现在想进一步讨论。以下是报告的关键内容摘要：\n\n${reportSnippet}\n\n请以小析的身份基于报告内容主动开场。先简短总结报告中最值得关注的1-2个发现，然后问用户对哪部分最想深入聊，或者有什么想调整的假设。语气自然亲切。]`
        : "[系统指令：用户刚完成基础信息填写，请根据已知信息主动开始对话。不要说'你好，我已经填完基础信息了'之类的话，直接以小析的身份基于已知信息自然开场，像老朋友一样开始聊。]";

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: buildHeaders(),
        body: buildBody([
          {
            role: "user",
            content: greetingInstruction,
          },
        ]),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          (errorData as { error?: string }).error ||
            `请求失败: ${response.status}`
        );
      }

      const fullContent = await consumeSSEStream(
        response,
        convId,
        aiMessageId,
        updateMessage
      );

      setMessageStreaming(convId, aiMessageId, false);
      extractAndUpdate(fullContent, aiMessageId);
    } catch (error) {
      const errorMsg =
        error instanceof Error ? error.message : "连接失败";
      updateMessage(convId!, aiMessageId, `抱歉，出现了错误：${errorMsg}`);
      setMessageStreaming(convId!, aiMessageId, false);
    } finally {
      setStreaming(false);
    }
  }, [
    activeConversationId,
    addMessage,
    updateMessage,
    setMessageStreaming,
    setStreaming,
    createConversation,
    buildHeaders,
    buildBody,
    extractAndUpdate,
  ]);

  /**
   * 用户发送消息
   */
  const sendMessage = useCallback(
    async (content: string) => {
      let convId = activeConversationId;
      if (!convId) {
        convId = createConversation();
      }

      // 添加用户消息
      const userMessage: Message = {
        id: crypto.randomUUID(),
        role: "user",
        content,
        timestamp: Date.now(),
      };
      addMessage(convId, userMessage);

      // 创建 AI 消息占位
      const aiMessageId = crypto.randomUUID();
      const aiMessage: Message = {
        id: aiMessageId,
        role: "assistant",
        content: "",
        timestamp: Date.now(),
        isStreaming: true,
      };
      addMessage(convId, aiMessage);
      setStreaming(true);

      try {
        const conversation = useConversationStore
          .getState()
          .conversations.find((c) => c.id === convId);
        const historyMessages = (conversation?.messages || [])
          .filter((m) => m.id !== aiMessageId)
          .map((m) => ({
            role: m.role,
            content: stripExtractedTags(m.content),
          }));

        const response = await fetch("/api/chat", {
          method: "POST",
          headers: buildHeaders(),
          body: buildBody(historyMessages),
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(
            (errorData as { error?: string }).error ||
              `请求失败: ${response.status}`
          );
        }

        const fullContent = await consumeSSEStream(
          response,
          convId!,
          aiMessageId,
          updateMessage
        );

        setMessageStreaming(convId!, aiMessageId, false);
        extractAndUpdate(fullContent, aiMessageId);
      } catch (error) {
        const errorMsg =
          error instanceof Error ? error.message : "发送消息失败";
        updateMessage(convId!, aiMessageId, `抱歉，出现了错误：${errorMsg}`);
        setMessageStreaming(convId!, aiMessageId, false);
      } finally {
        setStreaming(false);
      }
    },
    [
      activeConversationId,
      addMessage,
      updateMessage,
      setMessageStreaming,
      setStreaming,
      createConversation,
      buildHeaders,
      buildBody,
      extractAndUpdate,
    ]
  );

  return {
    sendMessage,
    triggerAIGreeting,
    isStreaming,
    activeConversation: getActiveConversation(),
  };
}
