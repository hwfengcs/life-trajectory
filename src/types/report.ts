import type { AgentRole } from "./agent";

/** 报告状态 */
export type ReportStatus =
  | "idle"
  | "generating"
  | "completed"
  | "failed";

/** 报告章节 */
export interface ReportSection {
  id: string;
  title: string;
  content: string;
  type: "analysis" | "narrative" | "recommendation";
  order: number;
}

/** 完整报告 */
export interface Report {
  id: string;
  conversationId: string;
  profileId: string;
  status: ReportStatus;
  sections: ReportSection[];
  disclaimer: string;
  createdAt: number;
  completedAt?: number;
  pipeline: PipelineState;
}

/** 流水线状态 */
export interface PipelineState {
  currentStep: number;
  totalSteps: number;
  steps: PipelineStep[];
}

/** 单个流水线步骤 */
export interface PipelineStep {
  agent: AgentRole;
  label: string;
  status: "pending" | "running" | "completed" | "failed";
  startedAt?: number;
  completedAt?: number;
  preview?: string;
}
