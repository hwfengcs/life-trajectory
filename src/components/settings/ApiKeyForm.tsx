"use client";

import { useState } from "react";
import { Eye, EyeOff, Check, Loader2, AlertCircle } from "lucide-react";
import { useSettingsStore } from "@/stores/useSettingsStore";

export function ApiKeyForm() {
  const { apiKey, updateSetting } = useSettingsStore();
  const [inputKey, setInputKey] = useState(apiKey);
  const [visible, setVisible] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<"success" | "error" | null>(null);
  const [testMessage, setTestMessage] = useState("");

  const handleSave = () => {
    updateSetting("apiKey", inputKey);
    setTestResult(null);
  };

  const handleTest = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (inputKey) {
        headers["x-api-key"] = inputKey;
      }

      const response = await fetch("/api/chat", {
        method: "POST",
        headers,
        body: JSON.stringify({
          messages: [{ role: "user", content: "你好" }],
        }),
      });

      if (response.ok) {
        // 读取一点流数据来验证
        const reader = response.body?.getReader();
        if (reader) {
          await reader.read();
          reader.cancel();
        }
        setTestResult("success");
        setTestMessage("连接成功");
        // 保存 Key
        updateSetting("apiKey", inputKey);
      } else {
        const data = await response.json().catch(() => ({}));
        setTestResult("error");
        setTestMessage((data as { error?: string }).error || "连接失败");
      }
    } catch (error) {
      setTestResult("error");
      setTestMessage(error instanceof Error ? error.message : "连接失败");
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-stone-700 mb-2">
          DeepSeek API Key
        </label>
        <div className="relative">
          <input
            type={visible ? "text" : "password"}
            value={inputKey}
            onChange={(e) => {
              setInputKey(e.target.value);
              setTestResult(null);
            }}
            placeholder="sk-..."
            className="w-full px-4 py-2.5 pr-10 bg-white border border-stone-300 rounded-lg text-base text-stone-900 placeholder:text-stone-400 outline-none transition-colors focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
          />
          <button
            type="button"
            onClick={() => setVisible(!visible)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600"
          >
            {visible ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
        <p className="mt-1.5 text-xs text-stone-400">
          Key 保存在浏览器本地，不会发送到除 DeepSeek API 外的任何服务器。
        </p>
      </div>

      <div className="flex gap-3">
        <button
          onClick={handleSave}
          className="px-4 py-2 bg-indigo-500 text-white rounded-lg text-sm font-medium hover:bg-indigo-600 transition-colors"
        >
          保存
        </button>
        <button
          onClick={handleTest}
          disabled={testing}
          className="px-4 py-2 border border-stone-300 rounded-lg text-sm font-medium text-stone-700 hover:bg-stone-50 transition-colors disabled:opacity-50 flex items-center gap-2"
        >
          {testing ? (
            <Loader2 size={16} className="animate-spin" />
          ) : null}
          测试连接
        </button>
      </div>

      {testResult && (
        <div
          className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm ${
            testResult === "success"
              ? "bg-green-50 text-green-700"
              : "bg-red-50 text-red-700"
          }`}
        >
          {testResult === "success" ? (
            <Check size={16} />
          ) : (
            <AlertCircle size={16} />
          )}
          {testMessage}
        </div>
      )}
    </div>
  );
}
