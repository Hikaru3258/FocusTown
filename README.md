# FocusTown

レトロ風ポモドーロ × 放置育成アプリ（iOS / Android）。**集中すればするほど、あなたの街が育つ。**

ポモドーロタイマーで集中するとコインが貯まり、街に建物を建てたりキャラクターを育てたりできます。SFC〜GBA世代のドット絵風デザインです。

## 機能

- ポモドーロタイマー（集中・休憩、通知）
- 街マップ（建物の設置、昼夜の変化）
- キャラクター育成（レベルアップ演出）、ショップ
- 放置報酬（アプリを閉じている間に貯まる分の受け取り）
- BGM・効果音・ハプティクス、日本語 / 英語フォント（PressStart2P / Noto Sans JP）

## 技術スタック

React Native / Expo（Expo Router）、TypeScript（strict）、Zustand、expo-sqlite、Reanimated、expo-notifications / expo-av。

```
app/        画面（expo-router: タイマー・街・キャラ・ショップ・設定）
src/stores  Zustand ストア（タイマー・街・キャラ・経済・設定）
src/db      SQLite のスキーマ・マイグレーション・リポジトリ
src/hooks   タイマー・放置報酬・通知・BGM
src/components, src/constants
```

## 動かし方

```bash
npm install
npx expo start      # i / a / w で iOS / Android / Web
```

## 現状

Phase 1〜14 の実装は完了しています。リワード広告（AdMob）と実績機能は未実装です。設計メモは [CLAUDE.md](CLAUDE.md)。AIコーディングエージェント（Claude Code）を使って開発しました。
