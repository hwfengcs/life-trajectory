/** 应用设置 */
export interface AppSettings {
  /** DeepSeek API Key（客户端存储） */
  apiKey: string;
  /** API Base URL */
  baseUrl: string;
  /** 模型名称 */
  model: string;
  /** 采集模式 */
  collectionMode: "quick" | "deep";
  /** 是否显示 token 统计 */
  showTokenCount: boolean;
  /** 主题 */
  theme: "light" | "dark" | "system";
}
