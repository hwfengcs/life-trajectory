/** 消息角色 */
export type MessageRole = "user" | "assistant" | "system";

/** 单条对话消息 */
export interface Message {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: number;
  /** 标记是否正在流式生成中 */
  isStreaming?: boolean;
}

/** 对话会话 */
export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  createdAt: number;
  updatedAt: number;
  /** 对话所处阶段 */
  phase: ConversationPhase;
}

/** 对话阶段 */
export type ConversationPhase =
  | "greeting"
  | "collecting"
  | "reviewing"
  | "analyzing"
  | "complete";
