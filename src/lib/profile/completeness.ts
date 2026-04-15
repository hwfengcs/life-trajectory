import type { PersonProfile, DomainKey, CompletenessScores } from "@/types/profile";

/** 计算单个域的完整度 */
function calculateDomainCompleteness(
  profile: PersonProfile,
  domainKey: DomainKey
): number {
  const domain = profile.domains[domainKey];
  if (!domain || domain.dimensions.length === 0) return 0;

  let totalWeight = 0;
  let filledWeight = 0;

  for (const dim of domain.dimensions) {
    totalWeight += dim.weight;
    if (dim.value !== null && dim.value !== undefined && dim.value !== "") {
      // 按置信度加权
      filledWeight += dim.weight * Math.max(dim.confidence, 0.5);
    }
  }

  return totalWeight === 0 ? 0 : Math.round((filledWeight / totalWeight) * 100);
}

/** 计算所有域的完整度分数 */
export function calculateCompleteness(
  profile: PersonProfile
): CompletenessScores {
  const domainKeys: DomainKey[] = ["A", "B", "C", "D", "E", "F"];

  const domains = {} as Record<DomainKey, number>;
  let totalWeight = 0;
  let totalFilled = 0;

  // 各域权重
  const domainWeights: Record<DomainKey, number> = {
    A: 30, // 硬性事实最重要
    B: 25, // 软性特质
    C: 20, // 关系网络
    D: 10, // 环境背景
    E: 10, // 时间线索
    F: 5,  // 张力矛盾（通常是推断出来的）
  };

  for (const key of domainKeys) {
    const domainScore = calculateDomainCompleteness(profile, key);
    domains[key] = domainScore;
    totalWeight += domainWeights[key];
    totalFilled += domainWeights[key] * (domainScore / 100);
  }

  const overall = totalWeight === 0 ? 0 : Math.round((totalFilled / totalWeight) * 100);

  return { overall, domains };
}
