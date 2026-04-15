"use client";

import type { DomainKey, CompletenessScores } from "@/types/profile";

interface RadarChartProps {
  scores: CompletenessScores;
  size?: number;
}

const DOMAIN_LABELS: Record<DomainKey, string> = {
  A: "硬性事实",
  B: "软性特质",
  C: "关系网络",
  D: "环境背景",
  E: "时间线索",
  F: "张力矛盾",
};

const DOMAIN_COLORS: Record<DomainKey, string> = {
  A: "#6366F1",
  B: "#8B5CF6",
  C: "#10B981",
  D: "#3B82F6",
  E: "#F59E0B",
  F: "#EF4444",
};

const DOMAINS: DomainKey[] = ["A", "B", "C", "D", "E", "F"];

export function RadarChart({ scores, size = 240 }: RadarChartProps) {
  const cx = size / 2;
  const cy = size / 2;
  const radius = (size / 2) - 40;
  const angleStep = (2 * Math.PI) / 6;

  // 生成六边形网格线
  const gridLevels = [0.25, 0.5, 0.75, 1.0];

  function getPoint(index: number, value: number): { x: number; y: number } {
    const angle = angleStep * index - Math.PI / 2;
    return {
      x: cx + radius * value * Math.cos(angle),
      y: cy + radius * value * Math.sin(angle),
    };
  }

  function getPolygonPoints(value: number): string {
    return DOMAINS.map((_, i) => {
      const p = getPoint(i, value);
      return `${p.x},${p.y}`;
    }).join(" ");
  }

  // 数据多边形
  const dataPoints = DOMAINS.map((key, i) => {
    const value = (scores.domains[key] || 0) / 100;
    return getPoint(i, value);
  });
  const dataPolygon = dataPoints.map((p) => `${p.x},${p.y}`).join(" ");

  return (
    <div className="flex flex-col items-center">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="transition-all duration-500"
      >
        {/* 网格 */}
        {gridLevels.map((level) => (
          <polygon
            key={level}
            points={getPolygonPoints(level)}
            fill="none"
            stroke="#E7E5E4"
            strokeWidth="1"
          />
        ))}

        {/* 轴线 */}
        {DOMAINS.map((_, i) => {
          const p = getPoint(i, 1);
          return (
            <line
              key={i}
              x1={cx}
              y1={cy}
              x2={p.x}
              y2={p.y}
              stroke="#E7E5E4"
              strokeWidth="1"
            />
          );
        })}

        {/* 数据区域 */}
        <polygon
          points={dataPolygon}
          fill="rgba(99, 102, 241, 0.15)"
          stroke="#6366F1"
          strokeWidth="2"
          className="transition-all duration-700 ease-out"
        />

        {/* 数据点 */}
        {dataPoints.map((p, i) => (
          <circle
            key={i}
            cx={p.x}
            cy={p.y}
            r="4"
            fill={DOMAIN_COLORS[DOMAINS[i]]}
            stroke="white"
            strokeWidth="2"
            className="transition-all duration-700 ease-out"
          />
        ))}

        {/* 标签 */}
        {DOMAINS.map((key, i) => {
          const p = getPoint(i, 1.25);
          return (
            <text
              key={key}
              x={p.x}
              y={p.y}
              textAnchor="middle"
              dominantBaseline="middle"
              className="text-xs fill-stone-500"
              style={{ fontSize: "11px" }}
            >
              {DOMAIN_LABELS[key]}
            </text>
          );
        })}
      </svg>

      {/* 总完整度 */}
      <div className="mt-2 text-center">
        <span className="text-2xl font-bold text-indigo-600">
          {scores.overall}%
        </span>
        <span className="text-sm text-stone-400 ml-1">信息完整度</span>
      </div>
    </div>
  );
}
