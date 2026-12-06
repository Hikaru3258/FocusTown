import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import type { DimensionValue } from 'react-native';
import { COLORS, PIXEL_SIZES } from '../../src/constants/theme';
import { AppStatusBar } from '../../src/components/common/StatusBar';
import { PixelText } from '../../src/components/common/PixelText';
import { useCharacterStore } from '../../src/stores/useCharacterStore';
import { CHARACTER_EMOJIS, MOOD_EMOJIS } from '../../src/constants/characters';
import type { Character } from '../../src/types';

function ExpBar({ exp, expToNext }: { exp: number; expToNext: number }) {
  const pct = expToNext > 0 ? Math.min(exp / expToNext, 1) : 0;
  return (
    <View style={styles.expBarBg}>
      <View style={[styles.expBarFill, { width: `${pct * 100}%` as DimensionValue }]} />
    </View>
  );
}

function CharacterCard({
  character,
  isActive,
  onSelect,
}: {
  character: Character;
  isActive: boolean;
  onSelect: () => void;
}) {
  const emoji = CHARACTER_EMOJIS[character.id] ?? '👤';
  const moodEmoji = MOOD_EMOJIS[character.mood] ?? '😐';
  const locked = !character.isUnlocked;

  return (
    <Pressable
      onPress={locked ? undefined : onSelect}
      style={[
        styles.card,
        isActive && styles.cardActive,
        locked && styles.cardLocked,
      ]}
    >
      <View style={styles.cardHeader}>
        <Text style={[styles.cardEmoji, locked && styles.emojiLocked]}>
          {locked ? '❓' : emoji}
        </Text>
        {!locked && <Text style={styles.moodEmoji}>{moodEmoji}</Text>}
        {isActive && (
          <View style={styles.activeBadge}>
            <PixelText size="xs" color={COLORS.accent.cyan}>選択中</PixelText>
          </View>
        )}
      </View>

      <View style={styles.cardInfo}>
        <PixelText size="xs" color={locked ? COLORS.text.dim : COLORS.text.primary}>
          {locked ? '???' : character.name}
        </PixelText>
        {!locked && (
          <PixelText size="xs" color={COLORS.text.secondary}>
            {character.title}
          </PixelText>
        )}

        {!locked && (
          <>
            <PixelText size="xs" color={COLORS.accent.yellow}>
              {`Lv.${character.level}`}
            </PixelText>
            <ExpBar exp={character.exp} expToNext={character.expToNext} />
            <PixelText size="xs" color={COLORS.text.dim}>
              {`${character.exp} / ${character.expToNext} EXP`}
            </PixelText>
          </>
        )}

        {locked && (
          <PixelText size="xs" color={COLORS.text.dim}>
            {character.unlockCondition}
          </PixelText>
        )}
      </View>
    </Pressable>
  );
}

export default function CharacterScreen() {
  const { characters, activeCharacterId, setActiveCharacter } = useCharacterStore();

  return (
    <View style={styles.container}>
      <AppStatusBar />

      <View style={styles.header}>
        <PixelText size="sm" color={COLORS.accent.purple}>CHARACTERS</PixelText>
      </View>

      <ScrollView
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      >
        {characters.map((c) => (
          <CharacterCard
            key={c.id}
            character={c}
            isActive={c.id === activeCharacterId}
            onSelect={() => setActiveCharacter(c.id)}
          />
        ))}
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
    borderBottomWidth: 2,
    borderBottomColor: COLORS.bg.tertiary,
  },
  list: {
    padding: 16,
    gap: 12,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: COLORS.bg.secondary,
    borderWidth: 2,
    borderColor: COLORS.bg.tertiary,
    padding: 12,
    gap: 12,
  },
  cardActive: {
    borderColor: COLORS.accent.cyan,
  },
  cardLocked: {
    opacity: 0.6,
  },
  cardHeader: {
    alignItems: 'center',
    width: 56,
    gap: 4,
  },
  cardEmoji: {
    fontSize: 36,
  },
  emojiLocked: {
    opacity: 0.4,
  },
  moodEmoji: {
    fontSize: 14,
  },
  activeBadge: {
    backgroundColor: COLORS.bg.tertiary,
    paddingHorizontal: 4,
    paddingVertical: 2,
  },
  cardInfo: {
    flex: 1,
    gap: 4,
    justifyContent: 'center',
  },
  expBarBg: {
    height: 6,
    backgroundColor: COLORS.bg.tertiary,
    borderWidth: 1,
    borderColor: COLORS.text.dim,
    overflow: 'hidden',
  },
  expBarFill: {
    height: '100%',
    backgroundColor: COLORS.accent.purple,
  },
});
