"use client";

import { ChangeEvent, FormEvent, useMemo, useRef, useState } from "react";
import { AlertTriangle, Camera, Home, MapPin, RotateCcw, ShieldCheck, Sparkles } from "lucide-react";
import { AdSlot } from "@/components/AdSlot";
import { PrivacyNotice } from "@/components/PrivacyNotice";
import { diagnose, levelToStars } from "@/lib/diagnosis";
import { analyzeImageBrightness } from "@/lib/imageAnalysis";
import type { AddressInput, Answers, DiagnosisResult, ImageAnalysis, PhotoKey } from "@/lib/types";

const defaultAddress: AddressInput = {
  prefecture: "",
  city: "",
  town: ""
};

const defaultAnswers: Answers = {
  buildingType: "戸建て",
  brightnessAround: "普通",
  traffic: "普通",
  blindSpot: "わからない",
  hiddenWindows: "わからない",
  securityDevices: "わからない",
  concern: ""
};

const photoFields: Array<{ key: PhotoKey; label: string; required: boolean; help: string }> = [
  { key: "front", label: "正面写真", required: true, help: "道路側から見た家全体" },
  { key: "entrance", label: "玄関まわり", required: true, help: "ドア、門、ポーチなど" },
  { key: "side", label: "側面または裏側", required: true, help: "見えにくい場所の確認" },
  { key: "night", label: "夜の写真", required: false, help: "任意。夜の暗さ確認に使います" }
];

export default function HomePage() {
  const formRef = useRef<HTMLDivElement | null>(null);
  const resultRef = useRef<HTMLDivElement | null>(null);
  const [address, setAddress] = useState<AddressInput>(defaultAddress);
  const [answers, setAnswers] = useState<Answers>(defaultAnswers);
  const [imageAnalyses, setImageAnalyses] = useState<ImageAnalysis[]>([]);
  const [filesReady, setFilesReady] = useState<Record<PhotoKey, boolean>>({
    front: false,
    entrance: false,
    side: false,
    night: false
  });
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<DiagnosisResult | null>(null);

  const requiredPhotosReady = filesReady.front && filesReady.entrance && filesReady.side;

  const canSubmit = useMemo(() => {
    return Boolean(address.prefecture.trim() && address.city.trim() && requiredPhotosReady && !isAnalyzing);
  }, [address.city, address.prefecture, isAnalyzing, requiredPhotosReady]);

  function startDiagnosis() {
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function handlePhotoChange(event: ChangeEvent<HTMLInputElement>, key: PhotoKey, label: string) {
    const file = event.target.files?.[0];
    if (!file) {
      setFilesReady((current) => ({ ...current, [key]: false }));
      setImageAnalyses((current) => current.filter((item) => item.key !== key));
      return;
    }

    setIsAnalyzing(true);
    setError("");

    try {
      const analysis = await analyzeImageBrightness(file, key, label);
      setImageAnalyses((current) => [...current.filter((item) => item.key !== key), analysis]);
      setFilesReady((current) => ({ ...current, [key]: true }));
    } catch {
      setError("画像の明るさ解析に失敗しました。別の画像を選ぶか、質問回答だけで診断してください。");
      setFilesReady((current) => ({ ...current, [key]: true }));
    } finally {
      setIsAnalyzing(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!address.prefecture.trim() || !address.city.trim()) {
      setError("都道府県と市区町村を入力してください。");
      return;
    }

    if (!requiredPhotosReady) {
      setError("正面写真、玄関まわり、側面または裏側の写真を選んでください。");
      return;
    }

    const diagnosis = diagnose({ address, answers, imageAnalyses });
    setResult(diagnosis);
    window.setTimeout(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
  }

  function reset() {
    setAddress(defaultAddress);
    setAnswers(defaultAnswers);
    setImageAnalyses([]);
    setFilesReady({ front: false, entrance: false, side: false, night: false });
    setResult(null);
    setError("");
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <main className="min-h-screen bg-safety-soft">
      <Hero onStart={startDiagnosis} />

      <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 py-8 sm:px-6 lg:px-8">
        <AdSlot />

        <section ref={formRef} className="rounded-md bg-white p-5 shadow-soft sm:p-7">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-blue-50 text-blue-700">
              <Camera className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-950">診断入力</h2>
              <p className="mt-1 text-base leading-7 text-slate-600">
                写真はブラウザ内で明るさだけを確認します。画像ファイルや住所は送信・保存しません。
              </p>
            </div>
          </div>

          <form className="mt-7 space-y-8" onSubmit={handleSubmit}>
            <FormBlock title="写真アップロード" icon={<Camera className="h-5 w-5" aria-hidden="true" />}>
              <div className="grid gap-4 sm:grid-cols-2">
                {photoFields.map((field) => {
                  const analysis = imageAnalyses.find((item) => item.key === field.key);
                  return (
                    <label key={field.key} className="rounded-md border border-slate-200 bg-slate-50 p-4">
                      <span className="flex items-center justify-between gap-2 text-base font-bold text-slate-900">
                        {field.label}
                        <span className="text-sm font-medium text-slate-500">{field.required ? "必須" : "任意"}</span>
                      </span>
                      <span className="mt-1 block text-sm text-slate-600">{field.help}</span>
                      <input
                        className="focus-ring mt-4 block w-full rounded-md border border-slate-300 bg-white p-3 text-sm"
                        type="file"
                        accept="image/*"
                        onChange={(event) => handlePhotoChange(event, field.key, field.label)}
                      />
                      {analysis && (
                        <span className="mt-3 block rounded-md bg-white px-3 py-2 text-sm text-slate-700">
                          明るさ: {analysis.brightness ?? "未解析"} / {analysis.isDark ? "暗め" : "問題少なめ"}
                        </span>
                      )}
                    </label>
                  );
                })}
              </div>
            </FormBlock>

            <FormBlock title="住所入力" icon={<MapPin className="h-5 w-5" aria-hidden="true" />}>
              <div className="grid gap-4 sm:grid-cols-3">
                <TextInput
                  label="都道府県"
                  value={address.prefecture}
                  placeholder="東京都"
                  onChange={(value) => setAddress((current) => ({ ...current, prefecture: value }))}
                  required
                />
                <TextInput
                  label="市区町村"
                  value={address.city}
                  placeholder="新宿区"
                  onChange={(value) => setAddress((current) => ({ ...current, city: value }))}
                  required
                />
                <TextInput
                  label="町名・丁目"
                  value={address.town}
                  placeholder="西新宿1丁目"
                  onChange={(value) => setAddress((current) => ({ ...current, town: value }))}
                />
              </div>
            </FormBlock>

            <FormBlock title="質問項目" icon={<Home className="h-5 w-5" aria-hidden="true" />}>
              <div className="grid gap-4 sm:grid-cols-2">
                <SelectInput
                  label="建物タイプ"
                  value={answers.buildingType}
                  options={["戸建て", "アパート", "マンション"]}
                  onChange={(value) => setAnswers((current) => ({ ...current, buildingType: value as Answers["buildingType"] }))}
                />
                <SelectInput
                  label="周囲の明るさ"
                  value={answers.brightnessAround}
                  options={["明るい", "普通", "暗い"]}
                  onChange={(value) => setAnswers((current) => ({ ...current, brightnessAround: value as Answers["brightnessAround"] }))}
                />
                <SelectInput
                  label="人通り"
                  value={answers.traffic}
                  options={["多い", "普通", "少ない"]}
                  onChange={(value) => setAnswers((current) => ({ ...current, traffic: value as Answers["traffic"] }))}
                />
                <SelectInput
                  label="塀や植木で見えにくい場所があるか"
                  value={answers.blindSpot}
                  options={["はい", "いいえ", "わからない"]}
                  onChange={(value) => setAnswers((current) => ({ ...current, blindSpot: value as Answers["blindSpot"] }))}
                />
                <SelectInput
                  label="窓が道路から見えにくい場所にあるか"
                  value={answers.hiddenWindows}
                  options={["はい", "いいえ", "わからない"]}
                  onChange={(value) => setAnswers((current) => ({ ...current, hiddenWindows: value as Answers["hiddenWindows"] }))}
                />
                <SelectInput
                  label="防犯カメラやセンサーライトがあるか"
                  value={answers.securityDevices}
                  options={["ある", "ない", "わからない"]}
                  onChange={(value) => setAnswers((current) => ({ ...current, securityDevices: value as Answers["securityDevices"] }))}
                />
              </div>
              <label className="mt-4 block">
                <span className="text-base font-bold text-slate-900">気になること</span>
                <textarea
                  className="focus-ring mt-2 min-h-28 w-full resize-y rounded-md border border-slate-300 bg-white p-3 text-base"
                  value={answers.concern}
                  onChange={(event) => setAnswers((current) => ({ ...current, concern: event.target.value }))}
                  placeholder="例: 裏側が暗い、勝手口が道路から見えない"
                />
              </label>
            </FormBlock>

            {error && (
              <div className="flex gap-2 rounded-md border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                {error}
              </div>
            )}

            <div className="flex flex-col gap-4">
              <button
                className="focus-ring flex min-h-14 w-full items-center justify-center gap-2 rounded-md bg-blue-600 px-5 py-4 text-lg font-bold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
                type="submit"
                disabled={!canSubmit}
              >
                <Sparkles className="h-5 w-5" aria-hidden="true" />
                {isAnalyzing ? "画像を確認中..." : "診断する"}
              </button>
              <p className="text-center text-sm leading-6 text-slate-500">
                外部AI API、Google Maps API、サーバー保存は使っていません。
              </p>
            </div>
          </form>
        </section>

        <AdSlot />

        {result && (
          <section ref={resultRef} className="space-y-5 rounded-md bg-white p-5 shadow-soft sm:p-7">
            <ResultView result={result} onReset={reset} />
          </section>
        )}
      </div>
    </main>
  );
}

function Hero({ onStart }: { onStart: () => void }) {
  return (
    <section className="bg-gradient-to-b from-blue-50 to-slate-50">
      <div className="mx-auto grid w-full max-w-5xl gap-7 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="inline-flex w-fit items-center gap-2 rounded-md border border-blue-100 bg-white px-3 py-2 text-sm font-bold text-blue-700">
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          画像は保存しないMVP
        </div>
        <div>
          <h1 className="text-4xl font-black leading-tight text-slate-950 sm:text-6xl">イエ防犯チェッカー</h1>
          <p className="mt-5 max-w-2xl text-xl font-medium leading-9 text-slate-700">
            家の写真と住所を入れるだけ。防犯の気になるポイントをかんたんチェック。
          </p>
          <p className="mt-4 max-w-2xl text-lg font-bold leading-8 text-blue-700">
            家の状態と地域の傾向を合わせて、危険度を5段階でチェックします。
          </p>
          <p className="mt-2 max-w-2xl text-base leading-7 text-slate-600">
            記入された住所や質問内容、アップロード画像は保存されません。
          </p>
        </div>
        <button
          className="focus-ring flex min-h-14 w-full items-center justify-center gap-2 rounded-md bg-blue-600 px-6 py-4 text-lg font-bold text-white shadow-sm transition hover:bg-blue-700 sm:w-fit"
          type="button"
          onClick={onStart}
        >
          診断開始
        </button>
        <div className="grid gap-3 text-base leading-7 text-slate-600 sm:grid-cols-2">
          <p className="rounded-md border border-slate-200 bg-white p-4">この診断は防犯を保証するものではありません</p>
          <p className="rounded-md border border-slate-200 bg-white p-4">写真や住所は保存されません</p>
        </div>
        <PrivacyNotice />
      </div>
    </section>
  );
}

function FormBlock({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <fieldset className="rounded-md border border-slate-200 p-4 sm:p-5">
      <legend className="flex items-center gap-2 px-2 text-lg font-bold text-slate-950">
        <span className="text-blue-600">{icon}</span>
        {title}
      </legend>
      <div className="mt-4">{children}</div>
    </fieldset>
  );
}

function TextInput({
  label,
  value,
  placeholder,
  onChange,
  required = false
}: {
  label: string;
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
  required?: boolean;
}) {
  return (
    <label className="block">
      <span className="text-base font-bold text-slate-900">
        {label}
        {required && <span className="ml-1 text-sm text-blue-600">必須</span>}
      </span>
      <input
        className="focus-ring mt-2 w-full rounded-md border border-slate-300 bg-white p-3 text-base"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
      />
    </label>
  );
}

function SelectInput({
  label,
  value,
  options,
  onChange
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
}) {
  return (
    <label className="block">
      <span className="text-base font-bold text-slate-900">{label}</span>
      <select
        className="focus-ring mt-2 w-full rounded-md border border-slate-300 bg-white p-3 text-base"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}

function ResultView({ result, onReset }: { result: DiagnosisResult; onReset: () => void }) {
  return (
    <>
      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-amber-50 text-amber-600">
          <ShieldCheck className="h-6 w-6" aria-hidden="true" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-slate-950">診断結果</h2>
          <p className="mt-1 text-base leading-7 text-slate-600">
            不安を大きくするためではなく、今日からできる対策を見つけるための結果です。
          </p>
        </div>
      </div>

      <div className="rounded-md border border-amber-200 bg-amber-50 p-5">
        <p className="text-base font-bold text-slate-700">総合危険度</p>
        <p className="mt-2 text-4xl font-black tracking-normal text-amber-600">{result.stars}</p>
        <p className="mt-2 text-sm leading-6 text-slate-700">
          家の防犯状態: {levelToStars(result.homeRisk)} / 地域の防犯傾向: {levelToStars(result.areaRisk)}
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <ResultCard title="地域の防犯傾向">
          <p>{result.area.message}</p>
          <dl className="mt-4 space-y-3">
            <div>
              <dt className="font-bold text-slate-900">地域リスク</dt>
              <dd>{levelToStars(result.areaRisk)}</dd>
            </div>
            <div>
              <dt className="font-bold text-slate-900">地域タイプ</dt>
              <dd>{result.area.areaType}</dd>
            </div>
          </dl>
        </ResultCard>

        <ResultCard title="家の防犯状態">
          <p>{result.home.summary}</p>
          <ul className="mt-4 space-y-2">
            {result.home.currentState.map((item) => (
              <li key={item}>・{item}</li>
            ))}
          </ul>
        </ResultCard>
      </div>

      <ResultCard title="地域の特徴">
        <ul className="space-y-2">
          {result.area.features.map((item) => (
            <li key={item}>・{item}傾向があります。</li>
          ))}
        </ul>
      </ResultCard>

      <ResultCard title="注意しやすい犯罪傾向">
        <div className="flex flex-wrap gap-2">
          {result.area.crimeTendencies.map((item) => (
            <span key={item} className="rounded-md bg-slate-100 px-3 py-2 text-sm font-bold text-slate-700">
              {item}
            </span>
          ))}
        </div>
        <p className="mt-3 text-sm text-slate-600">断定ではありません。家の場所や時間帯に合わせて注意すると安心です。</p>
      </ResultCard>

      <div className="grid gap-4 md:grid-cols-2">
        <ResultList title="特に注意したいポイント" items={result.home.attentionPoints} />
        <ResultList title="すぐできる対策" items={result.home.quickActions} numbered />
        <ResultList title="おすすめ防犯グッズカテゴリ" items={result.home.productCategories} />
        <div className="space-y-4">
          <ResultList title="賃貸でもできる対策" items={result.home.rentalActions} />
          <AdSlot compact />
        </div>
      </div>

      <PrivacyNotice />
      <AdSlot />

      <button
        className="focus-ring flex min-h-14 w-full items-center justify-center gap-2 rounded-md border border-blue-200 bg-white px-5 py-4 text-lg font-bold text-blue-700 transition hover:bg-blue-50"
        type="button"
        onClick={onReset}
      >
        <RotateCcw className="h-5 w-5" aria-hidden="true" />
        再診断する
      </button>
    </>
  );
}

function ResultCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-md border border-slate-200 bg-white p-5 text-base leading-7 text-slate-700">
      <h3 className="text-lg font-bold text-slate-950">{title}</h3>
      <div className="mt-3">{children}</div>
    </section>
  );
}

function ResultList({ title, items, numbered = false }: { title: string; items: string[]; numbered?: boolean }) {
  const Tag = numbered ? "ol" : "ul";
  return (
    <ResultCard title={title}>
      <Tag className="space-y-2">
        {items.map((item, index) => (
          <li key={item}>
            {numbered ? `${index + 1}. ` : "・"}
            {item}
          </li>
        ))}
      </Tag>
    </ResultCard>
  );
}
