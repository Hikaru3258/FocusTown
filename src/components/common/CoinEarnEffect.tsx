import { useEffect, useRef } from 'react';
import { StyleSheet, Text, View, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
  runOnJS,
  Easing,
} from 'react-native-reanimated';
import { COLORS, PIXEL_SIZES } from '../../constants/theme';
import { useAnimationStore, type CoinEarnEvent } from '../../stores/useAnimationStore';

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');
const ANIM_DURATION = 1200;

interface SingleCoinEffectProps {
  event: CoinEarnEvent;
  onDone: (id: number) => void;
}

/** Single floating "+N🪙" particle */
function SingleCoinEffect({ event, onDone }: SingleCoinEffectProps) {
  const translateY = useSharedValue(0);
  const opacity = useSharedValue(0);
  const scale = useSharedValue(0.6);
  const hasFiredRef = useRef(false);

  useEffect(() => {
    opacity.value = withSequence(
      withTiming(1, { duration: 150 }),
      withTiming(1, { duration: ANIM_DURATION - 350 }),
      withTiming(0, { duration: 200 }),
    );
    translateY.value = withTiming(-SCREEN_H * 0.22, {
      duration: ANIM_DURATION,
      easing: Easing.out(Easing.quad),
    });
    scale.value = withSequence(
      withTiming(1.3, { duration: 200, easing: Easing.out(Easing.back(2)) }),
      withTiming(1, { duration: 200 }),
    );

    const timer = setTimeout(() => {
      if (!hasFiredRef.current) {
        hasFiredRef.current = true;
        onDone(event.id);
      }
    }, ANIM_DURATION + 50);

    return () => clearTimeout(timer);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }, { scale: scale.value }],
    opacity: opacity.value,
  }));

  return (
    <Animated.View style={[styles.particle, animStyle]}>
      <Text style={styles.text}>{`+${event.amount}🪙`}</Text>
    </Animated.View>
  );
}

/** Renders all pending coin-earn animations as an overlay */
export function CoinEarnEffect() {
  const coinEarnQueue = useAnimationStore((s) => s.coinEarnQueue);
  const dismissCoinEarn = useAnimationStore((s) => s.dismissCoinEarn);

  if (coinEarnQueue.length === 0) return null;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {coinEarnQueue.map((event) => (
        <SingleCoinEffect
          key={event.id}
          event={event}
          onDone={dismissCoinEarn}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  particle: {
    position: 'absolute',
    // Center horizontally, start from vertical center
    left: SCREEN_W / 2 - 60,
    top: SCREEN_H / 2 - 20,
    width: 120,
    alignItems: 'center',
  },
  text: {
    color: COLORS.accent.yellow,
    fontSize: PIXEL_SIZES.md,
    fontFamily: 'PressStart2P_400Regular',
    textShadowColor: 'rgba(0,0,0,0.8)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
});
