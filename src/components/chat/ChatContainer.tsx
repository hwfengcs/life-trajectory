"use client";

import { useEffect, useRef } from "react";
import { MessageList } from "./MessageList";
import { ChatInput } from "./ChatInput";
import { TypingIndicator } from "./TypingIndicator";
import { useChat } from "@/hooks/useChat";
import { useConversationStore } from "@/stores/useConversationStore";
import { useProfileStore } from "@/stores/useProfileStore";

export function ChatContainer() {
  const { sendMessage, triggerAIGreeting, isStreaming } = useChat();
  const activeConversation = useConversationStore((s) => {
    const conv = s.conversations.find((c) => c.id === s.activeConversationId);
    return conv;
  });
  const messages = activeConversation?.messages || [];
  const intakeCompleted = useProfileStore((s) => s.intakeCompleted);
  const hasTriggeredRef = useRef(false);

  // intake 完成后，AI 主动开场（不需要用户先发消息）
  useEffect(() => {
    if (
      intakeCompleted &&
      messages.length === 0 &&
      !isStreaming &&
      !hasTriggeredRef.current
    ) {
      hasTriggeredRef.current = true;
      const timer = setTimeout(() => {
        triggerAIGreeting();
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [intakeCompleted, messages.length, isStreaming, triggerAIGreeting]);

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto scrollbar-thin">
        <div className="max-w-[800px] mx-auto px-4 py-6">
          {messages.length === 0 && !intakeCompleted ? (
            <div className="flex flex-col items-center justify-center h-full min-h-[400px] text-center">
              <div className="w-16 h-16 rounded-full bg-[rgba(16,185,129,0.1)] flex items-center justify-center mb-4">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                </svg>
              </div>
              <h2 className="text-xl font-semibold text-stone-800 mb-2">
                开始对话
              </h2>
              <p className="text-stone-500 max-w-md">
                请先在首页填写基础信息，然后开始与小析深度对话。
              </p>
            </div>
          ) : messages.length === 0 && intakeCompleted ? (
            <div className="flex flex-col items-center justify-center h-full min-h-[400px] text-center">
              <div className="w-12 h-12 rounded-full bg-indigo-50 flex items-center justify-center mb-4 animate-pulse">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#6366F1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                </svg>
              </div>
              <p className="text-stone-500">小析正在根据你的信息准备开场...</p>
            </div>
          ) : (
            <MessageList messages={messages} />
          )}
          {isStreaming && !messages.some((m) => m.isStreaming) && (
            <TypingIndicator />
          )}
        </div>
      </div>
      <ChatInput onSend={sendMessage} disabled={isStreaming} />
    </div>
  );
}
