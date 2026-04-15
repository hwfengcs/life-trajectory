import { NextRequest } from "next/server";
import { createAIClient } from "@/lib/ai/client";
import { MODEL_CONFIGS } from "@/lib/ai/models";
import {
  buildConductorMessages,
  parseConductorOutput,
  getDefaultConductorOutput,
} from "@/lib/agents/conductor";
import type { PersonProfile, CompletenessScores } from "@/types/profile";
import type { ConductorOutput } from "@/types/agent";
import fs from "fs";
import path from "path";

const INTERVIEWER_PROMPT = (() => {
  try {
    return fs.readFileSync(
      path.join(process.cwd(), "src/lib/agents/prompts/interviewer.md"),
      "utf-8"
    );
  } catch {
    return "你是一位资深的人生规划访谈师，名叫小析。通过自然温暖的对话帮助用户梳理人生信息。每次回复控制在100-200字，不要自称AI。";
  }
})();

function buildInterviewerSystemPrompt(
  conductorOutput: ConductorOutput | null,
  profile?: PersonProfile,
  intakeAnswers?: Record<string, string | string[]> | null
): string {
  let prompt = INTERVIEWER_PROMPT;

  // 注入已知用户信息（来自 intake 表单）
  if (profile || intakeAnswers) {
    const knownInfo: string[] = [];

    if (intakeAnswers) {
      if (intakeAnswers.age_range) knownInfo.push(`年龄段：${intakeAnswers.age_range}岁`);
      if (intakeAnswers.gender && intakeAnswers.gender !== "prefer_not_to_say") {
        const genderMap: Record<string, string> = { male: "男", female: "女", other: "其他" };
        knownInfo.push(`性别：${genderMap[intakeAnswers.gender as string] || intakeAnswers.gender}`);
      }
      if (intakeAnswers.city_name) {
        knownInfo.push(`所在城市：${intakeAnswers.city_name}（${intakeAnswers.city_tier || ""}）`);
      } else if (intakeAnswers.city_tier) {
        knownInfo.push(`城市级别：${intakeAnswers.city_tier}`);
      }
      if (intakeAnswers.education_level) knownInfo.push(`学历：${intakeAnswers.education_level}`);
      if (intakeAnswers.major) knownInfo.push(`专业方向：${intakeAnswers.major}`);
      if (intakeAnswers.career_status) knownInfo.push(`当前状态：${intakeAnswers.career_status}`);
      if (intakeAnswers.life_concerns && Array.isArray(intakeAnswers.life_concerns)) {
        knownInfo.push(`最关心的领域：${intakeAnswers.life_concerns.join("、")}`);
      }
      if (intakeAnswers.main_concern) knownInfo.push(`目前最困惑的事：${intakeAnswers.main_concern}`);
    }

    if (knownInfo.length > 0) {
      prompt += `\n\n## 已知用户信息（来自用户自行填写的基础问卷）\n\n${knownInfo.join("\n")}\n\n> 以上信息已经采集过了，不要重复问这些基础问题。直接从这些已知信息延伸，问更深入的问题。如果用户填写了"最困惑的事"，优先围绕这个话题展开。`;
    }
  }

  if (conductorOutput) {
    const conductorInstructions = `
## 当前指挥者指令

- 目标维度：${conductorOutput.next_target_dimension}
- 建议提问技巧：${conductorOutput.suggested_technique}
${conductorOutput.should_explore_tension ? `- 本轮需要探索张力：${conductorOutput.tension_to_explore}` : ""}
${conductorOutput.should_give_insight ? `- 本轮需要给出洞察，主题：${conductorOutput.insight_topic || "根据对话自然产生"}` : ""}
- 策略备注：${conductorOutput.notes_for_interviewer}
- 当前信任层级评估：${conductorOutput.trust_level_assessment}
`;
    prompt += "\n" + conductorInstructions;
  }

  return prompt;
}

export async function POST(req: NextRequest): Promise<Response> {
  try {
    const headerKey = req.headers.get("x-api-key");
    const apiKey = headerKey || process.env.DEEPSEEK_API_KEY;

    if (!apiKey) {
      return new Response(
        JSON.stringify({
          error:
            "未提供 API Key。请在设置中配置 API Key，或在 .env.local 中设置 DEEPSEEK_API_KEY。",
        }),
        { status: 401, headers: { "Content-Type": "application/json" } }
      );
    }

    const body = await req.json();
    const {
      messages,
      profile,
      completeness,
      turnCount = 0,
      trustLevel = 0,
      mode = "deep",
      intakeAnswers,
    } = body as {
      messages: Array<{ role: string; content: string }>;
      profile?: PersonProfile;
      completeness?: CompletenessScores;
      turnCount?: number;
      trustLevel?: number;
      mode?: string;
      intakeAnswers?: Record<string, string | string[]> | null;
    };

    if (!messages || !Array.isArray(messages)) {
      return new Response(
        JSON.stringify({ error: "请求格式错误" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const client = createAIClient(apiKey);
    const encoder = new TextEncoder();

    // Step 1: Conductor（静默调用）
    let conductorOutput: ConductorOutput | null = null;

    if (profile && completeness && turnCount > 0) {
      try {
        const conductorMessages = buildConductorMessages({
          profile,
          completeness,
          recentMessages: messages.slice(-15),
          mode,
          turnCount,
          trustLevel,
          turnsSinceLastInsight: 3,
          identifiedTensions: [],
          primaryConcern: "",
        });

        const conductorCompletion = await client.chat.completions.create({
          model: MODEL_CONFIGS.extraction.model,
          temperature: 0.3,
          max_tokens: 500,
          messages: conductorMessages,
        });

        const rawOutput = conductorCompletion.choices[0]?.message?.content;
        if (rawOutput) {
          conductorOutput = parseConductorOutput(rawOutput);
        }
      } catch {
        // Conductor 失败不影响主流程
      }
    }

    if (!conductorOutput && profile && completeness) {
      conductorOutput = getDefaultConductorOutput(
        profile,
        completeness,
        turnCount
      );
    }

    // Step 2: Interviewer（流式调用）
    const systemPrompt = buildInterviewerSystemPrompt(conductorOutput, profile, intakeAnswers);

    const completion = await client.chat.completions.create({
      model: MODEL_CONFIGS.chat.model,
      temperature: MODEL_CONFIGS.chat.temperature,
      max_tokens: MODEL_CONFIGS.chat.maxTokens,
      top_p: MODEL_CONFIGS.chat.topP,
      stream: true,
      messages: [
        { role: "system", content: systemPrompt },
        ...messages.map((m) => ({
          role: m.role as "user" | "assistant" | "system",
          content: m.content,
        })),
      ],
    });

    const stream = new ReadableStream({
      async start(controller) {
        try {
          // 发送 Conductor 决策（如有）
          if (conductorOutput) {
            const data = JSON.stringify({
              strategy: {
                nextDimensions: [conductorOutput.next_target_dimension],
                approachHint: conductorOutput.notes_for_interviewer,
                shouldProvideInsight: conductorOutput.should_give_insight,
                trustLevelChange:
                  conductorOutput.trust_level_assessment > trustLevel
                    ? "up"
                    : "stay",
              },
            });
            controller.enqueue(
              encoder.encode(`event: conductor_decision\ndata: ${data}\n\n`)
            );
          }

          // 流式输出
          for await (const chunk of completion) {
            const content = chunk.choices[0]?.delta?.content;
            if (content) {
              const data = JSON.stringify({ content });
              controller.enqueue(
                encoder.encode(`event: token\ndata: ${data}\n\n`)
              );
            }
          }

          controller.enqueue(encoder.encode(`event: done\ndata: {}\n\n`));
        } catch (error) {
          const message =
            error instanceof Error ? error.message : "流式传输错误";
          const data = JSON.stringify({ message, code: "STREAM_ERROR" });
          controller.enqueue(
            encoder.encode(`event: error\ndata: ${data}\n\n`)
          );
        } finally {
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "服务器错误";
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
