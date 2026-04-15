import type { AgentRole } from "@/types/agent";
import type { PipelineStep } from "@/types/report";

/** 流水线阶段（用于 UI 展示） */
export type PipelineStage = {
  agent: AgentRole;
  label: string;
  status: "pending" | "running" | "completed" | "failed";
  preview?: string;
};

/** 获取报告生成流水线的初始 5 个阶段 */
export function getInitialPipelineStages(): PipelineStage[] {
  return [
    {
      agent: "conductor",
      label: "调度编排",
      status: "pending",
    },
    {
      agent: "analyst",
      label: "深度分析",
      status: "pending",
    },
    {
      agent: "narrator",
      label: "叙事生成",
      status: "pending",
    },
    {
      agent: "critic",
      label: "质量审查",
      status: "pending",
    },
    {
      agent: "conductor",
      label: "报告组装",
      status: "pending",
    },
  ];
}

/** 将 PipelineStage 数组转为 PipelineStep 数组（用于持久化） */
export function stagesToSteps(stages: PipelineStage[]): PipelineStep[] {
  return stages.map((stage) => ({
    agent: stage.agent,
    label: stage.label,
    status: stage.status,
    preview: stage.preview,
  }));
}
