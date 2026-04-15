"use client";

import { RadarChart } from "./RadarChart";
import { useProfileStore } from "@/stores/useProfileStore";
import type { DomainKey } from "@/types/profile";

const DOMAIN_INFO: Record<DomainKey, { label: string; color: string }> = {
  A: { label: "硬性事实", color: "#6366F1" },
  B: { label: "软性特质", color: "#8B5CF6" },
  C: { label: "关系网络", color: "#10B981" },
  D: { label: "环境背景", color: "#3B82F6" },
  E: { label: "时间线索", color: "#F59E0B" },
  F: { label: "张力矛盾", color: "#EF4444" },
};

const DOMAINS: DomainKey[] = ["A", "B", "C", "D", "E", "F"];

export function CompletenessPanel() {
  const completeness = useProfileStore((s) => s.completeness);

  return (
    <div className="p-4">
      <RadarChart scores={completeness} size={220} />

      <div className="mt-4 space-y-2">
        {DOMAINS.map((key) => {
          const info = DOMAIN_INFO[key];
          const score = completeness.domains[key] || 0;

          return (
            <div key={key} className="flex items-center gap-3">
              <div
                className="w-2 h-2 rounded-full flex-shrink-0"
                style={{ background: info.color }}
              />
              <span className="text-xs text-stone-600 flex-1">
                {info.label}
              </span>
              <div className="w-16 h-1.5 bg-stone-100 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-700 ease-out"
                  style={{
                    width: `${score}%`,
                    background: info.color,
                  }}
                />
              </div>
              <span className="text-xs text-stone-400 w-8 text-right">
                {score}%
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
