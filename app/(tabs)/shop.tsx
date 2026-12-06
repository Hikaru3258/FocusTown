import { useState, useCallback } from 'react';
import { View, ScrollView, Pressable, StyleSheet } from 'react-native';
import { COLORS, PIXEL_SIZES } from '../../src/constants/theme';
import { AppStatusBar } from '../../src/components/common/StatusBar';
import { PixelText } from '../../src/components/common/PixelText';
import { ShopItemCard } from '../../src/components/shop/ShopItem';
import { RewardAdButton } from '../../src/components/shop/RewardAdButton';
import { useTownStore } from '../../src/stores/useTownStore';
import { useCharacterStore } from '../../src/stores/useCharacterStore';
import { useEconomyStore } from '../../src/stores/useEconomyStore';
import { haptics } from '../../src/utils/haptics';
import { playSound } from '../../src/utils/sounds';
import { useSettingsStore } from '../../src/stores/useSettingsStore';
import { INITIAL_BUILDINGS, BUILDING_EMOJIS } from '../../src/constants/buildings';
import { INITIAL_CHARACTERS, CHARACTER_EMOJIS } from '../../src/constants/characters';
import { AD_COIN_REWARD } from '../../src/constants/economy';
import type { BuildingCategory } from '../../src/types';

type TabKey = 'residential' | 'commercial' | 'special' | 'decoration' | 'character';

const TABS: { key: TabKey; label: string }[] = [
  { key: 'residential', label: '住宅' },
  { key: 'commercial', label: '商業' },
  { key: 'special', label: '特別' },
  { key: 'decoration', label: '装飾' },
  { key: 'character', label: 'キャラ' },
];

export default function ShopScreen() {
  const [activeTab, setActiveTab] = useState<TabKey>('residential');
  const [todayAdCount, setTodayAdCount] = useState(0);
  const [isOnCooldown, setIsOnCooldown] = useState(false);

  const { buildings, unlockBuilding, upgradeBuilding } = useTownStore();
  const { characters, unlockCharacter } = useCharacterStore();
  const { coins, spendCoins, addCoins } = useEconomyStore();
  const soundEnabled = useSettingsStore((s) => s.soundEnabled);

  // ── Merchant unlock helper ───────────────────────────────────
  // "ポポ" is unlocked on the first shop purchase of any kind.
  const tryUnlockMerchant = useCallback(() => {
    const merchant = characters.find((c) => c.id === 'merchant');
    if (merchant && !merchant.isUnlocked) {
      unlockCharacter('merchant');
    }
  }, [characters, unlockCharacter]);

  // ── Handlers ────────────────────────────────────────────────
  const handleBuyBuilding = useCallback(
    (id: string) => {
      const building = buildings.find((b) => b.id === id);
      if (!building) return;

      if (!building.isUnlocked) {
        if (spendCoins(building.unlockCost)) {
          unlockBuilding(id);
          // Unlock associated character
          if (building.effects.unlockCharacter) {
            unlockCharacter(building.effects.unlockCharacter);
          }
          tryUnlockMerchant();
          haptics.success();
          if (soundEnabled) playSound('purchase').catch(() => {});
        } else {
          haptics.error();
        }
      } else if (building.level < building.maxLevel) {
        const cost = Math.floor(
          building.upgradeCost * Math.pow(1.5, building.level - 1),
        );
        if (spendCoins(cost)) {
          upgradeBuilding(id);
          tryUnlockMerchant();
          haptics.success();
          if (soundEnabled) playSound('purchase').catch(() => {});
        } else {
          haptics.error();
        }
      }
    },
    [buildings, spendCoins, unlockBuilding, upgradeBuilding, unlockCharacter, tryUnlockMerchant, soundEnabled],
  );

  const handleBuyCharacter = useCallback(
    (id: string) => {
      const char = characters.find((c) => c.id === id);
      if (!char || char.isUnlocked || char.unlockCost === 0) return;
      if (spendCoins(char.unlockCost)) {
        unlockCharacter(id);
        tryUnlockMerchant();
        haptics.success();
        if (soundEnabled) playSound('purchase').catch(() => {});
      } else {
        haptics.error();
      }
    },
    [characters, spendCoins, unlockCharacter, tryUnlockMerchant, soundEnabled],
  );

  const handleWatchAd = useCallback(() => {
    // TODO: Replace with real AdMob rewarded ad call
    if (__DEV__) console.log('[AD] Simulating reward ad');
    addCoins(AD_COIN_REWARD);
    setTodayAdCount((n) => n + 1);
    setIsOnCooldown(true);
    setTimeout(() => setIsOnCooldown(false), 10 * 60 * 1000); // 10 min cooldown
    haptics.success();
  }, [addCoins]);

  // ── Build item lists ─────────────────────────────────────────
  const buildingItems = buildings.filter((b) => b.category === activeTab);

  const charItems = characters.map((c) => ({
    id: c.id,
    name: c.name,
    description: c.isUnlocked ? c.title : c.unlockCondition,
    price: c.unlockCost,
    emoji: CHARACTER_EMOJIS[c.id] ?? '👤',
    isPurchased: c.isUnlocked,
    canAfford: coins >= c.unlockCost,
  }));

  // ── Render ──────────────────────────────────────────────────
  return (
    <View style={styles.container}>
      <AppStatusBar />

      <View style={styles.header}>
        <PixelText size="sm" color={COLORS.accent.yellow}>SHOP</PixelText>
      </View>

      {/* Category tabs */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.tabsScroll}
        contentContainerStyle={styles.tabs}
      >
        {TABS.map((tab) => (
          <Pressable
            key={tab.key}
            onPress={() => setActiveTab(tab.key)}
            style={[styles.tab, activeTab === tab.key && styles.tabActive]}
          >
            <PixelText
              size="xs"
              color={activeTab === tab.key ? COLORS.accent.yellow : COLORS.text.dim}
            >
              {tab.label}
            </PixelText>
          </Pressable>
        ))}
      </ScrollView>

      {/* Items */}
      <ScrollView
        style={styles.list}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      >
        {activeTab === 'character'
          ? charItems.map((item) => (
              <ShopItemCard
                key={item.id}
                {...item}
                onBuy={handleBuyCharacter}
              />
            ))
          : buildingItems.map((b) => {
              const isPurchased = b.isUnlocked && b.level >= b.maxLevel;
              const isOwned = b.isUnlocked;
              const upgradeCost = isOwned
                ? Math.floor(b.upgradeCost * Math.pow(1.5, b.level - 1))
                : b.unlockCost;
              const price = isOwned ? upgradeCost : b.unlockCost;
              const label = isOwned
                ? b.level >= b.maxLevel
                  ? `${b.name} (MAX)`
                  : `${b.name} Lv${b.level}→${b.level + 1}`
                : b.name;

              return (
                <ShopItemCard
                  key={b.id}
                  id={b.id}
                  name={label}
                  description={b.description}
                  price={price}
                  emoji={BUILDING_EMOJIS[b.id] ?? '🏠'}
                  isPurchased={isPurchased}
                  canAfford={coins >= price}
                  onBuy={handleBuyBuilding}
                />
              );
            })}

        {/* Reward ad — always visible at bottom */}
        <View style={styles.adSection}>
          <RewardAdButton
            todayAdCount={todayAdCount}
            isOnCooldown={isOnCooldown}
            onWatch={handleWatchAd}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg.primary,
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: COLORS.bg.secondary,
    borderBottomWidth: 2,
    borderBottomColor: COLORS.bg.tertiary,
  },
  tabsScroll: {
    maxHeight: 44,
    backgroundColor: COLORS.bg.secondary,
  },
  tabs: {
    flexDirection: 'row',
    paddingHorizontal: 8,
    gap: 4,
    alignItems: 'center',
  },
  tab: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActive: {
    borderBottomColor: COLORS.accent.yellow,
  },
  list: {
    flex: 1,
  },
  listContent: {
    padding: 16,
    gap: 12,
  },
  adSection: {
    marginTop: 8,
  },
});
