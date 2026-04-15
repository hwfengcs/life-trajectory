export const MODEL_CONFIGS = {
  /** 访谈/对话用模型 */
  chat: {
    model: process.env.DEEPSEEK_MODEL || "deepseek-chat",
    temperature: 0.8,
    maxTokens: 2048,
    topP: 0.95,
  },
  /** 结构化提取用模型 */
  extraction: {
    model: process.env.DEEPSEEK_MODEL || "deepseek-chat",
    temperature: 0.2,
    maxTokens: 4096,
    topP: 0.9,
  },
  /** 分析/报告用模型 */
  analysis: {
    model: process.env.DEEPSEEK_MODEL || "deepseek-chat",
    temperature: 0.6,
    maxTokens: 8192,
    topP: 0.95,
  },
} as const;
