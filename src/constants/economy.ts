// ============================================================
// Economy Balance Constants (aligned with spec)
// ============================================================

/** Coins earned per completed 25-min focus session */
export const COINS_PER_FOCUS_SESSION = 50;

/** Extra coins per minute for sessions longer than 25 min */
export const COINS_PER_MINUTE_BONUS = 2;

/** Streak bonus per consecutive session (additive, max 50%) */
export const STREAK_BONUS_MULTIPLIER = 0.1;

/** Max streak multiplier cap (50%) */
export const STREAK_BONUS_MAX = 0.5;

/** Coins rewarded for watching a reward ad */
export const AD_COIN_REWARD = 100;

/** Whether a "2× reward" ad can be offered after sessions */
export const AD_DOUBLE_REWARD = true;

/** Cooldown between ad views (minutes) */
export const AD_COOLDOWN_MINUTES = 10;

/** Max ad views per day */
export const AD_MAX_PER_DAY = 10;

/** Base idle coins per hour (no buildings) */
export const IDLE_COINS_PER_HOUR = 5;

/** Additional idle coins per hour per unlocked building level */
export const IDLE_BUILDING_BONUS = 0.5;

/** Maximum hours of idle reward accumulation */
export const IDLE_MAX_HOURS = 12;

/** EXP gained per completed focus session */
export const EXP_PER_SESSION = 10;

// ============================================================
// Building Costs (reference — actual data lives in buildings.ts)
// ============================================================

export const BUILDING_UPGRADE_FACTOR = 1.5;
