import { View, Text, StyleSheet, Pressable } from 'react-native';
import { COLORS, PIXEL_SIZES } from '../../constants/theme';
import { PixelText } from '../common/PixelText';
import { PixelButton } from '../common/PixelButton';

interface ShopItemProps {
  id: string;
  name: string;
  description: string;
  price: number;
  emoji: string;
  isPurchased: boolean;
  canAfford: boolean;
  onBuy: (id: string) => void;
}

export function ShopItemCard({
  id,
  name,
  description,
  price,
  emoji,
  isPurchased,
  canAfford,
  onBuy,
}: ShopItemProps) {
  return (
    <View style={[styles.card, isPurchased && styles.cardPurchased]}>
      <Text style={styles.emoji}>{emoji}</Text>

      <View style={styles.info}>
        <PixelText size="xs" color={COLORS.text.primary}>{name}</PixelText>
        <PixelText size="xs" color={COLORS.text.secondary}>{description}</PixelText>
      </View>

      <View style={styles.action}>
        {isPurchased ? (
          <View style={styles.ownedBadge}>
            <PixelText size="xs" color={COLORS.accent.green}>所持済み</PixelText>
          </View>
        ) : (
          <>
            <PixelText size="xs" color={COLORS.accent.yellow}>{`🪙${price}`}</PixelText>
            <PixelButton
              label="購入"
              onPress={() => onBuy(id)}
              color={canAfford ? COLORS.accent.orange : COLORS.text.dim}
              shadowColor={canAfford ? undefined : COLORS.bg.primary}
              disabled={!canAfford}
              style={styles.buyButton}
            />
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bg.secondary,
    borderWidth: 2,
    borderColor: COLORS.bg.tertiary,
    padding: 12,
    gap: 12,
  },
  cardPurchased: {
    borderColor: COLORS.accent.green + '55',
    opacity: 0.7,
  },
  emoji: {
    fontSize: 36,
    width: 44,
    textAlign: 'center',
  },
  info: {
    flex: 1,
    gap: 4,
  },
  action: {
    alignItems: 'flex-end',
    gap: 6,
  },
  ownedBadge: {
    backgroundColor: COLORS.bg.tertiary,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: COLORS.accent.green,
  },
  buyButton: {
    minWidth: 56,
  },
});
