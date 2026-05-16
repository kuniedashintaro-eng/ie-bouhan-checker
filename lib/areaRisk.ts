import areaRiskJson from "@/data/areaRisk.json";
import type { AreaRisk } from "@/lib/types";

type AreaRiskTable = Record<string, Record<string, AreaRisk>>;

const areaRiskTable = areaRiskJson as AreaRiskTable;

export function findAreaRisk(prefecture: string, city: string): AreaRisk & { matched: boolean } {
  const prefectureData = areaRiskTable[prefecture];
  const cityData = prefectureData?.[city];

  if (cityData) {
    return { ...cityData, matched: true };
  }

  return {
    matched: false,
    crimeLevel: 3,
    areaType: "全国平均に近い地域",
    features: [
      "地域データがまだ少ないため、一般的な住宅地として診断します",
      "夜間の明るさや家の見通しを確認すると安心です",
      "空き巣、自転車盗難、玄関まわりの置き配などに注意すると安心です"
    ]
  };
}

export function crimeTendenciesFor(level: number): string[] {
  if (level >= 4) {
    return ["自転車盗難", "置き配や玄関まわりのいたずら", "夜間の死角を使った侵入"];
  }

  if (level === 3) {
    return ["空き巣", "自転車盗難", "夜間の見通しが悪い場所での不安"];
  }

  return ["留守中の空き巣", "窓や勝手口からの侵入", "夜間に静かな場所での不安"];
}
