import { View, StyleSheet, ScrollView, Dimensions } from 'react-native';
import type { DimensionValue } from 'react-native';
import { COLORS } from '../../constants/theme';
import { BuildingTile } from './Building';
import { CharacterTile } from './Character';
import { DayNightCycle } from './DayNightCycle';
import type { Building, Character } from '../../types';

interface TownMapProps {
  buildings: Building[];
  characters: Character[];
  activeCharacterId: string;
  onBuildingPress: (building: Building) => void;
}

const MAP_SIZE = Math.min(Dimensions.get('window').width - 32, 380);

export function TownMap({
  buildings,
  characters,
  activeCharacterId,
  onBuildingPress,
}: TownMapProps) {
  const unlockedCharacters = characters.filter((c) => c.isUnlocked);

  return (
    <View style={styles.container}>
      {/* Map canvas */}
      <View style={[styles.map, { width: MAP_SIZE, height: MAP_SIZE }]}>
        <DayNightCycle />

        {/* Grass grid pattern */}
        <View style={styles.grassOverlay} />

        {/* Buildings at their grid positions */}
        {buildings.map((b) => (
          <View
            key={b.id}
            style={[
              styles.buildingPosition,
              {
                left: `${b.position.x}%` as DimensionValue,
                top: `${b.position.y}%` as DimensionValue,
              },
            ]}
          >
            <BuildingTile building={b} onPress={onBuildingPress} />
          </View>
        ))}

        {/* Active character wanders around the park */}
        {unlockedCharacters.slice(0, 1).map((c) => (
          <View key={c.id} style={styles.characterPosition}>
            <CharacterTile
              character={c}
              isActive={c.id === activeCharacterId}
            />
          </View>
        ))}
      </View>

      {/* Character row below map */}
      {characters.length > 1 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.characterRow}
        >
          {characters.map((c) => (
            <CharacterTile
              key={c.id}
              character={c}
              isActive={c.id === activeCharacterId}
            />
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 16,
  },
  map: {
    backgroundColor: COLORS.game.grass,
    borderWidth: 4,
    borderColor: COLORS.bg.secondary,
    overflow: 'hidden',
  },
  grassOverlay: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.08,
    // subtle dot-grid feel without an actual image
    backgroundColor: COLORS.game.grass,
  },
  buildingPosition: {
    position: 'absolute',
    transform: [{ translateX: -36 }, { translateY: -36 }],
  },
  characterPosition: {
    position: 'absolute',
    left: '38%',
    top: '38%',
    transform: [{ translateX: -28 }, { translateY: -28 }],
  },
  characterRow: {
    gap: 16,
    paddingHorizontal: 8,
  },
});
