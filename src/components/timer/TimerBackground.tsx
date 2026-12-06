import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
} from 'react-native-reanimated';
import { COLORS } from '../../constants/theme';
import type { TimerMode, TimerStatus } from '../../types';

interface TimerBackgroundProps {
  mode: TimerMode;
  status: TimerStatus;
}

/** Pixel-art style animated background with drifting "star" dots */
export function TimerBackground({ mode, status }: TimerBackgroundProps) {
  const bgColor =
    mode === 'focus'
      ? COLORS.bg.primary
      : mode === 'shortBreak'
      ? '#0d1f1a'
      : '#0a1520';

  // Subtle top-to-bottom gradient effect using stacked views
  const overlayOpacity = useSharedValue(0.05);
  useEffect(() => {
    if (status === 'running') {
      overlayOpacity.value = withRepeat(
        withSequence(
          withTiming(0.12, { duration: 3000 }),
          withTiming(0.04, { duration: 3000 }),
        ),
        -1,
        false,
      );
    } else {
      overlayOpacity.value = withTiming(0.05, { duration: 500 });
    }
  }, [status]);

  const overlayStyle = useAnimatedStyle(() => ({
    opacity: overlayOpacity.value,
  }));

  const accentColor =
    mode === 'focus'
      ? COLORS.accent.orange
      : mode === 'shortBreak'
      ? COLORS.accent.green
      : COLORS.accent.cyan;

  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: bgColor }]}>
      {/* Animated colour wash */}
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          overlayStyle,
          { backgroundColor: accentColor },
        ]}
      />
      {/* Static pixel grid dots */}
      {DOTS.map((d) => (
        <View
          key={d.key}
          style={[
            styles.dot,
            {
              left: `${d.x}%` as any,
              top: `${d.y}%` as any,
              opacity: d.opacity,
              backgroundColor: accentColor,
            },
          ]}
        />
      ))}
    </View>
  );
}

// Pre-computed scattered dot positions so the layout is deterministic
const DOTS = [
  { key: 0, x: 5, y: 10, opacity: 0.15 },
  { key: 1, x: 20, y: 25, opacity: 0.1 },
  { key: 2, x: 80, y: 15, opacity: 0.12 },
  { key: 3, x: 65, y: 40, opacity: 0.08 },
  { key: 4, x: 10, y: 70, opacity: 0.1 },
  { key: 5, x: 90, y: 60, opacity: 0.14 },
  { key: 6, x: 45, y: 85, opacity: 0.09 },
  { key: 7, x: 30, y: 55, opacity: 0.07 },
  { key: 8, x: 75, y: 80, opacity: 0.11 },
  { key: 9, x: 55, y: 20, opacity: 0.13 },
];

const styles = StyleSheet.create({
  dot: {
    position: 'absolute',
    width: 4,
    height: 4,
  },
});
