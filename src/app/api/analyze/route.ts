import { NextRequest } from "next/server";
import { createAIClient } from "@/lib/ai/client";
import { MODEL_CONFIGS } from "@/lib/ai/models";
import type { PersonProfile, CompletenessScores } from "@/types/profile";

/** SSE 辅助：编码一条事件 */
function sseEvent(event: string, data: unknown): string {
  return `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
}

/** 将 profile 各域摘要为文本 */
function summarizeProfile(profile: PersonProfile): string {
  const parts: string[] = [];
  for (const domain of Object.values(profile.domains)) {
    const filled = domain.dimensions.filter(
      (d) => d.value !== null && d.value !== undefined && d.value !== ""
    );
    if (filled.length === 0) continue;
    parts.push(
      `【${domain.label}】\n` +
        filled.map((d) => `- ${d.label}: ${String(d.value)}`).join("\n")
    );
  }
  return parts.join("\n\n") || "（用户画像信息较少）";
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
    const { profile, completeness } = body as {
      profile: PersonProfile;
      completeness: CompletenessScores;
    };

    if (!profile) {
      return new Response(
        JSON.stringify({ error: "缺少用户画像数据" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const client = createAIClient(apiKey);
    const encoder = new TextEncoder();
    const profileSummary = summarizeProfile(profile);

    const stream = new ReadableStream({
      async start(controller) {
        const send = (event: string, data: unknown) => {
          controller.enqueue(encoder.encode(sseEvent(event, data)));
        };

        let analysisResult = "";
        let narrativeResult = "";
        let criticResult = "";

        try {
          // ── 步骤 1：指挥者（规划阶段） ──
          send("stage_start", { agent: "conductor" });

          const conductorPrompt = `你是人生推演系统的指挥者。请根据以下用户画像信息，规划分析报告的结构和重点方向。
要求：
1. 确定分析的核心维度和优先级
2. 识别用户画像中的关键张力与矛盾点
3. 输出简要的分析规划（200字以内）

用户画像完整度：${completeness?.overall ?? "未知"}%

用户画像摘要：
${profileSummary}`;

          const conductorStream = await client.chat.completions.create({
            model: MODEL_CONFIGS.analysis.model,
            temperature: 0.4,
            max_tokens: 1000,
            stream: true,
            messages: [
              { role: "system", content: conductorPrompt },
              { role: "user", content: "请规划本次分析报告的方向。" },
            ],
          });

          let conductorResult = "";
          for await (const chunk of conductorStream) {
            const content = chunk.choices[0]?.delta?.content;
            if (content) {
              conductorResult += content;
              send("token", { agent: "conductor", content });
            }
          }

          send("stage_complete", {
            agent: "conductor",
            preview: conductorResult.slice(0, 80),
          });

          // ── 步骤 2：分析师 ──
          send("stage_start", { agent: "analyst" });

          const analystPrompt = `你是人生推演系统的资深分析师。请基于以下用户画像，进行深度多维分析。
要求：
1. 从职业发展、财务状况、人际关系、健康状态、个人成长等维度展开分析
2. 识别关键优势与潜在风险
3. 发现数据中隐藏的模式与趋势
4. 输出结构化的分析结论

指挥者规划：
${conductorResult}

用户画像摘要：
${profileSummary}`;

          const analystStream = await client.chat.completions.create({
            model: MODEL_CONFIGS.analysis.model,
            temperature: 0.4,
            max_tokens: 4000,
            stream: true,
            messages: [
              { role: "system", content: analystPrompt },
              { role: "user", content: "请开始深度分析。" },
            ],
          });

          for await (const chunk of analystStream) {
            const content = chunk.choices[0]?.delta?.content;
            if (content) {
              analysisResult += content;
              send("token", { agent: "analyst", content });
            }
          }

          send("stage_complete", {
            agent: "analyst",
            preview: analysisResult.slice(0, 80),
          });

          // ── 步骤 3：叙事者 ──
          send("stage_start", { agent: "narrator" });

          const narratorPrompt = `你是人生推演系统的叙事专家。请将分析师的结论转化为一份引人入胜、有温度的人生叙事报告。
要求：
1. 使用第二人称"你"来书写，语气温暖但客观
2. 将数据分析转化为生动的叙事
3. 包含对未来可能路径的描绘（乐观/中性/保守三种场景）
4. 加入有洞察力的隐喻或比喻
5. 保持专业性的同时具有可读性

分析师的分析结论：
${analysisResult}

用户画像摘要：
${profileSummary}`;

          const narratorStream = await client.chat.completions.create({
            model: MODEL_CONFIGS.analysis.model,
            temperature: 0.8,
            max_tokens: 5000,
            stream: true,
            messages: [
              { role: "system", content: narratorPrompt },
              { role: "user", content: "请将分析转化为叙事报告。" },
            ],
          });

          for await (const chunk of narratorStream) {
            const content = chunk.choices[0]?.delta?.content;
            if (content) {
              narrativeResult += content;
              send("token", { agent: "narrator", content });
            }
          }

          send("stage_complete", {
            agent: "narrator",
            preview: narrativeResult.slice(0, 80),
          });

          // ── 步骤 4：审评者 ──
          send("stage_start", { agent: "critic" });

          const criticPrompt = `你是人生推演系统的审评专家。请对分析师和叙事者的输出进行质量审查和补充建议。
要求：
1. 指出分析中可能存在的偏见或逻辑漏洞
2. 评估叙事的准确性和平衡性
3. 补充被遗漏的重要观点
4. 给出改进建议
5. 输出简明的审评意见（300字以内）

分析师结论：
${analysisResult}

叙事者报告（节选）：
${narrativeResult.slice(0, 2000)}`;

          const criticStream = await client.chat.completions.create({
            model: MODEL_CONFIGS.analysis.model,
            temperature: 0.3,
            max_tokens: 2000,
            stream: true,
            messages: [
              { role: "system", content: criticPrompt },
              { role: "user", content: "请进行审评。" },
            ],
          });

          for await (const chunk of criticStream) {
            const content = chunk.choices[0]?.delta?.content;
            if (content) {
              criticResult += content;
              send("token", { agent: "critic", content });
            }
          }

          send("stage_complete", {
            agent: "critic",
            preview: criticResult.slice(0, 80),
          });

          // ── 步骤 5：报告组装 ──
          send("stage_start", { agent: "assembly" });

          const finalReport = [
            "# 人生推演分析报告\n",
            `> 生成时间：${new Date().toLocaleString("zh-CN")}\n`,
            "---\n",
            "## 一、分析概览\n",
            analysisResult,
            "\n\n---\n",
            "## 二、人生叙事\n",
            narrativeResult,
            "\n\n---\n",
            "## 三、审评意见\n",
            criticResult,
            "\n\n---\n",
            "## 免责声明\n",
            "本报告由 AI 系统基于有限信息生成，仅供参考，不构成任何专业建议。",
            "人生充满不确定性，任何预测都无法完全反映现实。",
            "请结合自身实际情况，理性看待分析结果。\n",
          ].join("\n");

          send("stage_complete", { agent: "assembly", preview: "报告组装完成" });

          // ── 最终结果 ──
          send("report_complete", { markdown: finalReport });
        } catch (error) {
          const message =
            error instanceof Error ? error.message : "报告生成失败";

          // 判断当前在哪个阶段失败
          const failedAgent = !analysisResult
            ? "analyst"
            : !narrativeResult
              ? "narrator"
              : !criticResult
                ? "critic"
                : "assembly";

          send("stage_error", { agent: failedAgent, error: message });
          send("error", { message, code: "PIPELINE_ERROR" });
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
