import type OpenAI from "openai";

/**
 * 服务端：将 OpenAI stream 编码为 SSE 格式
 */
export function encodeSSEStream(
  aiStream: AsyncIterable<OpenAI.Chat.Completions.ChatCompletionChunk>
): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();

  return new ReadableStream({
    async start(controller) {
      try {
        for await (const chunk of aiStream) {
          const content = chunk.choices[0]?.delta?.content;
          if (content) {
            const data = JSON.stringify({ content });
            controller.enqueue(encoder.encode(`event: token\ndata: ${data}\n\n`));
          }
        }
        controller.enqueue(encoder.encode(`event: done\ndata: {}\n\n`));
      } catch (error) {
        const message = error instanceof Error ? error.message : "未知错误";
        const data = JSON.stringify({ message, code: "STREAM_ERROR" });
        controller.enqueue(encoder.encode(`event: error\ndata: ${data}\n\n`));
      } finally {
        controller.close();
      }
    },
  });
}

/**
 * 服务端：发送自定义 SSE 事件
 */
export function encodeSSEEvent(event: string, data: unknown): string {
  return `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
}

/**
 * 客户端：解析 SSE 流
 */
export async function* decodeSSEStream(
  response: Response
): AsyncGenerator<{ event: string; data: string }> {
  const reader = response.body?.getReader();
  if (!reader) throw new Error("Response body is null");

  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() || "";

    let currentEvent = "";
    let currentData = "";

    for (const line of lines) {
      if (line.startsWith("event: ")) {
        currentEvent = line.slice(7);
      } else if (line.startsWith("data: ")) {
        currentData = line.slice(6);
      } else if (line === "" && currentEvent && currentData) {
        yield { event: currentEvent, data: currentData };
        currentEvent = "";
        currentData = "";
      }
    }
  }
}
