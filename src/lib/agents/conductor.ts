import type { ConductorOutput } from "@/types/agent";
import type { PersonProfile, CompletenessScores } from "@/types/profile";

/** Conductor System Prompt 模板 */
function buildConductorPrompt(params: {
  profileSnapshot: string;
  recentConversation: string;
  mode: string;
  turnCount: number;
  profileCompleteness: number;
  trustLevel: number;
  turnsSinceLastInsight: number;
  identifiedTensions: string[];
  primaryConcern: string;
}): string {
  return `你是「人生推演系统」的后台指挥者（Conductor）。你的职责是为前台的采集者（Interviewer）制定每一轮对话的策略指令。用户永远不会看到你的输出。

## 你的输入

你将收到以下信息：
1. 用户的个人画像当前状态（PersonProfile）
2. 最近的对话历史（最近 10-15 轮）
3. 当前对话上下文（模式、段落、轮次、信任层级等）

## 你的决策维度

基于以上输入，你需要做出以下决策：

### 1. 下一个采集目标维度（next_target_dimension）
参考信息维度体系（6 大域 × 24 个维度），选择下一个应该采集的维度编号。优先级判断依据：
- 当前画像中哪些必要维度还是空的？
- 用户的核心关切与哪些维度最相关？
- 当前对话的自然流向适合过渡到哪个维度？

### 2. 建议的提问技巧（suggested_technique）
从以下 8 种中选择：open_exploration, hypothetical_scenario, contrast, retrospection, third_person, contradiction_reveal, quantitative_calibration, what_else_probe

### 3. 是否应该探索张力（should_explore_tension）
信任层级>=2 且 完整度>=30% 时可以探索。

### 4. 是否应该给出洞察（should_give_insight）
距上次洞察>=3轮时建议给出。

### 5. 信任层级评估（trust_level_assessment）
0-4分：0=初始, 1=基础信任, 2=中等, 3=高信任, 4=完全信任

### 6. 给采集者的备注（notes_for_interviewer）
简短策略备注。

## 输出格式

你必须且只能输出以下 JSON 格式：

\`\`\`json
{
  "next_target_dimension": "A2.3",
  "suggested_technique": "open_exploration",
  "should_explore_tension": false,
  "tension_to_explore": null,
  "should_give_insight": false,
  "insight_topic": null,
  "trust_level_assessment": 1,
  "segment_transition": null,
  "notes_for_interviewer": "继续采集基础信息。"
}
\`\`\`

## 当前状态

### 用户画像快照
${params.profileSnapshot}

### 最近对话历史
${params.recentConversation}

### 对话上下文
- 对话模式：${params.mode}
- 对话轮次：${params.turnCount}
- 信息完整度：${params.profileCompleteness}%
- 当前信任层级：${params.trustLevel}
- 距上次洞察轮次：${params.turnsSinceLastInsight}
- 已识别张力：${params.identifiedTensions.length > 0 ? params.identifiedTensions.join("、") : "暂无"}
- 用户核心关切：${params.primaryConcern || "暂未明确"}`;
}

/** 解析 Conductor 输出 */
export function parseConductorOutput(rawText: string): ConductorOutput | null {
  try {
    const jsonMatch = rawText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return null;
    const parsed = JSON.parse(jsonMatch[0]);
    return parsed as ConductorOutput;
  } catch {
    return null;
  }
}

/** 获取默认的 Conductor 输出 */
export function getDefaultConductorOutput(
  profile: PersonProfile,
  completeness: CompletenessScores,
  turnCount: number
): ConductorOutput {
  // 找到下一个空的必要维度
  const emptyRequired: string[] = [];
  for (const domain of Object.values(profile.domains)) {
    for (const dim of domain.dimensions) {
      if (dim.priority === 3 && (dim.value === null || dim.value === "")) {
        emptyRequired.push(dim.id);
      }
    }
  }

  return {
    next_target_dimension: emptyRequired[0] || "A2.1",
    suggested_technique: turnCount < 3 ? "open_exploration" : "quantitative_calibration",
    should_explore_tension: false,
    tension_to_explore: null,
    should_give_insight: turnCount > 0 && turnCount % 4 === 0,
    insight_topic: null,
    trust_level_assessment: Math.min(Math.floor(turnCount / 5), 4),
    segment_transition: null,
    notes_for_interviewer: "按默认策略继续采集。",
  };
}

/** 构建 Conductor 的 messages */
export function buildConductorMessages(params: {
  profile: PersonProfile;
  completeness: CompletenessScores;
  recentMessages: Array<{ role: string; content: string }>;
  mode: string;
  turnCount: number;
  trustLevel: number;
  turnsSinceLastInsight: number;
  identifiedTensions: string[];
  primaryConcern: string;
}): Array<{ role: "system" | "user"; content: string }> {
  // 生成 profile snapshot
  const filledDimensions: string[] = [];
  for (const domain of Object.values(params.profile.domains)) {
    for (const dim of domain.dimensions) {
      if (dim.value !== null && dim.value !== "") {
        filledDimensions.push(`[${dim.id}] ${dim.label}: ${dim.value}`);
      }
    }
  }
  const profileSnapshot = filledDimensions.length > 0
    ? filledDimensions.join("\n")
    : "（暂无已采集信息）";

  const recentConversation = params.recentMessages
    .slice(-15)
    .map((m) => `${m.role === "user" ? "用户" : "采集者"}: ${m.content.slice(0, 200)}`)
    .join("\n");

  const systemPrompt = buildConductorPrompt({
    profileSnapshot,
    recentConversation,
    mode: params.mode,
    turnCount: params.turnCount,
    profileCompleteness: params.completeness.overall,
    trustLevel: params.trustLevel,
    turnsSinceLastInsight: params.turnsSinceLastInsight,
    identifiedTensions: params.identifiedTensions,
    primaryConcern: params.primaryConcern,
  });

  return [{ role: "system", content: systemPrompt }];
}
