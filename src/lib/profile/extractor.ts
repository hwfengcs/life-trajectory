import type { PersonProfile, DomainKey } from "@/types/profile";

interface ParsedExtraction {
  dimensionId: string;
  value: string;
  confidence: number;
  source: "user_stated" | "inferred" | "assumed";
}

/**
 * 从 AI 回复中解析 <extracted> 标签
 */
export function parseExtractedInfo(content: string): ParsedExtraction[] {
  const match = content.match(/<extracted>([\s\S]*?)<\/extracted>/);
  if (!match) return [];

  const lines = match[1].trim().split("\n").filter((l) => l.trim());
  const results: ParsedExtraction[] = [];

  for (const line of lines) {
    // 格式: [A2.1] 在职，互联网行业 | 置信度:高 | 来源:用户陈述
    const idMatch = line.match(/\[([A-F]\d+\.\d+)\]/);
    if (!idMatch) continue;

    const dimensionId = idMatch[1];
    const afterId = line.slice(line.indexOf("]") + 1).trim();
    const parts = afterId.split("|").map((p) => p.trim());

    const value = parts[0] || "";
    let confidence = 0.7;
    let source: ParsedExtraction["source"] = "user_stated";

    for (const part of parts) {
      if (part.includes("置信度:高") || part.includes("confidence: 1") || part.includes("confidence: 0.9")) {
        confidence = 0.9;
      } else if (part.includes("置信度:中") || part.includes("confidence: 0.7")) {
        confidence = 0.7;
      } else if (part.includes("置信度:低") || part.includes("confidence: 0.5")) {
        confidence = 0.5;
      }

      if (part.includes("来源:推断") || part.includes("source: inferred")) {
        source = "inferred";
      } else if (part.includes("来源:假设") || part.includes("source: assumed")) {
        source = "assumed";
      }
    }

    results.push({ dimensionId, value, confidence, source });
  }

  return results;
}

/**
 * 将提取的信息合并到 Profile 中
 */
export function mergeExtractedInfo(
  profile: PersonProfile,
  extractions: ParsedExtraction[],
  sourceMessageId: string
): PersonProfile {
  const updated = structuredClone(profile);

  for (const extraction of extractions) {
    const domainKey = extraction.dimensionId.charAt(0) as DomainKey;
    const domain = updated.domains[domainKey];
    if (!domain) continue;

    const dimension = domain.dimensions.find(
      (d) => d.id === extraction.dimensionId
    );
    if (!dimension) continue;

    // 只在新信息置信度更高时更新
    if (dimension.value === null || extraction.confidence >= dimension.confidence) {
      dimension.value = extraction.value;
      dimension.confidence = extraction.confidence;
      if (!dimension.source.includes(sourceMessageId)) {
        dimension.source.push(sourceMessageId);
      }
    }
  }

  updated.updatedAt = Date.now();
  return updated;
}
