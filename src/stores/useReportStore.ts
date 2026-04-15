import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Report, PipelineStep, PipelineState } from "@/types/report";
import type { AgentRole } from "@/types/agent";

/** Agent 显示名称 */
const AGENT_LABELS: Record<string, string> = {
  conductor: "指挥者",
  analyst: "分析师",
  narrator: "叙事者",
  critic: "审评者",
  assembly: "报告组装",
};

/** 流水线初始步骤 */
function createInitialPipeline(): PipelineStep[] {
  const roles: AgentRole[] = [
    "conductor",
    "analyst",
    "narrator",
    "critic",
    "assembly",
  ];
  return roles.map((role) => ({
    agent: role,
    label: AGENT_LABELS[role] ?? role,
    status: "pending",
  }));
}

interface ReportState {
  reports: Report[];
  currentReport: Report | null;
  isGenerating: boolean;
  pipelineStages: PipelineStep[];

  startGeneration: () => void;
  updateStageStatus: (
    agent: AgentRole,
    status: PipelineStep["status"],
    preview?: string
  ) => void;
  completeGeneration: (report: Report) => void;
  failGeneration: (error: string) => void;
  resetPipeline: () => void;
}

export const useReportStore = create<ReportState>()(
  persist(
    (set, get) => ({
      reports: [],
      currentReport: null,
      isGenerating: false,
      pipelineStages: [],

      startGeneration: () => {
        const stages = createInitialPipeline();
        set({
          isGenerating: true,
          currentReport: null,
          pipelineStages: stages,
        });
      },

      updateStageStatus: (agent, status, preview) => {
        set((state) => ({
          pipelineStages: state.pipelineStages.map((step) =>
            step.agent === agent
              ? {
                  ...step,
                  status,
                  preview: preview ?? step.preview,
                  startedAt:
                    status === "running" ? Date.now() : step.startedAt,
                  completedAt:
                    status === "completed" || status === "failed"
                      ? Date.now()
                      : step.completedAt,
                }
              : step
          ),
        }));
      },

      completeGeneration: (report) => {
        set((state) => ({
          isGenerating: false,
          currentReport: report,
          reports: [...state.reports, report],
        }));
      },

      failGeneration: (error) => {
        console.error("报告生成失败:", error);
        set({ isGenerating: false });
      },

      resetPipeline: () => {
        set({
          isGenerating: false,
          currentReport: null,
          pipelineStages: [],
        });
      },
    }),
    {
      name: "report-store",
    }
  )
);
