import { Pressable, View, StyleSheet, Text, Image } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
  withSpring,
} from 'react-native-reanimated';
import { COLORS, PIXEL_SIZES } from '../../constants/theme';
import { PixelText } from '../common/PixelText';
import { BUILDING_EMOJIS, BUILDING_SPRITES } from '../../constants/buildings';
import type { Building as BuildingType } from '../../types';

interface BuildingProps {
  building: BuildingType;
  onPress: (building: BuildingType) => void;
}

export function BuildingTile({ building, onPress }: BuildingProps) {
  const scale = useSharedValue(1);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePress = () => {
    scale.value = withSequence(
      withTiming(0.88, { duration: 80 }),
      withSpring(1, { damping: 12 }),
    );
    onPress(building);
  };

  const sprite = BUILDING_SPRITES[building.id];
  const emoji = BUILDING_EMOJIS[building.id] ?? '🏠';
  const isLocked = !building.isUnlocked;

  return (
    <Pressable onPress={handlePress} style={styles.wrapper}>
      <Animated.View
        style={[
          styles.tile,
          isLocked ? styles.tileLocked : styles.tileUnlocked,
          animStyle,
        ]}
      >
        {sprite != null ? (
          <Image
            source={sprite}
            style={[styles.spriteImage, isLocked && styles.spriteImageLocked]}
            resizeMode="contain"
          />
        ) : (
          <Text style={[styles.emoji, isLocked && styles.emojiLocked]}>
            {emoji}
          </Text>
        )}
        {building.level > 1 && (
          <View style={styles.levelBadge}>
            <PixelText size="xs" color={COLORS.accent.yellow}>
              {`Lv${building.level}`}
            </PixelText>
          </View>
        )}
        {isLocked && (
          <View style={styles.lockOverlay}>
            <Text style={styles.lockIcon}>🔒</Text>
            <PixelText size="xs" color={COLORS.accent.yellow}>
              {`${building.unlockCost}`}
            </PixelText>
          </View>
        )}
      </Animated.View>
      <PixelText
        size="xs"
        color={isLocked ? COLORS.text.dim : COLORS.text.secondary}
        style={styles.label}
      >
        {building.name}
      </PixelText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    gap: 4,
  },
  tile: {
    width: 64,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
  },
  tileUnlocked: {
    backgroundColor: COLORS.bg.secondary,
    borderColor: COLORS.bg.tertiary,
  },
  tileLocked: {
    backgroundColor: COLORS.bg.primary,
    borderColor: COLORS.text.dim,
  },
  spriteImage: {
    width: 56,
    height: 56,
  },
  spriteImageLocked: {
    opacity: 0.35,
  },
  emoji: {
    fontSize: 32,
  },
  emojiLocked: {
    opacity: 0.3,
  },
  levelBadge: {
    position: 'absolute',
    top: 2,
    right: 2,
    backgroundColor: COLORS.bg.primary,
    paddingHorizontal: 2,
  },
  lockOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.7)',
    alignItems: 'center',
    paddingVertical: 2,
  },
  lockIcon: {
    fontSize: 10,
  },
  label: {
    textAlign: 'center',
    maxWidth: 72,
  },
});
