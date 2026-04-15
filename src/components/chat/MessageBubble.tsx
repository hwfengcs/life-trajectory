"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { Message } from "@/types/chat";

interface MessageBubbleProps {
  message: Message;
}

function stripExtracted(content: string): string {
  return content.replace(/<extracted>[\s\S]*?<\/extracted>/g, "").trim();
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === "user";
  const displayContent = isUser ? message.content : stripExtracted(message.content);

  if (isUser) {
    return (
      <div className="flex flex-col items-end animate-slide-in-right">
        <span className="text-xs text-stone-400 mb-1 mr-1">
          {new Date(message.timestamp).toLocaleTimeString("zh-CN", {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </span>
        <div
          className="max-w-[75%] px-4 py-3 text-base leading-relaxed text-stone-900"
          style={{
            background: "rgba(99, 102, 241, 0.08)",
            border: "1px solid rgba(99, 102, 241, 0.15)",
            borderRadius: "12px 12px 2px 12px",
          }}
        >
          {message.content}
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-3 max-w-[85%] animate-slide-in-left">
      <div
        className="w-9 h-9 rounded-full flex-shrink-0 flex items-center justify-center"
        style={{ background: "rgba(16, 185, 129, 0.1)" }}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
      </div>
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-[13px] font-semibold" style={{ color: "#10B981" }}>
            小析
          </span>
          <span className="text-xs text-stone-400">
            {new Date(message.timestamp).toLocaleTimeString("zh-CN", {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </span>
        </div>
        <div
          className="px-4 py-3 text-base leading-relaxed text-stone-900"
          style={{
            background: "#FFFFFF",
            border: "1px solid #E7E5E4",
            borderRadius: "2px 12px 12px 12px",
            boxShadow: "0 1px 2px rgba(0, 0, 0, 0.05)",
          }}
        >
          <div className={message.isStreaming ? "streaming-cursor" : ""}>
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                p: ({ children }) => (
                  <p className="mb-2 last:mb-0">{children}</p>
                ),
                ul: ({ children }) => (
                  <ul className="list-disc pl-4 mb-2">{children}</ul>
                ),
                ol: ({ children }) => (
                  <ol className="list-decimal pl-4 mb-2">{children}</ol>
                ),
                blockquote: ({ children }) => (
                  <blockquote className="border-l-4 border-indigo-300 bg-indigo-50 pl-4 py-2 my-2 italic text-stone-600">
                    {children}
                  </blockquote>
                ),
                code: ({ children, className }) => {
                  const isBlock = className?.includes("language-");
                  if (isBlock) {
                    return (
                      <pre className="bg-stone-100 rounded-md p-3 my-2 overflow-x-auto">
                        <code className="text-sm font-mono">{children}</code>
                      </pre>
                    );
                  }
                  return (
                    <code className="bg-stone-100 text-indigo-700 px-1.5 py-0.5 rounded text-sm">
                      {children}
                    </code>
                  );
                },
              }}
            >
              {displayContent}
            </ReactMarkdown>
          </div>
        </div>
      </div>
    </div>
  );
}
