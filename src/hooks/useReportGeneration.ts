"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { useProfileStore } from "@/stores/useProfileStore";
import { useSettingsStore } from "@/stores/useSettingsStore";
import { useReportStore } from "@/stores/useReportStore";
import { useConversationStore } from "@/stores/useConversationStore";
import type { Report, ReportSection } from "@/types/report";
import type { AgentRole } from "@/types/agent";

export function useReportGeneration() {
  const router = useRouter();
  const { profile, completeness } = useProfileStore();
  const apiKey = useSettingsStore((s) => s.apiKey);
  const activeConversationId = useConversationStore(
    (s) => s.activeConversationId
  );
  const {
    isGenerating,
    pipelineStages,
    startGeneration,
    updateStageStatus,
    completeGeneration,
    failGeneration,
    resetPipeline,
  } = useReportStore();

  const generate = useCallback(async () => {
    if (!activeConversationId) return;

    startGeneration();

    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (apiKey) {
        headers["x-api-key"] = apiKey;
      }

      const response = await fetch("/api/analyze", {
        method: "POST",
        headers,
        body: JSON.stringify({ profile, completeness }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          (errorData as { error?: string }).error || `请求失败: ${response.status}`
        );
      }

      const reader = response.body?.getReader();
      if (!reader) throw new Error("无法读取响应流");

      const decoder = new TextDecoder();
      let buffer = "";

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
            try {
              const parsed = JSON.parse(data);

              switch (currentEvent) {
                case "stage_start":
                  updateStageStatus(
                    parsed.agent as AgentRole,
                    "running"
                  );
                  break;
                case "stage_complete":
                  updateStageStatus(
                    parsed.agent as AgentRole,
                    "completed",
                    parsed.preview
                  );
                  break;
                case "stage_error":
                  updateStageStatus(
                    parsed.agent as AgentRole,
                    "failed"
                  );
                  break;
                case "report_complete": {
                  const report: Report = {
                    id: crypto.randomUUID(),
                    conversationId: activeConversationId,
                    profileId: profile.id,
                    status: "completed",
                    sections: [
                      {
                        id: "1",
                        title: "综合分析",
                        content: parsed.content || parsed.report || "",
                        type: "analysis",
                        order: 1,
                      },
                    ],
                    disclaimer:
                      "本报告由AI生成，仅供参考，不构成任何专业建议。所有分析基于您提供的有限信息和AI推理，可能存在偏见和局限。重大决策请咨询专业人士。",
                    createdAt: Date.now(),
                    completedAt: Date.now(),
                    pipeline: {
                      currentStep: 5,
                      totalSteps: 5,
                      steps: useReportStore.getState().pipelineStages,
                    },
                  };
                  completeGeneration(report);
                  router.push("/report");
                  break;
                }
                case "error":
                  throw new Error(parsed.message || "报告生成失败");
              }
            } catch (e) {
              if (
                e instanceof Error &&
                e.message !== "报告生成失败"
              ) {
                // 忽略 JSON 解析错误
              } else {
                throw e;
              }
            }
            currentEvent = "";
          }
        }
      }
    } catch (error) {
      const errorMsg =
        error instanceof Error ? error.message : "报告生成失败";
      failGeneration(errorMsg);
    }
  }, [
    activeConversationId,
    apiKey,
    profile,
    completeness,
    startGeneration,
    updateStageStatus,
    completeGeneration,
    failGeneration,
    router,
  ]);

  return {
    generate,
    isGenerating,
    pipelineStages,
    cancelGeneration: resetPipeline,
  };
}
