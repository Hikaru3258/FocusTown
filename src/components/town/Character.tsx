import { useEffect } from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { COLORS } from '../../constants/theme';
import { PixelText } from '../common/PixelText';
import { CHARACTER_SPRITES, MOOD_EMOJIS } from '../../constants/characters';
import type { Character as CharacterType } from '../../types';

interface CharacterTileProps {
  character: CharacterType;
  /** Show as active/selected */
  isActive?: boolean;
}

export function CharacterTile({ character, isActive }: CharacterTileProps) {
  const translateY = useSharedValue(0);

  // Idle bounce for active character
  useEffect(() => {
    if (isActive && character.isUnlocked) {
      translateY.value = withRepeat(
        withSequence(
          withTiming(-4, { duration: 500 }),
          withTiming(0, { duration: 500 }),
        ),
        -1,
        false,
      );
    } else {
      translateY.value = withTiming(0, { duration: 200 });
    }
  }, [isActive, character.isUnlocked]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const sprite = CHARACTER_SPRITES[character.id];
  const moodEmoji = MOOD_EMOJIS[character.mood] ?? '😐';
  const isLocked = !character.isUnlocked;

  return (
    <View style={styles.wrapper}>
      <Animated.View
        style={[
          styles.sprite,
          isActive && styles.spriteActive,
          isLocked && styles.spriteLocked,
          animStyle,
        ]}
      >
        {isLocked ? (
          <Text style={[styles.emoji, styles.emojiLocked]}>❓</Text>
        ) : sprite != null ? (
          <Image source={sprite} style={styles.spriteImage} resizeMode="contain" />
        ) : (
          <Text style={styles.emoji}>👤</Text>
        )}
        {!isLocked && (
          <Text style={styles.mood}>{moodEmoji}</Text>
        )}
      </Animated.View>
      <PixelText
        size="xs"
        color={isLocked ? COLORS.text.dim : COLORS.text.secondary}
      >
        {isLocked ? '???' : character.name}
      </PixelText>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    gap: 4,
  },
  sprite: {
    width: 56,
    height: 56,
    backgroundColor: COLORS.bg.secondary,
    borderWidth: 2,
    borderColor: COLORS.bg.tertiary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  spriteActive: {
    borderColor: COLORS.accent.cyan,
    backgroundColor: COLORS.bg.tertiary,
  },
  spriteLocked: {
    borderColor: COLORS.text.dim,
    opacity: 0.5,
  },
  spriteImage: {
    width: 48,
    height: 48,
  },
  emoji: {
    fontSize: 28,
  },
  emojiLocked: {
    opacity: 0.4,
  },
  mood: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    fontSize: 10,
  },
});
