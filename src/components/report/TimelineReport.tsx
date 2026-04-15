"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Download, MessageCircle, RotateCcw, AlertTriangle } from "lucide-react";

interface TimelineReportProps {
  content: string;
  isStreaming: boolean;
  onExport: () => void;
  onAdjust: () => void;
  onRegenerate: () => void;
}

export function TimelineReport({
  content,
  isStreaming,
  onExport,
  onAdjust,
  onRegenerate,
}: TimelineReportProps) {
  return (
    <div className="w-full max-w-3xl mx-auto animate-fade-in">
      {/* 免责横幅 */}
      <div
        className="flex items-start gap-3 p-4 rounded-xl mb-6"
        style={{ background: "#FFF7ED", border: "1px solid #FED7AA" }}
      >
        <AlertTriangle size={18} className="text-amber-600 mt-0.5 flex-shrink-0" />
        <p className="text-xs text-stone-500 leading-relaxed">
          本报告由AI基于您提供的有限信息生成，仅供参考，不构成任何专业建议。人生充满不确定性，实际发展可能与推演有很大出入。重大决策请咨询专业人士。
        </p>
      </div>

      {/* 报告内容 */}
      <div
        className="bg-white rounded-2xl border border-stone-200 px-8 py-10"
        style={{ boxShadow: "0 2px 12px rgba(0,0,0,0.04)" }}
      >
        <div className={`prose prose-stone max-w-none ${isStreaming ? "streaming-cursor" : ""}`}>
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              h1: ({ children }) => (
                <h1 className="text-2xl font-bold text-stone-900 mt-0 mb-4 pb-3 border-b border-stone-200">
                  {children}
                </h1>
              ),
              h2: ({ children }) => (
                <h2 className="text-xl font-bold text-stone-800 mt-8 mb-3">{children}</h2>
              ),
              h3: ({ children }) => (
                <h3 className="text-lg font-semibold text-stone-800 mt-6 mb-2">{children}</h3>
              ),
              p: ({ children }) => (
                <p className="mb-3 text-stone-700 leading-relaxed text-[15px]">{children}</p>
              ),
              ul: ({ children }) => (
                <ul className="list-disc pl-5 mb-3 space-y-1 text-stone-700 text-[15px]">{children}</ul>
              ),
              ol: ({ children }) => (
                <ol className="list-decimal pl-5 mb-3 space-y-1 text-stone-700 text-[15px]">{children}</ol>
              ),
              strong: ({ children }) => (
                <strong className="font-semibold text-stone-900">{children}</strong>
              ),
              blockquote: ({ children }) => (
                <blockquote className="border-l-3 border-amber-400 bg-amber-50/50 pl-4 py-2 my-4 text-sm text-stone-600 italic rounded-r-lg">
                  {children}
                </blockquote>
              ),
              hr: () => <hr className="my-8 border-stone-200" />,
            }}
          >
            {content}
          </ReactMarkdown>
        </div>
      </div>

      {/* 底部操作按钮 */}
      {!isStreaming && content.length > 100 && (
        <div className="mt-8 flex flex-col items-center gap-4 animate-slide-up delay-300">
          <div className="flex flex-wrap justify-center gap-3">
            <button
              onClick={onExport}
              className="flex items-center gap-2 px-5 py-2.5 bg-white border border-stone-300 rounded-xl text-sm font-medium text-stone-700 hover:bg-stone-50 hover:-translate-y-0.5 hover:shadow-md transition-all duration-200"
              style={{ boxShadow: "0 1px 2px rgba(0,0,0,0.04)" }}
            >
              <Download size={16} />
              导出 Markdown
            </button>
            <button
              onClick={onRegenerate}
              className="flex items-center gap-2 px-5 py-2.5 bg-white border border-stone-300 rounded-xl text-sm font-medium text-stone-700 hover:bg-stone-50 hover:-translate-y-0.5 hover:shadow-md transition-all duration-200"
              style={{ boxShadow: "0 1px 2px rgba(0,0,0,0.04)" }}
            >
              <RotateCcw size={16} />
              重新生成
            </button>
            <button
              onClick={onAdjust}
              className="flex items-center gap-2 px-5 py-2.5 bg-indigo-500 text-white rounded-xl text-sm font-medium hover:bg-indigo-600 hover:-translate-y-0.5 hover:shadow-lg transition-all duration-200 animate-pulse-glow"
              style={{ boxShadow: "0 2px 8px rgba(99,102,241,0.3)" }}
            >
              <MessageCircle size={16} />
              对结果有疑问？聊聊
            </button>
          </div>
          <p className="text-xs text-stone-400">
            对时间线不满意？可以进入对话模式，告诉AI你想调整哪些假设
          </p>
        </div>
      )}
    </div>
  );
}
