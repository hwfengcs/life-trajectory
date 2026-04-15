"use client";

import { useReportStore } from "@/stores/useReportStore";
import { ReportViewer } from "@/components/report/ReportViewer";
import { ArrowLeft, FileText } from "lucide-react";
import Link from "next/link";

export default function ReportPage() {
  const { reports, currentReport } = useReportStore();

  const reportToShow = currentReport || (reports.length > 0 ? reports[reports.length - 1] : null);

  return (
    <div className="min-h-screen">
      <header className="h-14 border-b border-stone-200 flex items-center px-4 bg-white/80 backdrop-blur-sm">
        <Link
          href="/chat"
          className="w-9 h-9 flex items-center justify-center rounded-lg text-stone-400 hover:text-stone-600 hover:bg-stone-100 transition-colors mr-3"
        >
          <ArrowLeft size={20} />
        </Link>
        <h1 className="text-lg font-semibold text-stone-800">分析报告</h1>
      </header>

      <main className="p-6">
        {reportToShow && reportToShow.status === "completed" ? (
          <ReportViewer report={reportToShow} />
        ) : (
          <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
            <div className="w-16 h-16 rounded-full bg-stone-100 flex items-center justify-center mb-4">
              <FileText size={32} className="text-stone-400" />
            </div>
            <h2 className="text-xl font-semibold text-stone-800 mb-2">
              暂无报告
            </h2>
            <p className="text-stone-500 max-w-md mb-6">
              在对话中聊到一定程度后，你可以触发"生成报告"来获取详细的分析结果。
            </p>
            <Link
              href="/chat"
              className="px-6 py-2.5 bg-indigo-500 text-white rounded-full font-medium hover:bg-indigo-600 transition-colors"
            >
              返回对话
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}
