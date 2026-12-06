import { useState } from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { COLORS } from '../../src/constants/theme';
import { AppStatusBar } from '../../src/components/common/StatusBar';
import { TownMap } from '../../src/components/town/TownMap';
import { PixelModal } from '../../src/components/common/PixelModal';
import { PixelText } from '../../src/components/common/PixelText';
import { useTownStore } from '../../src/stores/useTownStore';
import { useCharacterStore } from '../../src/stores/useCharacterStore';
import { useEconomyStore } from '../../src/stores/useEconomyStore';
import { haptics } from '../../src/utils/haptics';
import { playSound } from '../../src/utils/sounds';
import { useSettingsStore } from '../../src/stores/useSettingsStore';
import { BUILDING_EMOJIS } from '../../src/constants/buildings';
import type { Building } from '../../src/types';

export default function TownScreen() {
  const { buildings, unlockBuilding, upgradeBuilding } = useTownStore();
  const { characters, activeCharacterId } = useCharacterStore();
  const { coins, spendCoins } = useEconomyStore();
  const soundEnabled = useSettingsStore((s) => s.soundEnabled);

  const [selectedBuilding, setSelectedBuilding] = useState<Building | null>(null);

  const handleBuildingPress = (building: Building) => {
    haptics.light();
    setSelectedBuilding(building);
  };

  const handleUnlock = () => {
    if (!selectedBuilding) return;
    if (spendCoins(selectedBuilding.unlockCost)) {
      unlockBuilding(selectedBuilding.id);
      haptics.success();
      if (soundEnabled) playSound('build').catch(() => {});
    } else {
      haptics.error();
    }
    setSelectedBuilding(null);
  };

  const handleUpgrade = () => {
    if (!selectedBuilding) return;
    const cost = Math.floor(
      selectedBuilding.upgradeCost * Math.pow(1.5, selectedBuilding.level - 1),
    );
    if (spendCoins(cost)) {
      upgradeBuilding(selectedBuilding.id);
      haptics.success();
      if (soundEnabled) playSound('build').catch(() => {});
    } else {
      haptics.error();
    }
    setSelectedBuilding(null);
  };

  // Build modal content
  const buildingEmoji = selectedBuilding ? (BUILDING_EMOJIS[selectedBuilding.id] ?? '🏠') : '';
  const upgradeCost = selectedBuilding
    ? Math.floor(selectedBuilding.upgradeCost * Math.pow(1.5, selectedBuilding.level - 1))
    : 0;
  const canAffordUnlock = selectedBuilding ? coins >= selectedBuilding.unlockCost : false;
  const canAffordUpgrade = selectedBuilding ? coins >= upgradeCost : false;
  const isMaxLevel = selectedBuilding ? selectedBuilding.level >= selectedBuilding.maxLevel : false;

  const modalActions = selectedBuilding
    ? selectedBuilding.isUnlocked
      ? isMaxLevel
        ? []
        : [
            {
              label: `アップグレード 🪙${upgradeCost}`,
              onPress: handleUpgrade,
              color: canAffordUpgrade ? COLORS.accent.cyan : COLORS.text.dim,
            },
          ]
      : [
          {
            label: `アンロック 🪙${selectedBuilding.unlockCost}`,
            onPress: handleUnlock,
            color: canAffordUnlock ? COLORS.accent.green : COLORS.text.dim,
          },
        ]
    : [];

  const modalBody = selectedBuilding
    ? [
        selectedBuilding.description,
        selectedBuilding.isUnlocked
          ? `Lv${selectedBuilding.level} / ${selectedBuilding.maxLevel}  |  ${selectedBuilding.idleCoinsPerHour * selectedBuilding.level}/h`
          : `アンロックコスト: 🪙${selectedBuilding.unlockCost}`,
        isMaxLevel ? 'MAX レベル達成！' : '',
      ]
        .filter(Boolean)
        .join('\n')
    : '';

  return (
    <View style={styles.container}>
      <AppStatusBar />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <PixelText size="sm" color={COLORS.text.secondary}>
          まちをそだてよう
        </PixelText>

        <TownMap
          buildings={buildings}
          characters={characters}
          activeCharacterId={activeCharacterId}
          onBuildingPress={handleBuildingPress}
        />
      </ScrollView>

      {/* Building detail modal */}
      <PixelModal
        visible={selectedBuilding !== null}
        title={selectedBuilding ? `${buildingEmoji} ${selectedBuilding.name}` : ''}
        body={modalBody}
        actions={modalActions}
        onClose={() => setSelectedBuilding(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg.primary,
  },
  content: {
    alignItems: 'center',
    paddingVertical: 24,
    gap: 16,
  },
});
