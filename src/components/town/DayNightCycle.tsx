import { useEffect } from 'react';
import { StyleSheet, View, Text } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import { COLORS } from '../../constants/theme';
import { PixelText } from '../common/PixelText';

/** Returns a 0–1 progress for the current time of day (0 = midnight, 0.5 = noon) */
function getDayProgress(): number {
  const now = new Date();
  return (now.getHours() * 60 + now.getMinutes()) / (24 * 60);
}

function getSkyColors(progress: number): { top: string; bottom: string; label: string; emoji: string } {
  if (progress < 0.2 || progress > 0.85) {
    return { top: '#0a0a1a', bottom: '#1a1a3e', label: 'よる', emoji: '🌙' };
  }
  if (progress < 0.28) {
    return { top: '#1a1040', bottom: '#c76b28', label: 'あさやけ', emoji: '🌅' };
  }
  if (progress < 0.7) {
    return { top: '#1a3a6e', bottom: '#4a7fc1', label: 'ひる', emoji: '☀️' };
  }
  return { top: '#3a1a0a', bottom: '#c86428', label: 'ゆうやけ', emoji: '🌇' };
}

export function DayNightCycle() {
  const progress = getDayProgress();
  const { top, bottom, label, emoji } = getSkyColors(progress);

  const overlayOpacity = useSharedValue(0);
  useEffect(() => {
    overlayOpacity.value = withTiming(1, { duration: 800 });
  }, []);

  const fadeStyle = useAnimatedStyle(() => ({
    opacity: overlayOpacity.value,
  }));

  return (
    <Animated.View style={[StyleSheet.absoluteFill, fadeStyle]}>
      {/* Sky gradient simulation with stacked views */}
      <View style={[StyleSheet.absoluteFill, { backgroundColor: top }]} />
      <View
        style={[
          StyleSheet.absoluteFill,
          {
            backgroundColor: bottom,
            opacity: 0.45,
            top: '40%',
          },
        ]}
      />
      {/* Time indicator */}
      <View style={styles.badge}>
        <Text style={styles.badgeEmoji}>{emoji}</Text>
        <PixelText size="xs" color={COLORS.text.secondary}>{label}</PixelText>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  badge: {
    position: 'absolute',
    top: 8,
    right: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(0,0,0,0.45)',
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  badgeEmoji: {
    fontSize: 12,
  },
});
