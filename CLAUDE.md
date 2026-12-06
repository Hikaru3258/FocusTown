# FocusTown — CLAUDE.md

> **重要ルール**: 各フェーズ開始前に実装を実際に動かして確認すること。バグ・クラッシュ・型エラー・表示崩れがないか確認し、問題があれば修正してから次へ進むこと。

---

## プロジェクト概要

**FocusTown** — レトロ風ポモドーロ × 放置育成アプリ（iOS/Android）
コンセプト: 「集中すればするほど、あなたの街が育つ」。レトロゲーム（SFC〜GBA世代）の美学、最小限の広告で月5,000〜10,000円の収益を目指す。

- 作成者: （非公開）
- パス: `~/ai/claude/FocusTown/`

### 技術スタック

| | |
|---|---|
| フレームワーク | React Native + Expo (SDK 52+) |
| 言語 | TypeScript（strict mode）|
| 状態管理 | Zustand |
| 永続化 | expo-sqlite |
| 広告 | react-native-google-mobile-ads (AdMob) |
| 通知 | expo-notifications |
| 音声 | expo-av |
| ナビゲーション | expo-router (file-based) |
| アニメーション | react-native-reanimated |
| フォント | PressStart2P（英語）、NotoSansJP_400Regular（日本語）|

---

## 実装進捗

Phase 1〜14 全完了。主要ディレクトリ: `app/(tabs)/` `src/stores/` `src/hooks/` `src/components/` `src/constants/` `src/db/`

### ファイル構成

```
app/_layout.tsx              ← フォントロード + DB初期化
app/(tabs)/_layout.tsx
app/(tabs)/index.tsx         ← タイマー画面
app/(tabs)/town.tsx          ← 街マップ画面
app/(tabs)/character.tsx     ← キャラ詳細画面
app/(tabs)/shop.tsx          ← ショップ画面
app/settings.tsx             ← 設定画面（モーダル）

src/stores/useTimerStore.ts / useTownStore.ts / useCharacterStore.ts
         useEconomyStore.ts / useSettingsStore.ts / useAnimationStore.ts

src/db/schema.ts / migrations.ts / repository.ts

src/hooks/useTimer.ts / useIdleRewards.ts / useNotifications.ts / useBgm.ts

src/components/common/  ← PixelText, PixelButton, CoinDisplay, PixelModal,
                           IdleRewardModal, StatusBar, CoinEarnEffect, LevelUpOverlay
src/components/timer/   ← TimerDisplay, TimerControls, SessionIndicator, TimerBackground
src/components/town/    ← TownMap, Building, Character, DayNightCycle
src/components/shop/    ← ShopItem, RewardAdButton ⚠️ AdMob未実装

src/constants/theme.ts / buildings.ts / characters.ts / economy.ts
src/constants/achievements.ts  ← ⚠️ 空ファイル（将来対応）
src/utils/sounds.ts / pixelScale.ts / timeFormat.ts / haptics.ts
src/types/index.ts
```

---

## デザインシステム（`src/constants/theme.ts`）

```
bg:     primary #0f0e17 / secondary #1a1a2e / tertiary #232946
text:   primary #fffffe / secondary #b8c1ec / dim #5f6c7b
accent: orange #ff8906 / cyan #0ff0fc / green #2cb67d / red #e53170 / purple #7f5af0 / yellow #ffd803
game:   grass #38b764 / water #3978a8 / path #c8b07d / roof #e06f5f
font:   en 'PressStart2P' / ja 'NotoSansJP_400Regular'
sizes:  xs:8 sm:10 md:12 lg:16 xl:20 xxl:28 title:36 / PIXEL_SCALE:3
```

---

## 経済バランス（`src/constants/economy.ts`）

- セッション: 50コイン / 追加1分+2 / ストリークボーナス最大+50%
- 広告: 100コイン / 1日最大10回 / クールダウン10分
- 放置: 5コイン/時（上限12時間）/ 建物ボーナス+0.5コイン/時/棟

---

## タイマー仕様

集中25分(5〜60) / 短休憩5分(1〜15) / 長休憩15分(5〜30) / 4セット/長休憩 / 目標8セッション/日
バックグラウンド: `expo-notifications` でタイマー完了通知 + `AppState` 復帰時に残り時間補正

---

## キャラクター（`src/constants/characters.ts`）

| ID | 名前 | アンロック条件 |
|----|------|------------|
| apprentice | ルナ | 初期 |
| knight | レオ | 累計10セッション |
| merchant | ポポ | ショップ初購入 |
| scholar | ミア | 図書館建設 |
| blacksmith | ガルド | 鍛冶屋建設 |
| fairy | ティナ | 累計100セッション |

1セッション = 10EXP / Lv.10, 25, 50 で衣装チェンジ
スプライト: `assets/sprites/characters/`（Kenney tiny-dungeon CC0）

---

## 建物（`src/constants/buildings.ts`）

| ID | コスト | 主な効果 |
|----|------|------|
| small_house | 100 | 放置+1コイン/時 |
| bakery | 200 | EXP+5% |
| blacksmith | 350 | ガルド解放 |
| library | 500 | ミア解放・EXP+10% |
| clocktower | 800 | タイマー+2分 |
| inn | 300 | 放置+3コイン/時 |
| fountain | 150 | デコ |
| flower_bed | 50 | デコ |
| street_lamp | 80 | デコ |
| magic_tower | 1500 | 全ボーナス+5% |

スプライト: `assets/sprites/buildings/`（Kenney tiny-town CC0）

---

## SQLiteスキーマ

```sql
settings (key TEXT PK, value TEXT)
timer_sessions (id, started_at, completed_at, duration_minutes, actual_minutes, type, coins_earned, completed)
characters (id TEXT PK, name, level, exp, mood, unlocked, unlocked_at, selected)
buildings (id, building_type, grid_x, grid_y, level, built_at, upgraded_at)
economy_log (id, type, amount, balance_after, created_at)
achievements (id TEXT PK, unlocked, unlocked_at, progress)
app_state (key TEXT PK, value, updated_at)  ← last_active_at, total_coins, today_ad_count
```

---

## コーディング規約

- 関数コンポーネント + hooks のみ
- スタイル: `StyleSheet.create`（インラインスタイル禁止）
- SQLite・AdMob は必ず try-catch
- `console.log` は `__DEV__` ガード必須
- マジックナンバー禁止 → `constants/` に定義

---

## リリース前 Blockers

| 項目 | 状態 |
|------|------|
| AdMob SDK 導入 | ❌ app.json の ID が `ca-app-pub-XXXX` のまま |
| iOS ATT（App Tracking Transparency） | ❌ 未実装 → iOS審査リジェクト確定 |
| プライバシーポリシー URL | ❌ 未設定 |
| SE/BGM | ❌ assets/sounds/ が空 |
| スプライト実機確認 | ⚠️ 適用済みだが要確認 |

---

## 将来タスク（Blockers 完了後）

Kenney 未使用タイル（約252枚）を活用した機能拡張。優先度順：

### 1. 宝箱アイコン（難易度: 低）
放置報酬モーダルのアイコンを宝箱スプライトに変更。閉→開アニメ、レアな宝箱で特別報酬を差別化。

### 2. キャラアニメーション（難易度: 中）
複数フレームで動かす。集中中: 作業モーション / 完了: 喜びジャンプ / 休憩: ストレッチ / 夜: 就寝。
`react-native-reanimated` の `useAnimatedStyle` でフレーム切り替え。

### 3. タウンマップ増強（難易度: 中）
草バリエーション・川・池・柵・岩・道路交差点タイルを追加。街レベルに応じて見た目が豊かになる演出。

### 4. アイテム追加（難易度: 中）
セッション完了時にランダムドロップ（集中の薬=EXP2倍、建設加速、特別コインなど）。インベントリ or ショップに追加。

### 5. モンスター討伐（難易度: 高）
一定セッション数ごとに出現。タイマー1分=1ダメージ。討伐でボーナスコイン・レアアイテム。キャラレベルでダメージ倍率変化。

### 6. 武器装備（難易度: 高、モンスター討伐と連携）
ショップで購入→キャラスプライト変化。武器ごとにボーナス効果（炎の剣: ダメージ+50%、魔法の杖: EXP+10% など）。

---

## 開発環境

```bash
cd ~/ai/claude/FocusTown
npx expo start
```
