# 🔮 Lucky Compass — 全占術統合 開運ナビ

**APIキー不要 • 完全無料 • GitHub Pagesで動作**

![Lucky Compass](https://img.shields.io/badge/Lucky%20Compass-v3.0-gold)
![License](https://img.shields.io/badge/license-MIT-blue)
![No API Key](https://img.shields.io/badge/API%20Key-不要-green)

## ✨ 特徴

- **完全オフライン動作** — Anthropic APIキー不要
- **全15種占術統合** — 西洋占星術・タロット・数秘術・ルーン・東洋占星術・風水・四柱推命・紫微斗数・0学・姓名判断・九星気学・おみくじ・六曜・算命学・血液型
- **毎日変わる結果** — 日付＋生年月日のシード値で日替わり算出
- **5タブ構成** — 運勢・ガチャ・開運・暦・設定
- **設定は端末に自動保存** — プロフィールと選択中のゲームを次回も引き継ぎ（外部送信なし）
- **更新のお知らせ** — 新しい版が公開されると、画面下のボタンで更新できます
- **オフライン対応** — 一度開けば電波がなくても占えます（店・スポット検索を除く）

## 📱 機能一覧

| タブ | 機能 |
|------|------|
| 🔮 運勢 | 総合スコア・ラッキータイム（今と次を表示）・方位・スポット（実際の方位つき）・フード・全占術詳細・高画質シェアカード（2160×2700px） |
| 🎰 ガチャ | 選んだゲームのランキング・引くべき時間・ルーティン |
| ✨ 開運 | アニソン・フード・今週の本・ラッキーカラー |
| 📅 暦 | 日別の点数・開運日・月間ランキング（日／時間／ガチャ） |
| ⚙️ 設定 | 生年月日・出生時刻・星座・干支・九星・姓名など |

## 🚀 GitHub Pages へのデプロイ手順

### 方法①：GitHub.com からアップロード（推奨・一番簡単）

1. [github.com](https://github.com) にログイン（アカウントがなければ無料登録）
2. 右上の「＋」→「New repository」をクリック
3. Repository name に `lucky-compass` と入力
4. 「Public」を選択して「Create repository」
5. 「uploading an existing file」をクリック
6. `index.html`・`sw.js`・`manifest.webmanifest`・`icon` で始まる画像・`apple-touch-icon.png` をドラッグ＆ドロップ
7. 「Commit changes」ボタンをクリック
8. リポジトリの「Settings」→「Pages」→「Branch: main」→「Save」
9. 数分後に `https://あなたのGitHubユーザー名.github.io/lucky-compass/` で公開！

### 方法②：Git コマンド（開発者向け）

```bash
git clone https://github.com/あなたのユーザー名/lucky-compass.git
cp index.html sw.js manifest.webmanifest *.png *.svg lucky-compass/
cd lucky-compass
git add .
git commit -m "🔮 Lucky Compass v2.0"
git push origin main
```

GitHub の Settings → Pages → Branch: main → Save

## 📖 使い方

1. 初回だけ「🔮 占う人の情報を入力」から生年月日を入力（星座・干支・九星は自動。出生時刻・血液型・姓名は任意）
2. 「✨ 今日の運勢を占う」をタップ
3. 周辺の店やスポットも見たい時は「📍 場所の設定」から現在地か住所を指定
4. ホーム画面に入れ直す時は「⚙️ 設定」→「📦 引き継ぎコードをコピー」→ 新しいアプリで「📥 貼り付けて引き継ぐ」

## 🧪 開発

- テスト: `node --test tests/*.test.mjs`（追加インストール不要）
- 画像やアイコンを更新したら `sw.js` の `VERSION` と、`index.html`・`manifest.webmanifest`・`sw.js` のアイコンに付けた `?v=` を上げてください

## 📜 占術一覧

1. **西洋占星術** — 12星座×日付の周期で算出
2. **タロットカード** — 日替わりカードドロー（大アルカナ12枚）
3. **数秘術** — 生年月日から命数を計算
4. **ルーン占い** — 10種のルーン文字から日替わりドロー
5. **東洋占星術** — 干支×月の周期
6. **風水** — 吉方位・ラッキーカラー算出
7. **四柱推命** — 天干地支の組み合わせ
8. **紫微斗数** — 旧暦生年月日と出生時刻から14主星・11副星の命盤と流日を算出
9. **0学占い** — シード値ベース算命
10. **姓名判断** — 新字体の画数から五格（天・人・地・外・総）を算出し、81数理で判定
11. **九星気学** — 九星×月の飛泊位置
12. **おみくじ** — 7段階（大吉〜大凶）重み付き抽選
13. **六曜** — 天文計算による旧暦から算出
14. **算命学** — 生年月日ベース算出
15. **血液型占い** — A・B・O・AB型別日替わり

## 🙏 データ出典

- 漢字の画数: [KANJIDIC2](https://www.edrdg.org/wiki/index.php/KANJIDIC_Project)（© EDRDG, CC BY-SA 4.0）をもとに作成
- 店・スポット: © OpenStreetMap contributors (ODbL)

## ⚖️ License

MIT License — 自由に使用・改変・配布可能

## 🙏 クレジット

Lucky Compass — Powered by 全占術統合アルゴリズム
