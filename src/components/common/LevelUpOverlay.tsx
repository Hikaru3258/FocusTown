import { useEffect } from 'react';
import { View, StyleSheet, Modal } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
  withSpring,
  Easing,
} from 'react-native-reanimated';
import { COLORS, PIXEL_SIZES } from '../../constants/theme';
import { PixelText } from './PixelText';
import { CHARACTER_EMOJIS } from '../../constants/characters';
import { useAnimationStore, type LevelUpEvent } from '../../stores/useAnimationStore';

const DISPLAY_DURATION = 2200;

interface LevelUpSceneProps {
  event: LevelUpEvent;
  onDone: (id: number) => void;
}

function LevelUpScene({ event, onDone }: LevelUpSceneProps) {
  const flashOpacity = useSharedValue(0);
  const cardScale = useSharedValue(0.5);
  const cardOpacity = useSharedValue(0);
  const emojiScale = useSharedValue(0.3);

  const emoji = CHARACTER_EMOJIS[event.characterId] ?? '⭐';

  useEffect(() => {
    // 1. White flash
    flashOpacity.value = withSequence(
      withTiming(0.85, { duration: 120 }),
      withTiming(0, { duration: 350, easing: Easing.out(Easing.cubic) }),
    );

    // 2. Card zooms in
    cardOpacity.value = withTiming(1, { duration: 200 });
    cardScale.value = withSpring(1, { damping: 12, stiffness: 150 });

    // 3. Emoji bounces in after a short delay
    const t = setTimeout(() => {
      emojiScale.value = withSpring(1, { damping: 8, stiffness: 200 });
    }, 150);

    // 4. Auto-dismiss
    const dismiss = setTimeout(() => onDone(event.id), DISPLAY_DURATION);

    return () => {
      clearTimeout(t);
      clearTimeout(dismiss);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const flashStyle = useAnimatedStyle(() => ({
    opacity: flashOpacity.value,
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#ffffff',
  }));

  const cardStyle = useAnimatedStyle(() => ({
    opacity: cardOpacity.value,
    transform: [{ scale: cardScale.value }],
  }));

  const emojiStyle = useAnimatedStyle(() => ({
    transform: [{ scale: emojiScale.value }],
  }));

  return (
    <View style={StyleSheet.absoluteFill}>
      {/* Semi-dark overlay */}
      <View style={[StyleSheet.absoluteFill, styles.overlay]} />

      {/* White flash */}
      <Animated.View style={flashStyle} />

      {/* Level up card */}
      <View style={styles.center}>
        <Animated.View style={[styles.card, cardStyle]}>
          <Animated.Text style={[styles.emoji, emojiStyle]}>{emoji}</Animated.Text>

          <View style={styles.textBlock}>
            <PixelText size="xl" color={COLORS.accent.yellow}>LEVEL UP!</PixelText>
            <PixelText size="md" color={COLORS.text.primary}>{event.characterName}</PixelText>
            <PixelText size="sm" color={COLORS.accent.cyan}>{`Lv. ${event.newLevel}`}</PixelText>
          </View>
        </Animated.View>
      </View>
    </View>
  );
}

/** Renders the first queued level-up animation as a full-screen modal overlay */
export function LevelUpOverlay() {
  const levelUpQueue = useAnimationStore((s) => s.levelUpQueue);
  const dismissLevelUp = useAnimationStore((s) => s.dismissLevelUp);

  const event = levelUpQueue[0] ?? null;

  return (
    <Modal
      transparent
      visible={event !== null}
      animationType="none"
      statusBarTranslucent
      onRequestClose={() => event && dismissLevelUp(event.id)}
    >
      {event && (
        <LevelUpScene key={event.id} event={event} onDone={dismissLevelUp} />
      )}
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  card: {
    width: '100%',
    backgroundColor: COLORS.bg.secondary,
    borderWidth: 4,
    borderColor: COLORS.accent.yellow,
    alignItems: 'center',
    paddingVertical: 32,
    paddingHorizontal: 24,
    gap: 16,
    maxWidth: 320,
  },
  emoji: {
    fontSize: 72,
    lineHeight: 80,
  },
  textBlock: {
    alignItems: 'center',
    gap: 8,
  },
});
