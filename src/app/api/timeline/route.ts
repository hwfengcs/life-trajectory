import { NextRequest } from "next/server";
import { createAIClient } from "@/lib/ai/client";

const TIMELINE_SYSTEM_PROMPT = `你是一位资深的人生规划分析师。用户已经通过问卷告诉了你他的个人信息，你需要基于这些信息，生成一份「人生时间线推演报告」。

## 输出要求

请生成一份 Markdown 格式的报告，结构如下：

### 1. 一句话总结
用一句话概括这个人当前的核心处境。

### 2. 现状快照
用 3-5 个要点简明描述用户当前的综合状况（优势、劣势、关键约束）。

### 3. 人生时间线推演

按时间顺序输出未来 10-15 年的推演时间线。每个阶段格式如下：

**【阶段名称】XX岁 - XX岁（20XX - 20XX）**

- **关键主题**：这个阶段的核心任务或挑战
- **职业**：职业发展预期
- **财务**：收入和资产变化趋势
- **关系/家庭**：感情和家庭变化
- **可能的转折点**：这个阶段最可能面临的重大选择或变化
- **风险提示**：需要警惕的问题

至少输出 4-5 个阶段，覆盖到用户 45-50 岁左右。

### 4. 关键分岔路口
列出 2-3 个用户未来最可能面临的重大决策节点，每个节点分析两种选择的不同后果。

### 5. 核心矛盾与张力
指出用户信息中暗含的 2-3 个核心矛盾（如"想要自由但需要稳定收入"）。

### 6. 给你的话
最后用 2-3 句温暖但不鸡汤的话收尾。

## 分析原则

1. **基于用户真实信息推演**，不凭空编造。信息不足时标注"基于假设"。
2. **不做价值判断**，不说"你应该"。呈现可能性，让用户自己选。
3. **标注不确定性**。推理链越长的结论要明确标注不确定度。
4. **关注用户最关心的领域**。用户标注的重点分析方向要着墨更多。
5. **具体、有信息量**。不说"努力就会有回报"这类废话。给出具体的数字范围、时间窗口、条件判断。
6. **中立呈现多种路径**。每个分岔路口都要客观呈现两面。

## 免责提示
在报告开头加上一行小字：
> 本报告由AI基于您提供的有限信息生成，仅供参考，不构成任何专业建议。人生充满不确定性，实际发展可能与推演有很大出入。`;

export async function POST(req: NextRequest): Promise<Response> {
  try {
    const headerKey = req.headers.get("x-api-key");
    const apiKey = headerKey || process.env.DEEPSEEK_API_KEY;

    if (!apiKey) {
      return new Response(
        JSON.stringify({ error: "未提供 API Key。请在设置中配置。" }),
        { status: 401, headers: { "Content-Type": "application/json" } }
      );
    }

    const body = await req.json();
    const { summary } = body as { summary: string };

    if (!summary) {
      return new Response(
        JSON.stringify({ error: "缺少用户信息摘要" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const client = createAIClient(apiKey);
    const model = process.env.DEEPSEEK_MODEL || "deepseek-chat";

    const completion = await client.chat.completions.create({
      model,
      temperature: 0.7,
      max_tokens: 6000,
      top_p: 0.95,
      stream: true,
      messages: [
        { role: "system", content: TIMELINE_SYSTEM_PROMPT },
        {
          role: "user",
          content: `以下是我的个人信息：\n\n${summary}\n\n请根据以上信息生成我的人生时间线推演报告。`,
        },
      ],
    });

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        try {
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
            error instanceof Error ? error.message : "生成失败";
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
