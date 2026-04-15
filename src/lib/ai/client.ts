import OpenAI from "openai";

/**
 * 创建 OpenAI 兼容客户端（用于 DeepSeek）
 * 可接受外部传入的 apiKey，否则使用环境变量
 */
export function createAIClient(apiKey?: string): OpenAI {
  const key = apiKey || process.env.DEEPSEEK_API_KEY;
  const baseURL = process.env.DEEPSEEK_BASE_URL || "https://api.deepseek.com";

  if (!key) {
    throw new Error("未提供 API Key");
  }

  return new OpenAI({ apiKey: key, baseURL });
}
