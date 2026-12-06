import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { COLORS, PIXEL_SIZES } from '../../constants/theme';

type Size = 'sm' | 'md' | 'lg';

interface CoinDisplayProps {
  coins: number;
  size?: Size;
  style?: ViewStyle;
}

const FONT_SIZE: Record<Size, number> = {
  sm: PIXEL_SIZES.xs,
  md: PIXEL_SIZES.sm,
  lg: PIXEL_SIZES.md,
};

const ICON_SIZE: Record<Size, number> = {
  sm: 12,
  md: 16,
  lg: 20,
};

/**
 * Displays the coin balance with a count-up animation when coins change.
 * We drive a JS-side counter by listening to an Animated shared value via
 * a useEffect + requestAnimationFrame loop, then update React state for display.
 */
export function CoinDisplay({ coins, size = 'md', style }: CoinDisplayProps) {
  const [displayed, setDisplayed] = useState(coins);

  useEffect(() => {
    const start = displayed;
    const end = coins;
    const duration = 600;
    const startTime = Date.now();

    if (start === end) return;

    let raf: ReturnType<typeof requestAnimationFrame>;

    const tick = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.round(start + (end - start) * eased);
      setDisplayed(value);
      if (progress < 1) {
        raf = requestAnimationFrame(tick);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [coins]);

  return (
    <View style={[styles.container, style]}>
      <Text style={[styles.icon, { fontSize: ICON_SIZE[size] }]}>🪙</Text>
      <Text style={[styles.text, { fontSize: FONT_SIZE[size] }]}>{displayed}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  icon: {
    lineHeight: 20,
  },
  text: {
    color: COLORS.accent.yellow,
    fontFamily: 'PressStart2P_400Regular',
    includeFontPadding: false,
  },
});
