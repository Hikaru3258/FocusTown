import { useEffect, useCallback, useRef } from 'react';
import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import type { TimerMode } from '../types';

// expo-notifications' scheduling/listener APIs are not implemented on web and
// throw UnavailabilityError. Guard every entry point so web runs silently.
const IS_WEB = Platform.OS === 'web';

// ─── Notification channel IDs ─────────────────────────────────────────────────
const TIMER_NOTIFICATION_ID_KEY = 'timer_notification';
const IDLE_NOTIFICATION_ID_KEY = 'idle_notification';
const DAILY_REMINDER_ID_KEY = 'daily_reminder';

// ─── Configure foreground notification behavior ───────────────────────────────
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

// ─── Permission helper ────────────────────────────────────────────────────────

/** Request permission to show local notifications. Returns true if granted. */
export async function requestNotificationPermissions(): Promise<boolean> {
  if (IS_WEB) return false;
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

// ─── Timer notifications ──────────────────────────────────────────────────────

const MODE_LABEL: Record<TimerMode, string> = {
  focus: '☀️ 集中タイム',
  shortBreak: '☕ 短い休憩',
  longBreak: '🌙 長い休憩',
};

/**
 * Schedule a one-shot notification that fires in `seconds` seconds.
 * Cancels any existing timer notification first.
 */
export async function scheduleTimerNotification(
  mode: TimerMode,
  seconds: number,
  coinsApprox: number,
  characterName: string,
): Promise<void> {
  if (IS_WEB) return;
  if (seconds <= 0) return;

  // Cancel previous timer notification
  await cancelTimerNotification();

  const isFocus = mode === 'focus';
  const title = isFocus ? '🍅 集中タイム終了！' : `${MODE_LABEL[mode]} 終了！`;
  const body = isFocus
    ? `お疲れさま！約${coinsApprox}コイン獲得しました。`
    : `次の集中タイムを始めよう。${characterName}が応援してるよ！`;

  try {
    const id = await Notifications.scheduleNotificationAsync({
      identifier: TIMER_NOTIFICATION_ID_KEY,
      content: { title, body, sound: true },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds, repeats: false },
    });
    if (__DEV__) console.log(`[Notifications] Timer scheduled (${seconds}s) id=${id}`);
  } catch (err) {
    if (__DEV__) console.warn('[Notifications] scheduleTimerNotification failed:', err);
  }
}

/** Cancel any pending timer-complete notification. */
export async function cancelTimerNotification(): Promise<void> {
  if (IS_WEB) return;
  try {
    await Notifications.cancelScheduledNotificationAsync(TIMER_NOTIFICATION_ID_KEY);
  } catch {
    // ignore if not found
  }
}

// ─── Idle reward reminder ─────────────────────────────────────────────────────

/**
 * Schedule an idle-reward reminder for 6 hours from now.
 * Replaces any existing idle reminder.
 */
export async function scheduleIdleReminder(): Promise<void> {
  if (IS_WEB) return;
  await cancelIdleReminder();
  try {
    await Notifications.scheduleNotificationAsync({
      identifier: IDLE_NOTIFICATION_ID_KEY,
      content: {
        title: '🏘️ 街に報酬が届いています！',
        body: 'FocusTownにコインが貯まっています。',
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: 6 * 60 * 60,
        repeats: false,
      },
    });
  } catch (err) {
    if (__DEV__) console.warn('[Notifications] scheduleIdleReminder failed:', err);
  }
}

/** Cancel the pending idle-reward reminder. */
export async function cancelIdleReminder(): Promise<void> {
  if (IS_WEB) return;
  try {
    await Notifications.cancelScheduledNotificationAsync(IDLE_NOTIFICATION_ID_KEY);
  } catch {
    // ignore if not found
  }
}

// ─── Daily reminder ───────────────────────────────────────────────────────────

/**
 * Schedule a daily reminder for 24 hours from now.
 * Replaces any existing daily reminder.
 */
export async function scheduleDailyReminder(characterName: string): Promise<void> {
  if (IS_WEB) return;
  await cancelDailyReminder();
  try {
    await Notifications.scheduleNotificationAsync({
      identifier: DAILY_REMINDER_ID_KEY,
      content: {
        title: `🌟 ${characterName}が待ってるよ！`,
        body: '今日もFocusTownで集中しよう。',
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: 24 * 60 * 60,
        repeats: false,
      },
    });
  } catch (err) {
    if (__DEV__) console.warn('[Notifications] scheduleDailyReminder failed:', err);
  }
}

/** Cancel the pending daily reminder. */
export async function cancelDailyReminder(): Promise<void> {
  if (IS_WEB) return;
  try {
    await Notifications.cancelScheduledNotificationAsync(DAILY_REMINDER_ID_KEY);
  } catch {
    // ignore if not found
  }
}

/** Cancel ALL pending notifications from this app. */
export async function cancelAllNotifications(): Promise<void> {
  if (IS_WEB) return;
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch (err) {
    if (__DEV__) console.warn('[Notifications] cancelAll failed:', err);
  }
}

// ─── Setup hook (call once at root level) ────────────────────────────────────

/**
 * Mount-time hook that:
 *  - Requests notification permissions on first run
 *  - Sets up a foreground notification tap listener (logs the tap in DEV)
 */
export function useNotificationSetup(notificationsEnabled: boolean) {
  const hasRequestedRef = useRef(false);

  useEffect(() => {
    if (IS_WEB) return;
    if (!notificationsEnabled || hasRequestedRef.current) return;
    hasRequestedRef.current = true;
    requestNotificationPermissions().then((granted) => {
      if (__DEV__) console.log(`[Notifications] Permission ${granted ? 'granted' : 'denied'}`);
    });
  }, [notificationsEnabled]);

  // Foreground notification tap listener
  useEffect(() => {
    if (IS_WEB) return;
    const sub = Notifications.addNotificationResponseReceivedListener((response) => {
      if (__DEV__) {
        console.log('[Notifications] Tapped:', response.notification.request.identifier);
      }
    });
    return () => sub.remove();
  }, []);
}

// ─── Timer notification integration hook ─────────────────────────────────────

interface UseTimerNotificationParams {
  status: 'idle' | 'running' | 'paused';
  mode: TimerMode;
  remainingSeconds: number;
  totalSeconds: number;
  notificationsEnabled: boolean;
  coinsApprox: number;
  characterName: string;
}

/**
 * Automatically schedules / cancels timer notifications in sync with timer state.
 * - Schedules when status transitions to 'running'
 * - Cancels when status transitions to 'paused' or 'idle'
 */
export function useTimerNotification({
  status,
  mode,
  remainingSeconds,
  notificationsEnabled,
  coinsApprox,
  characterName,
}: UseTimerNotificationParams) {
  const prevStatus = useRef<string>(status);

  const schedule = useCallback(async () => {
    if (!notificationsEnabled || remainingSeconds <= 0) return;
    await scheduleTimerNotification(mode, remainingSeconds, coinsApprox, characterName);
  }, [notificationsEnabled, mode, remainingSeconds, coinsApprox, characterName]);

  useEffect(() => {
    const was = prevStatus.current;
    prevStatus.current = status;

    if (status === 'running' && was !== 'running') {
      // Just started or resumed
      schedule();
    } else if (status !== 'running' && was === 'running') {
      // Paused, reset, or completed
      cancelTimerNotification();
    }
  }, [status, schedule]);
}
