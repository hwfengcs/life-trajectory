"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { Report } from "@/types/report";
import { AlertTriangle, Download, FileText, BarChart3, BookOpen } from "lucide-react";

interface ReportViewerProps {
  report: Report;
}

type ViewMode = "narrative" | "analysis" | "timeline";

export function ReportViewer({ report }: ReportViewerProps) {
  const [viewMode, setViewMode] = useState<ViewMode>("narrative");

  const fullContent = report.sections
    .sort((a, b) => a.order - b.order)
    .map((s) => s.content)
    .join("\n\n");

  const handleExportMarkdown = () => {
    const blob = new Blob(
      [
        `# 人生推演分析报告\n\n> 生成时间：${new Date(report.createdAt).toLocaleString("zh-CN")}\n\n---\n\n**免责声明**：${report.disclaimer}\n\n---\n\n${fullContent}`,
      ],
      { type: "text/markdown;charset=utf-8" }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `人生推演报告_${new Date().toISOString().split("T")[0]}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* 免责声明横幅 */}
      <div
        className="flex items-start gap-3 p-4 rounded-xl mb-6"
        style={{
          background: "#FFF7ED",
          border: "1px solid #FED7AA",
        }}
      >
        <AlertTriangle size={20} className="text-amber-600 mt-0.5 flex-shrink-0" />
        <div className="text-sm text-stone-600">
          <p className="font-medium text-stone-700 mb-1">重要提示</p>
          <p>{report.disclaimer || "本报告由AI生成，仅供参考，不构成任何专业建议。所有分析基于您提供的有限信息和AI推理，可能存在偏见和局限。重大决策请咨询专业人士。"}</p>
        </div>
      </div>

      {/* 视图切换 + 导出 */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex gap-1 bg-stone-100 p-1 rounded-lg">
          {[
            { mode: "narrative" as const, icon: BookOpen, label: "叙事" },
            { mode: "analysis" as const, icon: BarChart3, label: "分析" },
            { mode: "timeline" as const, icon: FileText, label: "概览" },
          ].map(({ mode, icon: Icon, label }) => (
            <button
              key={mode}
              onClick={() => setViewMode(mode)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                viewMode === mode
                  ? "bg-white text-indigo-600 shadow-sm"
                  : "text-stone-500 hover:text-stone-700"
              }`}
            >
              <Icon size={16} />
              {label}
            </button>
          ))}
        </div>

        <button
          onClick={handleExportMarkdown}
          className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-stone-600 border border-stone-300 rounded-lg hover:bg-stone-50 transition-colors"
        >
          <Download size={16} />
          导出 Markdown
        </button>
      </div>

      {/* 报告内容 */}
      <div
        className="bg-white rounded-xl border border-stone-200 p-8"
        style={{ boxShadow: "0 1px 2px rgba(0,0,0,0.05)" }}
      >
        {viewMode === "narrative" ? (
          <div className="narrative-report">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {fullContent}
            </ReactMarkdown>
          </div>
        ) : viewMode === "analysis" ? (
          <div className="prose prose-stone max-w-none">
            {report.sections
              .filter((s) => s.type === "analysis")
              .map((section) => (
                <div key={section.id} className="mb-8">
                  <h3 className="text-lg font-semibold text-stone-800 mb-3">
                    {section.title}
                  </h3>
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {section.content}
                  </ReactMarkdown>
                </div>
              ))}
            {report.sections.filter((s) => s.type === "analysis").length === 0 && (
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {fullContent}
              </ReactMarkdown>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-stone-800">报告概览</h2>
            <div className="grid grid-cols-1 gap-4">
              {report.sections.map((section) => (
                <div
                  key={section.id}
                  className="p-4 rounded-lg border border-stone-200 hover:border-indigo-200 transition-colors"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                        section.type === "analysis"
                          ? "bg-blue-50 text-blue-600"
                          : section.type === "narrative"
                          ? "bg-amber-50 text-amber-600"
                          : "bg-green-50 text-green-600"
                      }`}
                    >
                      {section.type === "analysis"
                        ? "分析"
                        : section.type === "narrative"
                        ? "叙事"
                        : "建议"}
                    </span>
                    <h3 className="font-semibold text-stone-800">
                      {section.title}
                    </h3>
                  </div>
                  <p className="text-sm text-stone-500 line-clamp-3">
                    {section.content.slice(0, 200)}...
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
