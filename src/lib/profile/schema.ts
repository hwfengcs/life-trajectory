import type { DomainKey, DimensionItem, PersonProfile, DomainData } from "@/types/profile";

/** 完整的维度定义（6域 × 24维度 × 106子项） */
export const DIMENSION_SCHEMA: DimensionItem[] = [
  // === A域：硬性事实 ===
  // A1. 教育背景
  { id: "A1.1", domain: "A", dimension: "教育背景", label: "学历层次", priority: 3, weight: 3, value: null, confidence: 0, source: [] },
  { id: "A1.2", domain: "A", dimension: "教育背景", label: "院校层次", priority: 3, weight: 3, value: null, confidence: 0, source: [] },
  { id: "A1.3", domain: "A", dimension: "教育背景", label: "专业方向", priority: 3, weight: 3, value: null, confidence: 0, source: [] },
  { id: "A1.4", domain: "A", dimension: "教育背景", label: "学业表现", priority: 2, weight: 2, value: null, confidence: 0, source: [] },
  { id: "A1.5", domain: "A", dimension: "教育背景", label: "技能证书", priority: 1, weight: 1, value: null, confidence: 0, source: [] },
  { id: "A1.6", domain: "A", dimension: "教育背景", label: "教育转折", priority: 2, weight: 2, value: null, confidence: 0, source: [] },
  // A2. 职业与收入
  { id: "A2.1", domain: "A", dimension: "职业与收入", label: "当前职业状态", priority: 3, weight: 3, value: null, confidence: 0, source: [] },
  { id: "A2.2", domain: "A", dimension: "职业与收入", label: "工作经历时间线", priority: 3, weight: 3, value: null, confidence: 0, source: [] },
  { id: "A2.3", domain: "A", dimension: "职业与收入", label: "收入结构", priority: 3, weight: 3, value: null, confidence: 0, source: [] },
  { id: "A2.4", domain: "A", dimension: "职业与收入", label: "收入增长轨迹", priority: 2, weight: 2, value: null, confidence: 0, source: [] },
  { id: "A2.5", domain: "A", dimension: "职业与收入", label: "职业技能栈", priority: 2, weight: 2, value: null, confidence: 0, source: [] },
  { id: "A2.6", domain: "A", dimension: "职业与收入", label: "行业人脉资源", priority: 1, weight: 1, value: null, confidence: 0, source: [] },
  // A3. 财务状况
  { id: "A3.1", domain: "A", dimension: "财务状况", label: "资产结构", priority: 3, weight: 3, value: null, confidence: 0, source: [] },
  { id: "A3.2", domain: "A", dimension: "财务状况", label: "负债结构", priority: 3, weight: 3, value: null, confidence: 0, source: [] },
  { id: "A3.3", domain: "A", dimension: "财务状况", label: "月度现金流", priority: 2, weight: 2, value: null, confidence: 0, source: [] },
  { id: "A3.4", domain: "A", dimension: "财务状况", label: "保险配置", priority: 1, weight: 1, value: null, confidence: 0, source: [] },
  { id: "A3.5", domain: "A", dimension: "财务状况", label: "家庭财务义务", priority: 2, weight: 2, value: null, confidence: 0, source: [] },
  // A4. 健康状况
  { id: "A4.1", domain: "A", dimension: "健康状况", label: "已知健康问题", priority: 3, weight: 3, value: null, confidence: 0, source: [] },
  { id: "A4.2", domain: "A", dimension: "健康状况", label: "体检指标趋势", priority: 1, weight: 1, value: null, confidence: 0, source: [] },
  { id: "A4.3", domain: "A", dimension: "健康状况", label: "心理健康", priority: 2, weight: 2, value: null, confidence: 0, source: [] },
  { id: "A4.4", domain: "A", dimension: "健康状况", label: "生活习惯", priority: 2, weight: 2, value: null, confidence: 0, source: [] },
  { id: "A4.5", domain: "A", dimension: "健康状况", label: "家族病史", priority: 2, weight: 2, value: null, confidence: 0, source: [] },
  { id: "A4.6", domain: "A", dimension: "健康状况", label: "生育相关", priority: 1, weight: 1, value: null, confidence: 0, source: [] },
  // A5. 户籍与身份
  { id: "A5.1", domain: "A", dimension: "户籍与身份", label: "户籍所在地", priority: 2, weight: 2, value: null, confidence: 0, source: [] },
  { id: "A5.2", domain: "A", dimension: "户籍与身份", label: "当前居住地", priority: 3, weight: 3, value: null, confidence: 0, source: [] },
  { id: "A5.3", domain: "A", dimension: "户籍与身份", label: "房产与落户", priority: 2, weight: 2, value: null, confidence: 0, source: [] },
  { id: "A5.4", domain: "A", dimension: "户籍与身份", label: "特殊身份", priority: 1, weight: 1, value: null, confidence: 0, source: [] },

  // === B域：软性特质 ===
  // B1. 性格特质
  { id: "B1.1", domain: "B", dimension: "性格特质", label: "大五人格倾向", priority: 2, weight: 2, value: null, confidence: 0, source: [] },
  { id: "B1.2", domain: "B", dimension: "性格特质", label: "行动模式", priority: 3, weight: 3, value: null, confidence: 0, source: [] },
  { id: "B1.3", domain: "B", dimension: "性格特质", label: "自我认知偏差", priority: 2, weight: 2, value: null, confidence: 0, source: [] },
  { id: "B1.4", domain: "B", dimension: "性格特质", label: "压力应对模式", priority: 2, weight: 2, value: null, confidence: 0, source: [] },
  // B2. 价值观体系
  { id: "B2.1", domain: "B", dimension: "价值观体系", label: "人生价值排序", priority: 3, weight: 3, value: null, confidence: 0, source: [] },
  { id: "B2.2", domain: "B", dimension: "价值观体系", label: "工作观", priority: 3, weight: 3, value: null, confidence: 0, source: [] },
  { id: "B2.3", domain: "B", dimension: "价值观体系", label: "金钱观", priority: 2, weight: 2, value: null, confidence: 0, source: [] },
  { id: "B2.4", domain: "B", dimension: "价值观体系", label: "家庭观", priority: 2, weight: 2, value: null, confidence: 0, source: [] },
  { id: "B2.5", domain: "B", dimension: "价值观体系", label: "价值观稳定度", priority: 1, weight: 1, value: null, confidence: 0, source: [] },
  // B3. 风险偏好
  { id: "B3.1", domain: "B", dimension: "风险偏好", label: "财务风险偏好", priority: 2, weight: 2, value: null, confidence: 0, source: [] },
  { id: "B3.2", domain: "B", dimension: "风险偏好", label: "职业风险偏好", priority: 3, weight: 3, value: null, confidence: 0, source: [] },
  { id: "B3.3", domain: "B", dimension: "风险偏好", label: "生活风险偏好", priority: 1, weight: 1, value: null, confidence: 0, source: [] },
  { id: "B3.4", domain: "B", dimension: "风险偏好", label: "过往冒险实例", priority: 3, weight: 3, value: null, confidence: 0, source: [] },
  // B4. 情绪与心理模式
  { id: "B4.1", domain: "B", dimension: "情绪与心理模式", label: "情绪基线", priority: 2, weight: 2, value: null, confidence: 0, source: [] },
  { id: "B4.2", domain: "B", dimension: "情绪与心理模式", label: "焦虑源图谱", priority: 3, weight: 3, value: null, confidence: 0, source: [] },
  { id: "B4.3", domain: "B", dimension: "情绪与心理模式", label: "满足感来源", priority: 3, weight: 3, value: null, confidence: 0, source: [] },
  { id: "B4.4", domain: "B", dimension: "情绪与心理模式", label: "遗憾清单", priority: 2, weight: 2, value: null, confidence: 0, source: [] },
  { id: "B4.5", domain: "B", dimension: "情绪与心理模式", label: "恐惧清单", priority: 2, weight: 2, value: null, confidence: 0, source: [] },
  // B5. 野心与欲望
  { id: "B5.1", domain: "B", dimension: "野心与欲望", label: "显性目标", priority: 3, weight: 3, value: null, confidence: 0, source: [] },
  { id: "B5.2", domain: "B", dimension: "野心与欲望", label: "隐性渴望", priority: 2, weight: 2, value: null, confidence: 0, source: [] },
  { id: "B5.3", domain: "B", dimension: "野心与欲望", label: "无限制测试", priority: 2, weight: 2, value: null, confidence: 0, source: [] },
  { id: "B5.4", domain: "B", dimension: "野心与欲望", label: "榜样人物", priority: 1, weight: 1, value: null, confidence: 0, source: [] },
  { id: "B5.5", domain: "B", dimension: "野心与欲望", label: "底线", priority: 3, weight: 3, value: null, confidence: 0, source: [] },

  // === C域：关系网络 ===
  // C1. 原生家庭
  { id: "C1.1", domain: "C", dimension: "原生家庭", label: "家庭结构", priority: 3, weight: 3, value: null, confidence: 0, source: [] },
  { id: "C1.2", domain: "C", dimension: "原生家庭", label: "父母背景", priority: 3, weight: 3, value: null, confidence: 0, source: [] },
  { id: "C1.3", domain: "C", dimension: "原生家庭", label: "家庭经济基底", priority: 2, weight: 2, value: null, confidence: 0, source: [] },
  { id: "C1.4", domain: "C", dimension: "原生家庭", label: "家庭关系质量", priority: 2, weight: 2, value: null, confidence: 0, source: [] },
  { id: "C1.5", domain: "C", dimension: "原生家庭", label: "家庭期望", priority: 3, weight: 3, value: null, confidence: 0, source: [] },
  { id: "C1.6", domain: "C", dimension: "原生家庭", label: "代际传递", priority: 1, weight: 1, value: null, confidence: 0, source: [] },
  // C2. 亲密关系
  { id: "C2.1", domain: "C", dimension: "亲密关系", label: "当前状态", priority: 3, weight: 3, value: null, confidence: 0, source: [] },
  { id: "C2.2", domain: "C", dimension: "亲密关系", label: "伴侣画像", priority: 3, weight: 3, value: null, confidence: 0, source: [] },
  { id: "C2.3", domain: "C", dimension: "亲密关系", label: "关系质量", priority: 2, weight: 2, value: null, confidence: 0, source: [] },
  { id: "C2.4", domain: "C", dimension: "亲密关系", label: "权力动态", priority: 2, weight: 2, value: null, confidence: 0, source: [] },
  { id: "C2.5", domain: "C", dimension: "亲密关系", label: "对方人生规划", priority: 3, weight: 3, value: null, confidence: 0, source: [] },
  { id: "C2.6", domain: "C", dimension: "亲密关系", label: "规划兼容度", priority: 3, weight: 3, value: null, confidence: 0, source: [] },
  { id: "C2.7", domain: "C", dimension: "亲密关系", label: "对方家庭影响", priority: 2, weight: 2, value: null, confidence: 0, source: [] },
  // C3. 社交网络
  { id: "C3.1", domain: "C", dimension: "社交网络", label: "核心圈层", priority: 2, weight: 2, value: null, confidence: 0, source: [] },
  { id: "C3.2", domain: "C", dimension: "社交网络", label: "职业人脉", priority: 1, weight: 1, value: null, confidence: 0, source: [] },
  { id: "C3.3", domain: "C", dimension: "社交网络", label: "社交风格", priority: 1, weight: 1, value: null, confidence: 0, source: [] },
  { id: "C3.4", domain: "C", dimension: "社交网络", label: "缺失连接", priority: 2, weight: 2, value: null, confidence: 0, source: [] },
  // C4. 扩展家庭与社会责任
  { id: "C4.1", domain: "C", dimension: "扩展家庭", label: "赡养责任", priority: 2, weight: 2, value: null, confidence: 0, source: [] },
  { id: "C4.2", domain: "C", dimension: "扩展家庭", label: "已有子女", priority: 3, weight: 3, value: null, confidence: 0, source: [] },
  { id: "C4.3", domain: "C", dimension: "扩展家庭", label: "长期义务关系", priority: 1, weight: 1, value: null, confidence: 0, source: [] },

  // === D域：环境背景 ===
  // D1. 城市与区域
  { id: "D1.1", domain: "D", dimension: "城市与区域", label: "当前城市特征", priority: 2, weight: 2, value: null, confidence: 0, source: [] },
  { id: "D1.2", domain: "D", dimension: "城市与区域", label: "城市偏好与约束", priority: 3, weight: 3, value: null, confidence: 0, source: [] },
  { id: "D1.3", domain: "D", dimension: "城市与区域", label: "城市机会窗口", priority: 2, weight: 2, value: null, confidence: 0, source: [] },
  // D2. 行业与市场
  { id: "D2.1", domain: "D", dimension: "行业与市场", label: "行业生命周期", priority: 3, weight: 3, value: null, confidence: 0, source: [] },
  { id: "D2.2", domain: "D", dimension: "行业与市场", label: "AI替代风险", priority: 2, weight: 2, value: null, confidence: 0, source: [] },
  { id: "D2.3", domain: "D", dimension: "行业与市场", label: "薪资天花板", priority: 2, weight: 2, value: null, confidence: 0, source: [] },
  { id: "D2.4", domain: "D", dimension: "行业与市场", label: "跨城市可迁移性", priority: 1, weight: 1, value: null, confidence: 0, source: [] },
  { id: "D2.5", domain: "D", dimension: "行业与市场", label: "相邻可转换行业", priority: 2, weight: 2, value: null, confidence: 0, source: [] },
  // D3. 宏观趋势
  { id: "D3.1", domain: "D", dimension: "宏观趋势", label: "人口结构影响", priority: 1, weight: 1, value: null, confidence: 0, source: [] },
  { id: "D3.2", domain: "D", dimension: "宏观趋势", label: "技术变革影响", priority: 2, weight: 2, value: null, confidence: 0, source: [] },
  { id: "D3.3", domain: "D", dimension: "宏观趋势", label: "政策变化影响", priority: 2, weight: 2, value: null, confidence: 0, source: [] },
  { id: "D3.4", domain: "D", dimension: "宏观趋势", label: "经济周期影响", priority: 1, weight: 1, value: null, confidence: 0, source: [] },
  // D4. 文化与制度约束
  { id: "D4.1", domain: "D", dimension: "文化与制度", label: "地域文化规范", priority: 1, weight: 1, value: null, confidence: 0, source: [] },
  { id: "D4.2", domain: "D", dimension: "文化与制度", label: "体制内外差异", priority: 2, weight: 2, value: null, confidence: 0, source: [] },
  { id: "D4.3", domain: "D", dimension: "文化与制度", label: "社会流动性", priority: 1, weight: 1, value: null, confidence: 0, source: [] },

  // === E域：时间线索 ===
  // E1. 当前人生阶段
  { id: "E1.1", domain: "E", dimension: "当前人生阶段", label: "生命阶段标定", priority: 3, weight: 3, value: null, confidence: 0, source: [] },
  { id: "E1.2", domain: "E", dimension: "当前人生阶段", label: "阶段典型挑战", priority: 2, weight: 2, value: null, confidence: 0, source: [] },
  // E2. 关键截止日期与窗口期
  { id: "E2.1", domain: "E", dimension: "关键时间窗口", label: "教育类截止日期", priority: 3, weight: 3, value: null, confidence: 0, source: [] },
  { id: "E2.2", domain: "E", dimension: "关键时间窗口", label: "职业类截止日期", priority: 2, weight: 2, value: null, confidence: 0, source: [] },
  { id: "E2.3", domain: "E", dimension: "关键时间窗口", label: "关系类截止日期", priority: 2, weight: 2, value: null, confidence: 0, source: [] },
  { id: "E2.4", domain: "E", dimension: "关键时间窗口", label: "生理类截止日期", priority: 1, weight: 1, value: null, confidence: 0, source: [] },
  { id: "E2.5", domain: "E", dimension: "关键时间窗口", label: "财务类截止日期", priority: 2, weight: 2, value: null, confidence: 0, source: [] },
  { id: "E2.6", domain: "E", dimension: "关键时间窗口", label: "政策类截止日期", priority: 2, weight: 2, value: null, confidence: 0, source: [] },
  // E3. 人生里程碑时间线
  { id: "E3.1", domain: "E", dimension: "人生里程碑", label: "已发生里程碑", priority: 2, weight: 2, value: null, confidence: 0, source: [] },
  { id: "E3.2", domain: "E", dimension: "人生里程碑", label: "计划中里程碑", priority: 3, weight: 3, value: null, confidence: 0, source: [] },
  { id: "E3.3", domain: "E", dimension: "人生里程碑", label: "社会时钟压力", priority: 2, weight: 2, value: null, confidence: 0, source: [] },
  // E4. 速度与节奏
  { id: "E4.1", domain: "E", dimension: "速度与节奏", label: "节奏偏好", priority: 1, weight: 1, value: null, confidence: 0, source: [] },
  { id: "E4.2", domain: "E", dimension: "速度与节奏", label: "目标兑现率", priority: 2, weight: 2, value: null, confidence: 0, source: [] },

  // === F域：张力与矛盾 ===
  // F1. 欲望vs现实的张力
  { id: "F1.1", domain: "F", dimension: "欲望vs现实", label: "能力差距", priority: 2, weight: 2, value: null, confidence: 0, source: [] },
  { id: "F1.2", domain: "F", dimension: "欲望vs现实", label: "资源差距", priority: 2, weight: 2, value: null, confidence: 0, source: [] },
  { id: "F1.3", domain: "F", dimension: "欲望vs现实", label: "时间差距", priority: 2, weight: 2, value: null, confidence: 0, source: [] },
  // F2. 自我内部的矛盾
  { id: "F2.1", domain: "F", dimension: "自我内部矛盾", label: "稳定vs冒险", priority: 2, weight: 2, value: null, confidence: 0, source: [] },
  { id: "F2.2", domain: "F", dimension: "自我内部矛盾", label: "自由vs责任", priority: 2, weight: 2, value: null, confidence: 0, source: [] },
  { id: "F2.3", domain: "F", dimension: "自我内部矛盾", label: "短期vs长期", priority: 2, weight: 2, value: null, confidence: 0, source: [] },
  { id: "F2.4", domain: "F", dimension: "自我内部矛盾", label: "多重身份冲突", priority: 2, weight: 2, value: null, confidence: 0, source: [] },
  // F3. 人际关系中的张力
  { id: "F3.1", domain: "F", dimension: "人际关系张力", label: "与伴侣的规划冲突", priority: 2, weight: 2, value: null, confidence: 0, source: [] },
  { id: "F3.2", domain: "F", dimension: "人际关系张力", label: "与父母的期望冲突", priority: 2, weight: 2, value: null, confidence: 0, source: [] },
  { id: "F3.3", domain: "F", dimension: "人际关系张力", label: "社会期望vs个人意愿", priority: 2, weight: 2, value: null, confidence: 0, source: [] },
  // F4. 结构性困境
  { id: "F4.1", domain: "F", dimension: "结构性困境", label: "不可能三角", priority: 2, weight: 2, value: null, confidence: 0, source: [] },
];

const DOMAIN_CONFIG: Record<DomainKey, string> = {
  A: "硬性事实",
  B: "软性特质",
  C: "关系网络",
  D: "环境背景",
  E: "时间线索",
  F: "张力矛盾",
};

/** 创建空白 Profile */
export function createEmptyProfile(): PersonProfile {
  const domains = {} as Record<DomainKey, DomainData>;

  for (const [key, label] of Object.entries(DOMAIN_CONFIG)) {
    const domainKey = key as DomainKey;
    domains[domainKey] = {
      key: domainKey,
      label,
      dimensions: DIMENSION_SCHEMA
        .filter((d) => d.domain === domainKey)
        .map((d) => ({ ...d })),
      completeness: 0,
    };
  }

  return {
    id: crypto.randomUUID(),
    domains,
    completeness: 0,
    updatedAt: Date.now(),
  };
}

/** 根据维度ID查找维度 */
export function findDimension(
  profile: PersonProfile,
  dimensionId: string
): DimensionItem | undefined {
  const domainKey = dimensionId.charAt(0) as DomainKey;
  const domain = profile.domains[domainKey];
  if (!domain) return undefined;
  return domain.dimensions.find((d) => d.id === dimensionId);
}
