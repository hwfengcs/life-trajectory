/** 信息域 */
export type DomainKey = "A" | "B" | "C" | "D" | "E" | "F";

/** 域标签映射 */
export const DOMAIN_LABELS: Record<DomainKey, string> = {
  A: "硬性事实",
  B: "软性特质",
  C: "关系网络",
  D: "环境背景",
  E: "时间线索",
  F: "张力矛盾",
};

/** 维度项 */
export interface DimensionItem {
  id: string;           // e.g. "A1.1"
  domain: DomainKey;
  dimension: string;    // e.g. "教育背景"
  label: string;        // e.g. "学历层次"
  priority: 1 | 2 | 3; // 3=必要, 2=重要, 1=补充
  weight: number;       // 完整度计算权重
  value: unknown;       // 实际采集到的值
  confidence: number;   // 0-1 置信度
  source: string[];     // 来源消息 ID 列表
}

/** 完整的用户画像 */
export interface PersonProfile {
  id: string;
  domains: Record<DomainKey, DomainData>;
  completeness: number; // 0-100 总完整度
  updatedAt: number;
}

/** 单个域的数据 */
export interface DomainData {
  key: DomainKey;
  label: string;
  dimensions: DimensionItem[];
  completeness: number; // 0-100 域完整度
}

/** 完整度分数 */
export interface CompletenessScores {
  overall: number;
  domains: Record<DomainKey, number>;
}
