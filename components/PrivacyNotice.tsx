import { ShieldCheck } from "lucide-react";

export function PrivacyNotice() {
  const items = [
    "アップロード画像はブラウザ内で処理され、保存されません",
    "入力された住所は診断のためだけに使われ、保存されません",
    "この診断は防犯を保証するものではありません",
    "実際の防犯対策は、必要に応じて専門業者や警察の情報も確認してください"
  ];

  return (
    <section className="rounded-md border border-blue-100 bg-blue-50 p-4">
      <div className="flex items-start gap-3">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" aria-hidden="true" />
        <div>
          <h2 className="text-base font-bold text-slate-900">プライバシーと注意</h2>
          <ul className="mt-2 space-y-1.5 text-sm leading-6 text-slate-700">
            {items.map((item) => (
              <li key={item}>・{item}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
