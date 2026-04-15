"use client";

import { ChatContainer } from "@/components/chat/ChatContainer";
import { CompletenessPanel } from "@/components/profile/CompletenessPanel";
import GenerationOverlay from "@/components/progress/GenerationOverlay";
import { useConversationStore } from "@/stores/useConversationStore";
import { useProfileStore } from "@/stores/useProfileStore";
import { useSettingsStore } from "@/stores/useSettingsStore";
import { useReportGeneration } from "@/hooks/useReportGeneration";
import { intakeAnswersToSummary } from "@/lib/intake/questions";
import { useEffect, useState, useCallback } from "react";
import { Settings, PanelLeftClose, PanelLeft, FileText, RotateCcw } from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function ChatPage() {
  const { activeConversationId, createConversation } = useConversationStore();
  const completeness = useProfileStore((s) => s.completeness);
  const intakeAnswers = useProfileStore((s) => s.intakeAnswers);
  const lastReportContent = useProfileStore((s) => s.lastReportContent);
  const setLastReportContent = useProfileStore((s) => s.setLastReportContent);
  const apiKey = useSettingsStore((s) => s.apiKey);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const { generate, isGenerating, pipelineStages, cancelGeneration } =
    useReportGeneration();
  const router = useRouter();

  useEffect(() => {
    if (!activeConversationId) {
      createConversation();
    }
  }, [activeConversationId, createConversation]);

  /** 重新生成报告（把对话中新信息也加进去） */
  const handleRegenerate = useCallback(async () => {
    if (!intakeAnswers) return;
    setIsRegenerating(true);

    try {
      // 收集对话中的额外信息
      const conversation = useConversationStore.getState().getActiveConversation();
      const chatMessages = conversation?.messages || [];
      const chatSummary = chatMessages
        .filter((m) => m.role === "user")
        .map((m) => m.content)
        .join("\n");

      const baseSummary = intakeAnswersToSummary(intakeAnswers);
      const fullSummary = chatSummary
        ? `${baseSummary}\n\n## 用户在对话中补充的信息\n${chatSummary}`
        : baseSummary;

      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (apiKey) headers["x-api-key"] = apiKey;

      const response = await fetch("/api/timeline", {
        method: "POST",
        headers,
        body: JSON.stringify({ summary: fullSummary }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error((data as { error?: string }).error || "生成失败");
      }

      const reader = response.body?.getReader();
      if (!reader) throw new Error("无法读取响应");

      const decoder = new TextDecoder();
      let buffer = "";
      let full = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        let currentEvent = "";
        for (const line of lines) {
          if (line.startsWith("event: ")) currentEvent = line.slice(7);
          else if (line.startsWith("data: ") && currentEvent === "token") {
            try {
              const parsed = JSON.parse(line.slice(6));
              full += parsed.content;
            } catch { /* ignore */ }
            currentEvent = "";
          }
        }
      }

      setLastReportContent(full);
      router.push("/");
    } catch (error) {
      alert(error instanceof Error ? error.message : "报告生成失败");
    } finally {
      setIsRegenerating(false);
    }
  }, [intakeAnswers, apiKey, setLastReportContent, router]);

  const hasReport = lastReportContent.length > 0;

  return (
    <div className="h-screen flex flex-col">
      <header className="h-14 border-b border-stone-200 flex items-center justify-between px-4 bg-white/80 backdrop-blur-sm flex-shrink-0">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="w-9 h-9 flex items-center justify-center rounded-lg text-stone-400 hover:text-stone-600 hover:bg-stone-100 transition-colors"
          >
            {sidebarOpen ? <PanelLeftClose size={20} /> : <PanelLeft size={20} />}
          </button>
          <h1 className="text-lg font-semibold text-stone-800">人生推演系统</h1>
          <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-600 font-medium">
            对话中
          </span>
        </div>
        <div className="flex items-center gap-2">
          {hasReport && (
            <Link
              href="/"
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-stone-500 border border-stone-200 rounded-lg hover:bg-stone-50 transition-colors"
            >
              <FileText size={14} />
              查看报告
            </Link>
          )}
          <button
            onClick={handleRegenerate}
            disabled={isRegenerating || !intakeAnswers}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-500 text-white rounded-lg text-xs font-medium hover:bg-indigo-600 transition-colors disabled:opacity-50"
          >
            <RotateCcw size={14} className={isRegenerating ? "animate-spin" : ""} />
            {isRegenerating ? "生成中..." : "重新生成报告"}
          </button>
          <Link
            href="/settings"
            className="w-9 h-9 flex items-center justify-center rounded-lg text-stone-400 hover:text-stone-600 hover:bg-stone-100 transition-colors"
          >
            <Settings size={20} />
          </Link>
        </div>
      </header>
      <div className="flex-1 flex overflow-hidden">
        {sidebarOpen && (
          <aside className="w-[300px] border-r border-stone-200 bg-white overflow-y-auto scrollbar-thin flex-shrink-0">
            <div className="p-4 border-b border-stone-100">
              <h2 className="text-sm font-semibold text-stone-700">信息完整度</h2>
            </div>
            <CompletenessPanel />
          </aside>
        )}
        <div className="flex-1 overflow-hidden">
          <ChatContainer />
        </div>
      </div>
      <GenerationOverlay
        stages={pipelineStages}
        onCancel={cancelGeneration}
        isVisible={isGenerating}
      />
    </div>
  );
}
