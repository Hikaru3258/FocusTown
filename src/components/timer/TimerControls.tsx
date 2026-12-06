import { View, StyleSheet } from 'react-native';
import { COLORS } from '../../constants/theme';
import { PixelButton } from '../common/PixelButton';
import type { TimerStatus } from '../../types';

interface TimerControlsProps {
  status: TimerStatus;
  onStart: () => void;
  onPause: () => void;
  onReset: () => void;
  onSkip: () => void;
}

export function TimerControls({
  status,
  onStart,
  onPause,
  onReset,
  onSkip,
}: TimerControlsProps) {
  return (
    <View style={styles.container}>
      {/* Reset */}
      <PixelButton
        label="↺"
        onPress={onReset}
        color={COLORS.bg.tertiary}
        shadowColor={COLORS.bg.primary}
        textColor={COLORS.text.secondary}
        style={styles.sideButton}
      />

      {/* Main play/pause */}
      {status === 'running' ? (
        <PixelButton
          label="⏸ PAUSE"
          onPress={onPause}
          color={COLORS.accent.orange}
          style={styles.mainButton}
        />
      ) : (
        <PixelButton
          label={status === 'paused' ? '▶ RESUME' : '▶ START'}
          onPress={onStart}
          color={COLORS.accent.orange}
          style={styles.mainButton}
        />
      )}

      {/* Skip */}
      <PixelButton
        label="⏭"
        onPress={onSkip}
        color={COLORS.bg.tertiary}
        shadowColor={COLORS.bg.primary}
        textColor={COLORS.text.secondary}
        style={styles.sideButton}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 12,
  },
  mainButton: {
    flex: 1,
    alignSelf: 'stretch',
  },
  sideButton: {
    minWidth: 56,
    alignItems: 'center',
  },
});
