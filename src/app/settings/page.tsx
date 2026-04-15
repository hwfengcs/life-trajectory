"use client";

import { ApiKeyForm } from "@/components/settings/ApiKeyForm";
import { useSettingsStore } from "@/stores/useSettingsStore";
import { ArrowLeft, Download, Upload, Trash2 } from "lucide-react";
import Link from "next/link";

export default function SettingsPage() {
  const { model, updateSetting } = useSettingsStore();

  const handleExport = () => {
    const data: Record<string, string | null> = {};
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key) {
        data[key] = localStorage.getItem(key);
      }
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `人生推演系统_备份_${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json";
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        const data = JSON.parse(text);
        for (const [key, value] of Object.entries(data)) {
          if (typeof value === "string") {
            localStorage.setItem(key, value);
          }
        }
        window.location.reload();
      } catch {
        alert("导入失败：文件格式无效");
      }
    };
    input.click();
  };

  return (
    <div className="min-h-screen">
      <header className="h-14 border-b border-stone-200 flex items-center px-4 bg-white/80 backdrop-blur-sm">
        <Link
          href="/chat"
          className="w-9 h-9 flex items-center justify-center rounded-lg text-stone-400 hover:text-stone-600 hover:bg-stone-100 transition-colors mr-3"
        >
          <ArrowLeft size={20} />
        </Link>
        <h1 className="text-lg font-semibold text-stone-800">设置</h1>
      </header>

      <main className="max-w-2xl mx-auto p-6 space-y-8">
        {/* API 配置 */}
        <section>
          <div
            className="bg-white rounded-xl border border-stone-200 p-6"
            style={{ boxShadow: "0 1px 2px rgba(0,0,0,0.05)" }}
          >
            <h2 className="text-base font-semibold text-stone-800 mb-4">
              API 配置
            </h2>
            <ApiKeyForm />

            <div className="mt-6 pt-6 border-t border-stone-100">
              <label className="block text-sm font-medium text-stone-700 mb-2">
                模型
              </label>
              <select
                value={model}
                onChange={(e) => updateSetting("model", e.target.value)}
                className="w-full px-4 py-2.5 bg-white border border-stone-300 rounded-lg text-base text-stone-900 outline-none transition-colors focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
              >
                <option value="deepseek-chat">DeepSeek Chat</option>
                <option value="deepseek-reasoner">DeepSeek Reasoner</option>
              </select>
            </div>
          </div>
        </section>

        {/* 数据管理 */}
        <section>
          <div
            className="bg-white rounded-xl border border-stone-200 p-6"
            style={{ boxShadow: "0 1px 2px rgba(0,0,0,0.05)" }}
          >
            <h2 className="text-base font-semibold text-stone-800 mb-4">
              数据管理
            </h2>
            <p className="text-sm text-stone-500 mb-4">
              所有数据仅存储在你的浏览器本地（localStorage）。建议定期备份。
            </p>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={handleExport}
                className="flex items-center gap-2 px-4 py-2 border border-stone-300 rounded-lg text-sm font-medium text-stone-700 hover:bg-stone-50 transition-colors"
              >
                <Download size={16} />
                导出备份
              </button>
              <button
                onClick={handleImport}
                className="flex items-center gap-2 px-4 py-2 border border-stone-300 rounded-lg text-sm font-medium text-stone-700 hover:bg-stone-50 transition-colors"
              >
                <Upload size={16} />
                导入备份
              </button>
              <button
                onClick={() => {
                  if (
                    confirm("确定要清除所有数据吗？此操作不可撤销。")
                  ) {
                    localStorage.clear();
                    window.location.reload();
                  }
                }}
                className="flex items-center gap-2 px-4 py-2 border border-red-300 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
              >
                <Trash2 size={16} />
                清除所有数据
              </button>
            </div>
          </div>
        </section>

        {/* 关于 */}
        <section>
          <div
            className="bg-white rounded-xl border border-stone-200 p-6"
            style={{ boxShadow: "0 1px 2px rgba(0,0,0,0.05)" }}
          >
            <h2 className="text-base font-semibold text-stone-800 mb-2">
              关于
            </h2>
            <p className="text-sm text-stone-500">
              人生推演系统 v0.1 —
              基于AI的个人情况深度梳理与决策辅助平台。本产品不是算命工具，不是预言机器，所有输出仅供参考。
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
