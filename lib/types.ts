export type BuildingType = "戸建て" | "アパート" | "マンション";
export type ThreeChoice = "はい" | "いいえ" | "わからない";
export type LevelChoice = "明るい" | "普通" | "暗い";
export type TrafficChoice = "多い" | "普通" | "少ない";
export type SecurityDeviceChoice = "ある" | "ない" | "わからない";

export type PhotoKey = "front" | "entrance" | "side" | "night";

export type ImageAnalysis = {
  key: PhotoKey;
  label: string;
  brightness: number | null;
  isDark: boolean;
};

export type AreaRisk = {
  crimeLevel: number;
  areaType: string;
  features: string[];
};

export type AddressInput = {
  prefecture: string;
  city: string;
  town: string;
};

export type Answers = {
  buildingType: BuildingType;
  brightnessAround: LevelChoice;
  traffic: TrafficChoice;
  blindSpot: ThreeChoice;
  hiddenWindows: ThreeChoice;
  securityDevices: SecurityDeviceChoice;
  concern: string;
};

export type DiagnosisInput = {
  address: AddressInput;
  answers: Answers;
  imageAnalyses: ImageAnalysis[];
};

export type DiagnosisResult = {
  totalRisk: number;
  homeRisk: number;
  areaRisk: number;
  totalScore: number;
  homeScore: number;
  stars: string;
  area: {
    matched: boolean;
    areaType: string;
    features: string[];
    crimeTendencies: string[];
    message: string;
  };
  home: {
    summary: string;
    currentState: string[];
    attentionPoints: string[];
    quickActions: string[];
    rentalActions: string[];
    productCategories: string[];
  };
};
