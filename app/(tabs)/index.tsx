import { View, Text, StyleSheet } from 'react-native';
import { COLORS, PIXEL_SIZES } from '../../src/constants/theme';
import { AppStatusBar } from '../../src/components/common/StatusBar';
import { TimerBackground } from '../../src/components/timer/TimerBackground';
import { TimerDisplay } from '../../src/components/timer/TimerDisplay';
import { TimerControls } from '../../src/components/timer/TimerControls';
import { SessionIndicator } from '../../src/components/timer/SessionIndicator';
import { useTimer } from '../../src/hooks/useTimer';
import { useTimerStore } from '../../src/stores/useTimerStore';
import { useSettingsStore } from '../../src/stores/useSettingsStore';
import { useCharacterStore } from '../../src/stores/useCharacterStore';
import { useEconomyStore } from '../../src/stores/useEconomyStore';
import { useTimerNotification } from '../../src/hooks/useNotifications';
import { CHARACTER_EMOJIS } from '../../src/constants/characters';
import { COINS_PER_FOCUS_SESSION } from '../../src/constants/economy';

export default function TimerScreen() {
  const { mode, status, remainingSeconds, completedSessions, onStart, onPause, onReset, onSkip } =
    useTimer();

  const { totalSeconds, sessionsInCycle } = useTimerStore();
  const { sessionsUntilLongBreak, notificationsEnabled } = useSettingsStore();
  const { characters, activeCharacterId } = useCharacterStore();
  const { todayEarned } = useEconomyStore();

  const activeChar = characters.find((c) => c.id === activeCharacterId) ?? characters[0];
  const charEmoji = CHARACTER_EMOJIS[activeChar?.id ?? ''] ?? '🧑';

  // Estimate coins for the notification body (rough approximation)
  const coinsApprox = mode === 'focus'
    ? Math.round(COINS_PER_FOCUS_SESSION * (totalSeconds / (25 * 60)))
    : 0;

  useTimerNotification({
    status,
    mode,
    remainingSeconds,
    totalSeconds,
    notificationsEnabled,
    coinsApprox,
    characterName: activeChar?.name ?? 'キャラ',
  });

  // Determine character state emoji
  const charStateEmoji =
    status === 'running' && mode === 'focus'
      ? '💻'
      : mode !== 'focus'
      ? '🧘'
      : status === 'paused'
      ? '⏸️'
      : '😴';

  return (
    <View style={styles.container}>
      <TimerBackground mode={mode} status={status} />

      <AppStatusBar />

      <View style={styles.content}>
        <SessionIndicator
          sessionsInCycle={sessionsInCycle}
          sessionsUntilLongBreak={sessionsUntilLongBreak}
        />

        {/* Character display */}
        <View style={styles.charArea}>
          <Text style={styles.charEmoji}>{charEmoji}</Text>
          <Text style={styles.charState}>{charStateEmoji}</Text>
          {activeChar && (
            <Text style={styles.charName}>{activeChar.name}</Text>
          )}
        </View>

        <TimerDisplay
          remainingSeconds={remainingSeconds}
          totalSeconds={totalSeconds}
          mode={mode}
          status={status}
        />

        <TimerControls
          status={status}
          onStart={onStart}
          onPause={onPause}
          onReset={onReset}
          onSkip={onSkip}
        />

        {/* Today's summary */}
        <View style={styles.summary}>
          <Text style={styles.summaryText}>
            {`今日: 🍅×${completedSessions}  🪙+${todayEarned}`}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg.primary,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
    paddingHorizontal: 24,
  },
  charArea: {
    alignItems: 'center',
    gap: 4,
  },
  charEmoji: {
    fontSize: 48,
  },
  charState: {
    fontSize: 20,
    position: 'absolute',
    bottom: 0,
    right: -12,
  },
  charName: {
    color: COLORS.text.secondary,
    fontSize: PIXEL_SIZES.xs,
    fontFamily: 'NotoSansJP_400Regular',
  },
  summary: {
    backgroundColor: COLORS.bg.secondary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderWidth: 2,
    borderColor: COLORS.bg.tertiary,
  },
  summaryText: {
    color: COLORS.text.secondary,
    fontSize: PIXEL_SIZES.xs,
    fontFamily: 'NotoSansJP_400Regular',
  },
});
