import { crimeTendenciesFor, findAreaRisk } from "@/lib/areaRisk";
import type { DiagnosisInput, DiagnosisResult } from "@/lib/types";

export function diagnose(input: DiagnosisInput): DiagnosisResult {
  const areaRisk = findAreaRisk(input.address.prefecture, input.address.city);
  const homeScore = calculateHomeScore(input);
  const totalScore = homeScore + areaRisk.crimeLevel;
  const totalRisk = scoreToLevel(totalScore);
  const homeRisk = scoreToLevel(homeScore);

  const attentionPoints = buildAttentionPoints(input);
  const currentState = buildCurrentState(input);

  return {
    totalRisk,
    homeRisk,
    areaRisk: areaRisk.crimeLevel,
    totalScore,
    homeScore,
    stars: levelToStars(totalRisk),
    area: {
      matched: areaRisk.matched,
      areaType: areaRisk.areaType,
      features: areaRisk.features,
      crimeTendencies: crimeTendenciesFor(areaRisk.crimeLevel),
      message: areaRisk.matched
        ? `この地域は「${areaRisk.areaType}」の傾向があります。場所によって明るさや人通りが変わるため、家のまわりの見通しも合わせて見ると安心です。`
        : "この地域の詳しいサンプルデータはまだありません。全国平均に近い条件として、家のまわりの明るさや見通しを中心に診断しています。"
    },
    home: {
      summary: buildHomeSummary(homeRisk, input),
      currentState,
      attentionPoints,
      quickActions: buildQuickActions(input, attentionPoints),
      rentalActions: [
        "窓に補助錠をつける",
        "玄関にドアスコープカバーをつける",
        "電池式の人感センサーライトを置く",
        "防犯フィルムや防犯ステッカーを使う",
        "ベランダや玄関前の見通しをよくする"
      ],
      productCategories: [
        "人感センサーライト",
        "窓用補助錠",
        "防犯砂利",
        "カメラ付きインターホン",
        "屋外用防犯カメラ",
        "防犯フィルム"
      ]
    }
  };
}

function calculateHomeScore(input: DiagnosisInput): number {
  const { answers, imageAnalyses } = input;
  let score = 0;

  if (answers.brightnessAround === "暗い") score += 2;
  if (answers.traffic === "少ない") score += 1;
  if (answers.blindSpot === "はい") score += 2;
  if (answers.hiddenWindows === "はい") score += 2;
  if (answers.securityDevices === "ない") score += 1;
  if (answers.buildingType === "戸建て") score += 1;

  const darkRequiredPhotos = imageAnalyses.filter((image) => image.key !== "night" && image.isDark).length;
  const nightPhoto = imageAnalyses.find((image) => image.key === "night");

  if (darkRequiredPhotos >= 2) score += 1;
  if (nightPhoto?.isDark) score += 2;

  return score;
}

function scoreToLevel(score: number): number {
  if (score <= 2) return 1;
  if (score <= 4) return 2;
  if (score <= 6) return 3;
  if (score <= 8) return 4;
  return 5;
}

export function levelToStars(level: number): string {
  return "★".repeat(level) + "☆".repeat(5 - level);
}

function buildCurrentState(input: DiagnosisInput): string[] {
  const { answers, imageAnalyses } = input;
  const states = [
    `${answers.buildingType}として診断しています。`,
    `周囲の明るさは「${answers.brightnessAround}」、人通りは「${answers.traffic}」です。`
  ];

  const analyzed = imageAnalyses.filter((image) => image.brightness !== null);
  if (analyzed.length > 0) {
    const darkLabels = analyzed.filter((image) => image.isDark).map((image) => image.label);
    states.push(
      darkLabels.length > 0
        ? `${darkLabels.join("、")}は写真の明るさが少なめでした。`
        : "写真から見る明るさは、大きく暗すぎる状態ではありませんでした。"
    );
  }

  if (answers.concern.trim()) {
    states.push(`気になること: ${answers.concern.trim()}`);
  }

  return states;
}

function buildAttentionPoints(input: DiagnosisInput): string[] {
  const { answers, imageAnalyses } = input;
  const points: string[] = [];

  if (answers.brightnessAround === "暗い") points.push("夜に暗くなりやすい場所があります");
  if (answers.traffic === "少ない") points.push("人通りが少ない時間帯は見守りが弱くなりやすいです");
  if (answers.blindSpot === "はい") points.push("塀や植木で見えにくい場所があります");
  if (answers.hiddenWindows === "はい") points.push("道路から見えにくい窓があります");
  if (answers.securityDevices === "ない") points.push("ライトやカメラなどの見える対策が少なめです");
  if (imageAnalyses.some((image) => image.key === "night" && image.isDark)) points.push("夜の写真が暗めです");

  return points.length > 0 ? points : ["大きな不安点は少なめですが、窓と玄関まわりの確認を続けると安心です"];
}

function buildQuickActions(input: DiagnosisInput, attentionPoints: string[]): string[] {
  const actions = new Set<string>();

  if (attentionPoints.some((point) => point.includes("暗"))) {
    actions.add("人感センサーライトを設置する");
  }

  if (input.answers.hiddenWindows === "はい") {
    actions.add("窓に補助錠をつける");
    actions.add("防犯フィルムを検討する");
  }

  if (input.answers.blindSpot === "はい") {
    actions.add("植木や塀まわりの見通しをよくする");
    actions.add("防犯砂利を使う");
  }

  if (input.answers.securityDevices !== "ある") {
    actions.add("カメラ付きインターホンや屋外カメラを検討する");
  }

  actions.add("玄関、窓、勝手口の鍵を毎日確認する");

  return Array.from(actions).slice(0, 5);
}

function buildHomeSummary(homeRisk: number, input: DiagnosisInput): string {
  if (homeRisk <= 2) {
    return "家の状態は、今の入力内容では大きな心配は少なめです。玄関と窓の基本対策を続けると安心です。";
  }

  if (homeRisk === 3) {
    return "玄関まわりは大きな問題が少なくても、暗い場所や見えにくい窓がある場合は注意すると安心です。";
  }

  if (input.answers.blindSpot === "はい" || input.answers.hiddenWindows === "はい") {
    return "家のまわりに見えにくい場所があるため、明るさと見通しをよくする対策が役立ちます。";
  }

  return "夜間の明るさや人通りの少なさに注意が必要です。小さな対策を重ねると安心に近づきます。";
}
