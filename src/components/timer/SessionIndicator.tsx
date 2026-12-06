import { View, StyleSheet } from 'react-native';
import { COLORS } from '../../constants/theme';
import { PixelText } from '../common/PixelText';

interface SessionIndicatorProps {
  /** Number of focus sessions completed in this cycle */
  sessionsInCycle: number;
  /** Sessions needed before a long break */
  sessionsUntilLongBreak: number;
}

export function SessionIndicator({
  sessionsInCycle,
  sessionsUntilLongBreak,
}: SessionIndicatorProps) {
  return (
    <View style={styles.container}>
      {Array.from({ length: sessionsUntilLongBreak }).map((_, i) => (
        <View
          key={i}
          style={[
            styles.dot,
            i < sessionsInCycle ? styles.dotFilled : styles.dotEmpty,
          ]}
        />
      ))}
      <PixelText size="xs" color={COLORS.text.dim}>
        {`${sessionsInCycle}/${sessionsUntilLongBreak}`}
      </PixelText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dot: {
    width: 10,
    height: 10,
  },
  dotFilled: {
    backgroundColor: COLORS.accent.orange,
  },
  dotEmpty: {
    backgroundColor: COLORS.bg.tertiary,
    borderWidth: 2,
    borderColor: COLORS.text.dim,
  },
});
