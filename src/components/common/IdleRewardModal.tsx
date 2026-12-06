import { useEffect } from 'react';
import { View, StyleSheet, Modal } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
} from 'react-native-reanimated';
import { COLORS, PIXEL_SIZES } from '../../constants/theme';
import { PixelText } from './PixelText';
import { PixelButton } from './PixelButton';
import type { IdleRewardPreview } from '../../hooks/useIdleRewards';

interface IdleRewardModalProps {
  reward: IdleRewardPreview | null;
  onClaim: () => void;
  onClaimDouble: () => void;
}

function formatHours(hours: number): string {
  if (hours < 1) {
    const mins = Math.round(hours * 60);
    return `${mins}分`;
  }
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  return m > 0 ? `${h}時間${m}分` : `${h}時間`;
}

export function IdleRewardModal({ reward, onClaim, onClaimDouble }: IdleRewardModalProps) {
  const visible = reward !== null;
  const scale = useSharedValue(0.8);
  const opacity = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      opacity.value = withTiming(1, { duration: 200 });
      scale.value = withSpring(1, { damping: 14, stiffness: 180 });
    } else {
      opacity.value = withTiming(0, { duration: 150 });
      scale.value = withTiming(0.8, { duration: 150 });
    }
  }, [visible, opacity, scale]);

  const overlayStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));
  const cardStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  if (!visible || !reward) return null;

  const totalCoins = reward.totalCoins;
  const baseCoins = totalCoins - reward.buildingBonus;

  return (
    <Modal
      transparent
      visible={visible}
      animationType="none"
      onRequestClose={onClaim}
      statusBarTranslucent
    >
      <Animated.View style={[StyleSheet.absoluteFill, styles.overlay, overlayStyle]} />

      <View style={styles.centeredContainer}>
        <Animated.View style={[styles.card, cardStyle]}>
          {/* Header */}
          <View style={styles.header}>
            <PixelText size="md" color={COLORS.accent.yellow}>おかえりなさい！</PixelText>
          </View>

          <View style={styles.divider} />

          {/* Reward info */}
          <View style={styles.body}>
            <View style={styles.row}>
              <PixelText size="sm" color={COLORS.text.secondary}>⏰</PixelText>
              <PixelText size="sm" color={COLORS.text.primary}>
                {formatHours(reward.hours)}の放置報酬
              </PixelText>
            </View>

            <View style={styles.coinsRow}>
              <PixelText size="lg" color={COLORS.accent.orange}>
                {`🪙 +${totalCoins}`}
              </PixelText>
            </View>

            {reward.buildingBonus > 0 && (
              <View style={styles.bonusRow}>
                <PixelText size="xs" color={COLORS.text.dim}>
                  {`内訳: 基本 +${baseCoins}  建物ボーナス +${reward.buildingBonus}`}
                </PixelText>
              </View>
            )}
          </View>

          <View style={styles.divider} />

          {/* Action buttons */}
          <View style={styles.actions}>
            <PixelButton
              label="受け取る"
              onPress={onClaim}
              color={COLORS.accent.green}
              style={styles.btn}
            />
            <PixelButton
              label={`🎬 広告で2倍！ +${totalCoins * 2}🪙`}
              onPress={onClaimDouble}
              color={COLORS.accent.purple}
              style={styles.btn}
            />
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    backgroundColor: 'rgba(0,0,0,0.75)',
  },
  centeredContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  card: {
    width: '100%',
    backgroundColor: COLORS.bg.secondary,
    borderWidth: 4,
    borderColor: COLORS.accent.yellow,
    maxWidth: 360,
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    alignItems: 'center',
  },
  divider: {
    height: 2,
    backgroundColor: COLORS.bg.tertiary,
    marginHorizontal: 0,
  },
  body: {
    paddingHorizontal: 20,
    paddingVertical: 20,
    gap: 12,
    alignItems: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  coinsRow: {
    marginVertical: 4,
  },
  bonusRow: {
    alignItems: 'center',
  },
  actions: {
    padding: 16,
    gap: 10,
  },
  btn: {
    width: '100%',
  },
});
