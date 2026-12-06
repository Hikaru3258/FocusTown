import { View, Pressable, StyleSheet } from 'react-native';
import { COLORS, PIXEL_SIZES } from '../../constants/theme';
import { PixelText } from '../common/PixelText';
import { AD_COIN_REWARD, AD_MAX_PER_DAY } from '../../constants/economy';

interface RewardAdButtonProps {
  todayAdCount: number;
  isOnCooldown: boolean;
  onWatch: () => void;
}

/**
 * Reward ad button.
 * TODO: Replace onWatch stub with real AdMob rewarded ad once credentials are set up.
 * Ad unit IDs should be configured in app.json (androidAppId / iosAppId).
 */
export function RewardAdButton({
  todayAdCount,
  isOnCooldown,
  onWatch,
}: RewardAdButtonProps) {
  const remaining = AD_MAX_PER_DAY - todayAdCount;
  const disabled = remaining <= 0 || isOnCooldown;

  return (
    <Pressable
      onPress={disabled ? undefined : onWatch}
      style={[styles.container, disabled && styles.disabled]}
    >
      <PixelText size="md" color={disabled ? COLORS.text.dim : COLORS.accent.yellow}>
        🎬
      </PixelText>
      <View style={styles.textArea}>
        <PixelText
          size="xs"
          color={disabled ? COLORS.text.dim : COLORS.text.primary}
        >
          {isOnCooldown
            ? 'クールダウン中...'
            : remaining <= 0
            ? '今日の上限に達しました'
            : `広告を見て 🪙${AD_COIN_REWARD} GET`}
        </PixelText>
        <PixelText size="xs" color={COLORS.text.dim}>
          {`残り ${remaining}/${AD_MAX_PER_DAY} 回`}
        </PixelText>
      </View>
      {!disabled && (
        <View style={styles.badge}>
          <PixelText size="xs" color={COLORS.bg.primary}>{`+${AD_COIN_REWARD}`}</PixelText>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bg.secondary,
    borderWidth: 2,
    borderColor: COLORS.accent.yellow,
    padding: 14,
    gap: 12,
  },
  disabled: {
    borderColor: COLORS.text.dim,
  },
  textArea: {
    flex: 1,
    gap: 4,
  },
  badge: {
    backgroundColor: COLORS.accent.yellow,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
});
