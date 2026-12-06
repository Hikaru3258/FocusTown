import { View, Pressable, StyleSheet, Platform, StatusBar as RNStatusBar } from 'react-native';
import { useRouter } from 'expo-router';
import { COLORS } from '../../constants/theme';
import { CoinDisplay } from './CoinDisplay';
import { PixelText } from './PixelText';
import { useEconomyStore } from '../../stores/useEconomyStore';

/** Height of the system status bar on Android, or 44px on iOS (typical notch height). */
const STATUS_BAR_HEIGHT =
  Platform.OS === 'android' ? (RNStatusBar.currentHeight ?? 24) : 44;

export function AppStatusBar() {
  const router = useRouter();
  const coins = useEconomyStore((s) => s.coins);

  return (
    <View style={[styles.container, { paddingTop: STATUS_BAR_HEIGHT }]}>
      <View style={styles.inner}>
        <CoinDisplay coins={coins} size="sm" />
        <Pressable
          onPress={() => router.push('/settings')}
          style={styles.settingsButton}
          hitSlop={8}
        >
          <PixelText size="sm">⚙️</PixelText>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.bg.secondary,
    borderBottomWidth: 2,
    borderBottomColor: COLORS.bg.tertiary,
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  settingsButton: {
    padding: 4,
  },
});
