"use client";

import { useState, useRef, useCallback } from "react";
import { Send } from "lucide-react";

interface ChatInputProps {
  onSend: (content: string) => void;
  disabled?: boolean;
  placeholder?: string;
}

export function ChatInput({
  onSend,
  disabled = false,
  placeholder = "在这里输入你的回答...",
}: ChatInputProps) {
  const [content, setContent] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSend = useCallback(() => {
    const trimmed = content.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setContent("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  }, [content, disabled, onSend]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setContent(e.target.value);
    // 自动调整高度
    const textarea = e.target;
    textarea.style.height = "auto";
    textarea.style.height = `${Math.min(textarea.scrollHeight, 200)}px`;
  };

  const hasContent = content.trim().length > 0;

  return (
    <div
      className="sticky bottom-0 px-4 pb-4 pt-3"
      style={{
        background:
          "linear-gradient(to bottom, rgba(255, 251, 245, 0) 0%, rgba(255, 251, 245, 1) 12px, rgba(255, 251, 245, 1) 100%)",
      }}
    >
      <div className="max-w-[800px] mx-auto">
        <div
          className="relative bg-white rounded-xl transition-all duration-200"
          style={{
            border: "1.5px solid #D6D3D1",
            boxShadow:
              "0 4px 6px -1px rgba(0, 0, 0, 0.07), 0 2px 4px -2px rgba(0, 0, 0, 0.05)",
          }}
        >
          <textarea
            ref={textareaRef}
            value={content}
            onChange={handleInput}
            onKeyDown={handleKeyDown}
            disabled={disabled}
            placeholder={placeholder}
            rows={1}
            className="w-full min-h-[44px] max-h-[200px] px-4 py-3 pr-14 bg-transparent border-none outline-none resize-none text-base text-stone-900 placeholder:text-stone-400 disabled:opacity-50"
          />
          <button
            onClick={handleSend}
            disabled={!hasContent || disabled}
            className="absolute right-2 bottom-2 w-10 h-10 rounded-lg flex items-center justify-center transition-all duration-150"
            style={{
              background:
                hasContent && !disabled
                  ? "#6366F1"
                  : "transparent",
              color:
                hasContent && !disabled
                  ? "#FFFFFF"
                  : "#A8A29E",
              cursor:
                hasContent && !disabled
                  ? "pointer"
                  : "not-allowed",
            }}
          >
            <Send size={18} />
          </button>
        </div>
        <div className="flex justify-between mt-2 px-1">
          <span className="text-xs text-stone-400">
            Shift+Enter 换行 · Enter 发送
          </span>
          <span className="text-xs text-stone-400">
            {content.length} / 2000
          </span>
        </div>
      </div>
    </div>
  );
}
