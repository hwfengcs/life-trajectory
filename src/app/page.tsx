"use client";

import { useState, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { IntakeFlow } from "@/components/intake/IntakeFlow";
import { TimelineReport } from "@/components/report/TimelineReport";
import { useSettingsStore } from "@/stores/useSettingsStore";
import { useProfileStore } from "@/stores/useProfileStore";
import {
  type IntakeAnswers,
  intakeAnswersToSummary,
} from "@/lib/intake/questions";
import { Shield, Loader2 } from "lucide-react";
import Link from "next/link";

type PageState = "welcome" | "intake" | "generating" | "report";

export default function HomePage() {
  const [pageState, setPageState] = useState<PageState>("welcome");
  const [agreed, setAgreed] = useState(false);
  const [reportContent, setReportContent] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const answersRef = useRef<IntakeAnswers | null>(null);

  const router = useRouter();
  const apiKey = useSettingsStore((s) => s.apiKey);
  const applyIntakeData = useProfileStore((s) => s.applyIntakeData);
  const setLastReportContent = useProfileStore((s) => s.setLastReportContent);

  /** 问卷完成 → 开始生成 */
  const handleIntakeComplete = useCallback(
    async (answers: IntakeAnswers) => {
      answersRef.current = answers;
      applyIntakeData(answers);
      setPageState("generating");
      setReportContent("");
      setError(null);
      setIsStreaming(true);

      try {
        const summary = intakeAnswersToSummary(answers);
        const headers: Record<string, string> = {
          "Content-Type": "application/json",
        };
        if (apiKey) {
          headers["x-api-key"] = apiKey;
        }

        const response = await fetch("/api/timeline", {
          method: "POST",
          headers,
          body: JSON.stringify({ summary }),
        });

        if (!response.ok) {
          const data = await response.json().catch(() => ({}));
          throw new Error(
            (data as { error?: string }).error || `请求失败: ${response.status}`
          );
        }

        const reader = response.body?.getReader();
        if (!reader) throw new Error("无法读取响应流");

        const decoder = new TextDecoder();
        let buffer = "";
        let full = "";

        // 切到报告页，流式显示
        setPageState("report");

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
                  full += parsed.content;
                  setReportContent(full);
                } catch {
                  /* ignore */
                }
              } else if (currentEvent === "error") {
                try {
                  const parsed = JSON.parse(data);
                  throw new Error(parsed.message || "生成失败");
                } catch (e) {
                  if (e instanceof Error) throw e;
                }
              }
              currentEvent = "";
            }
          }
        }
      } catch (e) {
        const msg = e instanceof Error ? e.message : "生成失败";
        setError(msg);
        if (reportContent.length < 50) {
          setPageState("generating"); // 还没内容就出错了，停留在生成页
        }
      } finally {
        setIsStreaming(false);
      }
    },
    [apiKey, applyIntakeData, reportContent.length]
  );

  /** 导出 Markdown */
  const handleExport = useCallback(() => {
    const blob = new Blob(
      [`# 人生时间线推演报告\n\n> 生成时间：${new Date().toLocaleString("zh-CN")}\n\n---\n\n${reportContent}`],
      { type: "text/markdown;charset=utf-8" }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `人生时间线_${new Date().toISOString().split("T")[0]}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }, [reportContent]);

  /** 进入对话微调 */
  const handleAdjust = useCallback(() => {
    setLastReportContent(reportContent);
    router.push("/chat");
  }, [router, reportContent, setLastReportContent]);

  /** 重新生成 */
  const handleRegenerate = useCallback(() => {
    if (answersRef.current) {
      handleIntakeComplete(answersRef.current);
    }
  }, [handleIntakeComplete]);

  // ==================== 渲染 ====================

  // --- 生成中 ---
  if (pageState === "generating") {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center px-4">
        <div className="text-center animate-fade-in">
          <div className="w-20 h-20 rounded-full bg-indigo-50 flex items-center justify-center mx-auto mb-6 animate-pulse-glow">
            <Loader2 size={36} className="text-indigo-500 animate-spin" />
          </div>
          <h2 className="text-xl font-bold text-stone-800 mb-3 animate-slide-up">
            正在生成你的人生时间线
          </h2>
          <p className="text-stone-500 text-sm mb-4 animate-slide-up delay-150">
            AI 正在分析你的信息，推演未来可能的发展路径...
          </p>

          {/* Shimmer 进度条 */}
          <div className="w-64 h-1.5 bg-stone-100 rounded-full mx-auto overflow-hidden mb-4">
            <div className="h-full rounded-full animate-shimmer" style={{ background: "linear-gradient(90deg, #6366F1 0%, #8B5CF6 50%, #6366F1 100%)", backgroundSize: "200% 100%" }} />
          </div>

          <p className="text-stone-400 text-xs animate-slide-up delay-300">通常需要 30 秒到 1 分钟</p>

          {error && (
            <div className="mt-6 px-4 py-3 bg-red-50 rounded-xl text-sm text-red-600 max-w-md mx-auto animate-scale-in">
              {error}
              <button
                onClick={handleRegenerate}
                className="block mt-2 text-red-500 underline mx-auto"
              >
                重试
              </button>
            </div>
          )}
        </div>
      </main>
    );
  }

  // --- 报告展示 ---
  if (pageState === "report") {
    return (
      <main className="min-h-screen px-4 py-10">
        <div className="text-center mb-8 animate-slide-up">
          <h1 className="text-2xl font-bold text-stone-800">你的人生时间线</h1>
          <p className="text-sm text-stone-400 mt-1">
            基于你提供的信息，AI 推演的未来可能路径
          </p>
        </div>
        <TimelineReport
          content={reportContent}
          isStreaming={isStreaming}
          onExport={handleExport}
          onAdjust={handleAdjust}
          onRegenerate={handleRegenerate}
        />

        {error && !isStreaming && (
          <div className="mt-4 text-center">
            <p className="text-sm text-red-500">{error}</p>
          </div>
        )}
      </main>
    );
  }

  // --- 问卷 ---
  if (pageState === "intake") {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center px-4 py-10">
        <IntakeFlow onComplete={handleIntakeComplete} />
      </main>
    );
  }

  // --- 欢迎页 ---
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-xl mx-auto">
        <div className="text-center mb-8 animate-slide-up">
          <h1 className="text-3xl font-bold text-stone-800 mb-3">
            人生推演系统
          </h1>
          <p className="text-lg text-stone-500">
            回答几个问题，AI 帮你推演人生时间线
          </p>
          <p className="text-sm text-stone-400 mt-1">
            全程约 2-3 分钟，无需注册
          </p>
        </div>

        {/* 说明卡片 */}
        <div
          className="rounded-xl p-6 mb-8"
          style={{ background: "#FFF7ED", border: "1px solid #FED7AA" }}
        >
          <div className="flex items-start gap-3 mb-3">
            <Shield size={20} className="text-amber-600 mt-0.5 flex-shrink-0" />
            <p className="text-base font-medium text-stone-800">
              这不是算命，不是预言。
            </p>
          </div>
          <div className="text-sm text-stone-600 leading-relaxed space-y-2 ml-8">
            <p>
              你回答一系列关于自身情况的问题，AI 基于这些信息推演一份可能的人生时间线。结果仅供参考，帮你看清现状、拓宽视角。
            </p>
            <p>
              所有数据仅存储在你的浏览器中，不会上传到除 AI API 外的任何服务器。
            </p>
            <p className="text-xs text-stone-500 mt-3">
              本产品基于AI推理，可能存在偏见和局限。不构成任何专业建议。
            </p>
          </div>
        </div>

        {/* 流程说明 */}
        <div className="flex items-center justify-center gap-3 mb-8 text-sm text-stone-400">
          <span className="flex items-center gap-1.5">
            <span className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs font-bold">1</span>
            填问卷
          </span>
          <span className="w-6 h-px bg-stone-300" />
          <span className="flex items-center gap-1.5">
            <span className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs font-bold">2</span>
            AI 分析
          </span>
          <span className="w-6 h-px bg-stone-300" />
          <span className="flex items-center gap-1.5">
            <span className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs font-bold">3</span>
            看时间线
          </span>
        </div>

        {/* 免责勾选 */}
        <div className="flex items-center justify-center gap-2 mb-6">
          <input
            type="checkbox"
            id="agree"
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
            className="w-4 h-4 rounded border-stone-300 text-indigo-500 focus:ring-indigo-500"
          />
          <label htmlFor="agree" className="text-sm text-stone-600">
            我已了解本产品的局限性，结果仅供参考
          </label>
        </div>

        {/* 开始按钮 */}
        <div className="text-center mb-6">
          <button
            onClick={() => setPageState("intake")}
            disabled={!agreed}
            className="px-8 py-3 rounded-full font-semibold text-white transition-all duration-150"
            style={{
              background: "#6366F1",
              opacity: agreed ? 1 : 0.5,
              cursor: agreed ? "pointer" : "not-allowed",
              boxShadow: agreed ? "0 4px 6px -1px rgba(99,102,241,0.3)" : "none",
            }}
          >
            开始填写问卷
          </button>
        </div>

        <div className="text-center">
          <Link
            href="/settings"
            className="text-sm text-stone-400 hover:text-indigo-500 transition-colors"
          >
            设置 API Key →
          </Link>
        </div>
      </div>
    </main>
  );
}
