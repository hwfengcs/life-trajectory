/** Agent 角色类型 */
export type AgentRole =
  | "conductor"
  | "interviewer"
  | "analyst"
  | "narrator"
  | "critic"
  | "assembly";

/** Agent 配置 */
export interface AgentConfig {
  role: AgentRole;
  name: string;
  model: string;
  temperature: number;
  maxTokens: number;
  systemPrompt: string;
}

/** Agent 执行结果 */
export interface AgentResult {
  role: AgentRole;
  content: string;
  metadata?: Record<string, unknown>;
  tokensUsed?: number;
  durationMs?: number;
}

/** 提问技巧 */
export type QuestionTechnique =
  | "open_exploration"
  | "hypothetical_scenario"
  | "contrast"
  | "retrospection"
  | "third_person"
  | "contradiction_reveal"
  | "quantitative_calibration"
  | "what_else_probe";

/** Conductor 输出 */
export interface ConductorOutput {
  next_target_dimension: string;
  suggested_technique: QuestionTechnique;
  should_explore_tension: boolean;
  tension_to_explore?: string | null;
  should_give_insight: boolean;
  insight_topic?: string | null;
  trust_level_assessment: number;
  segment_transition?: string | null;
  notes_for_interviewer: string;
}

/** 提取的信息 */
export interface ExtractedInfo {
  dimensionId: string;
  dimensionName: string;
  value: string;
  confidence: number;
  sourceMessageId: string;
}
