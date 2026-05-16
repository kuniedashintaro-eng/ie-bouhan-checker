# イエ防犯チェッカー

家の外観写真、住所、簡単な質問から「家そのものの防犯状態」と「地域の防犯傾向」を5段階でチェックする、ブラウザ向けMVPです。

## 特徴

- OpenAI APIなどの外部AI APIは使いません
- Google Maps APIは使いません
- 画像はCanvas APIでブラウザ内解析し、サーバーに保存しません
- 住所は地域データ照合のためだけに使い、保存しません
- 地域診断はローカルJSONのサンプルデータを使います
- Vercel公開を想定したNext.js構成です

## 技術構成

- Next.js
- TypeScript
- Tailwind CSS
- Canvas API
- Vercel

OpenCV.jsを追加する場合は、`lib/imageAnalysis.ts` の画像解析部分を差し替えたり、別モジュールとして追加できます。

## ローカル起動方法

```bash
npm install
npm run dev
```

ブラウザで次を開きます。

```text
http://localhost:3000
```

型チェック:

```bash
npm run typecheck
```

本番ビルド:

```bash
npm run build
```

## Vercel公開方法

1. このプロジェクトをGitHubなどのリポジトリにpushします。
2. Vercelで「Add New Project」を選びます。
3. 対象リポジトリを選択します。
4. Framework Preset が `Next.js` になっていることを確認します。
5. Build Command は通常 `npm run build`、Output Directory は未設定でOKです。
6. Deployします。

環境変数は不要です。外部AI APIやGoogle Maps APIを使っていないため、APIキーも不要です。

## サンプル地域データ

地域データは [data/areaRisk.json](/Users/shintarokunieda/Documents/Codex/2026-05-16/web-5-openai-api-ai-api/data/areaRisk.json) にあります。

例:

```json
{
  "東京都": {
    "新宿区": {
      "crimeLevel": 4,
      "areaType": "繁華街・住宅混在",
      "features": ["夜間の人通りが多い", "自転車盗難に注意", "路地や建物の死角に注意"]
    }
  }
}
```

入力された都道府県と市区町村が一致した場合、その地域データを使います。一致しない場合は全国平均に近い汎用コメントを表示します。

## 診断ロジック

### 家スコア

質問回答と画像の簡易解析から加点します。

- 周囲が暗い: `+2`
- 人通りが少ない: `+1`
- 塀や植木で見えにくい場所がある: `+2`
- 道路から見えにくい窓がある: `+2`
- 防犯カメラやセンサーライトがない: `+1`
- 建物タイプが戸建て: `+1`
- 必須写真のうち暗い写真が複数ある: `+1`
- 夜の写真が暗い: `+2`

画像解析は [lib/imageAnalysis.ts](/Users/shintarokunieda/Documents/Codex/2026-05-16/web-5-openai-api-ai-api/lib/imageAnalysis.ts) でCanvas APIを使い、平均輝度を計算します。画像解析に失敗しても、質問回答を中心に診断できます。

### 地域スコア

[data/areaRisk.json](/Users/shintarokunieda/Documents/Codex/2026-05-16/web-5-openai-api-ai-api/data/areaRisk.json) の `crimeLevel` を1〜5の地域リスクとして使います。

### 総合スコア

家スコアと地域リスクを合計し、次の5段階に変換します。

- `0〜2`: ★☆☆☆☆
- `3〜4`: ★★☆☆☆
- `5〜6`: ★★★☆☆
- `7〜8`: ★★★★☆
- `9以上`: ★★★★★

診断本体は [lib/diagnosis.ts](/Users/shintarokunieda/Documents/Codex/2026-05-16/web-5-openai-api-ai-api/lib/diagnosis.ts) にあります。

## 広告枠

Google AdSenseなどを後から入れられるように、次の場所に「広告スペース」の仮枠を置いています。

- トップページ下部
- 入力ページ下部
- 診断結果ページ下部
- おすすめグッズ欄の下

広告クリックを誘導する文言は入れていません。

## プライバシー方針

アプリ画面内に次の文言を表示しています。

- アップロード画像はブラウザ内で処理され、保存されません
- 入力された住所は診断のためだけに使われ、保存されません
- この診断は防犯を保証するものではありません
- 実際の防犯対策は、必要に応じて専門業者や警察の情報も確認してください

## 将来の拡張案

- 本物の犯罪オープンデータCSV読み込み
- 有料詳細レポート
- PDF出力
- Amazonアソシエイトリンク
- 防犯グッズ比較
- 住所の細かい地域判定
- AI APIによる詳細診断
- Google Maps API連携

これらを追加しやすいように、地域診断、画像解析、診断ロジックを `lib/` と `data/` に分けています。
