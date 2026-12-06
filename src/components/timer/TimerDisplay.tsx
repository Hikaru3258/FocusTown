import { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withRepeat,
  withSequence,
} from 'react-native-reanimated';
import { COLORS } from '../../constants/theme';
import { PixelText } from '../common/PixelText';
import { formatTime } from '../../utils/timeFormat';
import type { TimerMode, TimerStatus } from '../../types';

interface TimerDisplayProps {
  remainingSeconds: number;
  totalSeconds: number;
  mode: TimerMode;
  status: TimerStatus;
}

const MODE_COLOR: Record<TimerMode, string> = {
  focus: COLORS.accent.cyan,
  shortBreak: COLORS.accent.green,
  longBreak: COLORS.accent.cyan,
};

const MODE_LABEL: Record<TimerMode, string> = {
  focus: '☀️ FOCUS TIME',
  shortBreak: '☕ SHORT BREAK',
  longBreak: '🌙 LONG BREAK',
};

const WARN_5MIN = 5 * 60;
const WARN_1MIN = 60;

export function TimerDisplay({
  remainingSeconds,
  totalSeconds,
  mode,
  status,
}: TimerDisplayProps) {
  const baseColor = MODE_COLOR[mode];
  const progress = totalSeconds > 0 ? 1 - remainingSeconds / totalSeconds : 0;

  const isWarning = status === 'running' && remainingSeconds <= WARN_5MIN;
  const isUrgent = status === 'running' && remainingSeconds <= WARN_1MIN;
  const displayColor = isUrgent
    ? COLORS.accent.red
    : isWarning
    ? COLORS.accent.yellow
    : baseColor;

  // Pulse animation while running
  const scale = useSharedValue(1);
  // Blink opacity for warning
  const opacity = useSharedValue(1);

  useEffect(() => {
    if (status === 'running') {
      scale.value = withRepeat(
        withSequence(
          withTiming(1.015, { duration: 900 }),
          withTiming(1, { duration: 900 }),
        ),
        -1,
        false,
      );
    } else {
      scale.value = withTiming(1, { duration: 200 });
    }
  }, [status]);

  useEffect(() => {
    if (isUrgent) {
      // Fast blink at < 1 min
      opacity.value = withRepeat(
        withSequence(
          withTiming(0.3, { duration: 300 }),
          withTiming(1, { duration: 300 }),
        ),
        -1,
        false,
      );
    } else if (isWarning) {
      // Slow blink at < 5 min
      opacity.value = withRepeat(
        withSequence(
          withTiming(0.5, { duration: 700 }),
          withTiming(1, { duration: 700 }),
        ),
        -1,
        false,
      );
    } else {
      opacity.value = withTiming(1, { duration: 300 });
    }
  }, [isWarning, isUrgent]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const blinkStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  const RING_SIZE = 224;
  const BORDER = 6;

  return (
    <View style={styles.container}>
      <PixelText size="sm" color={displayColor}>{MODE_LABEL[mode]}</PixelText>

      <Animated.View style={animStyle}>
        <View
          style={[
            styles.ring,
            { width: RING_SIZE, height: RING_SIZE, borderWidth: BORDER, borderColor: displayColor },
          ]}
        >
          {/* Progress fill */}
          <View
            style={[
              styles.progressFill,
              { backgroundColor: displayColor + '22', height: RING_SIZE * progress },
            ]}
          />
          <Animated.View style={[styles.timeWrapper, blinkStyle]}>
            <PixelText size="xxl" color={COLORS.text.primary}>
              {formatTime(remainingSeconds)}
            </PixelText>
          </Animated.View>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 16,
  },
  ring: {
    backgroundColor: COLORS.bg.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  progressFill: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  timeWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
