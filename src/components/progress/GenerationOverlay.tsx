"use client";

import { Loader2, Check, Circle, X } from "lucide-react";
import type { PipelineStep } from "@/types/report";

/** Agent 步骤卡片 */
function AgentStepCard({ step }: { step: PipelineStep }) {
  const colorMap: Record<string, string> = {
    conductor: "#8B5CF6",
    analyst: "#3B82F6",
    narrator: "#F59E0B",
    critic: "#EF4444",
    assembly: "#22C55E",
  };

  const color = colorMap[step.agent] ?? "#6B7280";

  return (
    <div className="flex items-center gap-3 rounded-lg border border-gray-100 bg-gray-50 px-4 py-3">
      {/* 状态指示 */}
      <div className="flex-shrink-0">
        {step.status === "pending" && (
          <Circle size={18} style={{ color }} className="opacity-40" />
        )}
        {step.status === "running" && (
          <Loader2
            size={18}
            style={{ color }}
            className="animate-spin"
          />
        )}
        {step.status === "completed" && (
          <Check size={18} style={{ color }} />
        )}
        {step.status === "failed" && (
          <X size={18} className="text-red-500" />
        )}
      </div>

      {/* 步骤信息 */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span
            className="inline-block h-2 w-2 rounded-full"
            style={{ backgroundColor: color }}
          />
          <span
            className={`text-sm font-medium ${
              step.status === "pending"
                ? "text-gray-400"
                : step.status === "failed"
                  ? "text-red-500"
                  : "text-gray-700"
            }`}
          >
            {step.label}
          </span>
        </div>
        {step.preview && (
          <p className="mt-1 truncate text-xs text-gray-400">
            {step.preview}
          </p>
        )}
      </div>

      {/* 状态文字 */}
      <span
        className={`flex-shrink-0 text-xs ${
          step.status === "pending"
            ? "text-gray-300"
            : step.status === "running"
              ? "text-blue-500"
              : step.status === "completed"
                ? "text-green-500"
                : "text-red-500"
        }`}
      >
        {step.status === "pending" && "等待中"}
        {step.status === "running" && "运行中..."}
        {step.status === "completed" && "已完成"}
        {step.status === "failed" && "失败"}
      </span>
    </div>
  );
}

interface GenerationOverlayProps {
  stages: PipelineStep[];
  onCancel: () => void;
  isVisible: boolean;
}

export default function GenerationOverlay({
  stages,
  onCancel,
  isVisible,
}: GenerationOverlayProps) {
  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="mx-4 w-full max-w-md rounded-xl bg-white p-6 shadow-2xl">
        {/* 标题 */}
        <h2 className="mb-5 text-center text-lg font-semibold text-gray-800">
          正在生成分析报告...
        </h2>

        {/* 步骤列表 */}
        <div className="flex flex-col gap-2.5">
          {stages.map((step) => (
            <AgentStepCard key={step.agent} step={step} />
          ))}
        </div>

        {/* 取消按钮 */}
        <button
          type="button"
          onClick={onCancel}
          className="mt-6 w-full rounded-lg border border-gray-200 py-2.5 text-sm font-medium text-gray-500 transition-colors hover:bg-gray-50 hover:text-gray-700"
        >
          取消生成
        </button>
      </div>
    </div>
  );
}
