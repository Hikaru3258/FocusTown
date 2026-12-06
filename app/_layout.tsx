import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState, useCallback } from 'react';
import {
  useFonts,
  PressStart2P_400Regular,
} from '@expo-google-fonts/press-start-2p';
import {
  NotoSansJP_400Regular,
} from '@expo-google-fonts/noto-sans-jp';
import { Platform, View, ActivityIndicator } from 'react-native';
import { COLORS } from '../src/constants/theme';
import { openDatabase } from '../src/db/schema';
import { runMigrations } from '../src/db/migrations';
import { useEconomyStore } from '../src/stores/useEconomyStore';
import { useTimerStore } from '../src/stores/useTimerStore';
import { useTownStore } from '../src/stores/useTownStore';
import { useCharacterStore } from '../src/stores/useCharacterStore';
import { useSettingsStore } from '../src/stores/useSettingsStore';
import { useIdleRewards } from '../src/hooks/useIdleRewards';
import { IdleRewardModal } from '../src/components/common/IdleRewardModal';
import { CoinEarnEffect } from '../src/components/common/CoinEarnEffect';
import { LevelUpOverlay } from '../src/components/common/LevelUpOverlay';
import {
  useNotificationSetup,
  scheduleDailyReminder,
  scheduleIdleReminder,
} from '../src/hooks/useNotifications';
import { useBgm } from '../src/hooks/useBgm';

// Keep the native splash visible until we're ready. Errors here are non-fatal
// (e.g. on platforms without a native splash).
SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    PressStart2P_400Regular,
    NotoSansJP_400Regular,
  });
  const [dbReady, setDbReady] = useState(false);

  const hydrateEconomy = useEconomyStore((s) => s.hydrate);
  const hydrateTimer = useTimerStore((s) => s.hydrate);
  const hydrateTown = useTownStore((s) => s.hydrate);
  const hydrateCharacter = useCharacterStore((s) => s.hydrate);
  const hydrateSettings = useSettingsStore((s) => s.hydrate);

  const { pendingReward, checkIdleRewards, claimReward } = useIdleRewards();

  const notificationsEnabled = useSettingsStore((s) => s.notificationsEnabled);
  const soundEnabled = useSettingsStore((s) => s.soundEnabled);
  const activeCharacterId = useCharacterStore((s) => s.activeCharacterId);
  const characters = useCharacterStore((s) => s.characters);

  useNotificationSetup(notificationsEnabled);
  useBgm(soundEnabled);

  useEffect(() => {
    let cancelled = false;

    async function initDb() {
      try {
        // SQLite is unavailable on web (expo-sqlite v16 requires a .wasm asset
        // that Metro cannot resolve). Skip persistence; stores fall back to
        // in-memory defaults.
        if (Platform.OS === 'web') return;

        const db = await openDatabase();
        await runMigrations(db);
        // Hydrate all stores from persisted data in parallel
        await Promise.all([
          hydrateEconomy(),
          hydrateTimer(),
          hydrateTown(),
          hydrateCharacter(),
          hydrateSettings(),
        ]);
      } catch (err) {
        // Log but don't crash — app is still usable without persistence
        console.error('[DB] init failed:', err);
      } finally {
        if (!cancelled) setDbReady(true);
      }
    }

    initDb();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Font loading failures should not block the UI forever — if Google Fonts
  // fails to load we fall through to system fonts instead of spinning.
  const fontsReady = fontsLoaded || !!fontError;

  // Hide the native splash once the app is ready to render. Wrapped in
  // try/catch so a splash failure never blocks the UI.
  useEffect(() => {
    if (!fontsReady || !dbReady) return;
    (async () => {
      try {
        await SplashScreen.hideAsync();
      } catch {
        // ignore — splash may already be hidden or unavailable
      }
    })();
  }, [fontsReady, dbReady]);

  // Check for idle rewards after DB is ready and stores are hydrated
  useEffect(() => {
    if (!dbReady) return;
    checkIdleRewards();
    // Schedule daily reminder with active character's name
    if (notificationsEnabled) {
      const activeChar = characters.find((c) => c.id === activeCharacterId);
      const charName = activeChar?.name ?? 'キャラ';
      scheduleDailyReminder(charName).catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dbReady]);

  const handleClaim = useCallback(() => {
    claimReward(false);
    if (notificationsEnabled) scheduleIdleReminder().catch(() => {});
  }, [claimReward, notificationsEnabled]);

  const handleClaimDouble = useCallback(() => {
    // TODO: Replace placeholder with real AdMob rewarded ad
    if (__DEV__) console.log('[AD] Simulating reward ad for idle double');
    claimReward(true);
    if (notificationsEnabled) scheduleIdleReminder().catch(() => {});
  }, [claimReward, notificationsEnabled]);

  if (!fontsReady || !dbReady) {
    return (
      <View style={{ flex: 1, backgroundColor: COLORS.bg.primary, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={COLORS.accent.orange} />
      </View>
    );
  }

  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="settings"
          options={{
            presentation: 'modal',
            headerShown: false,
          }}
        />
      </Stack>

      {/* Idle reward modal — shown once on startup if enough time has passed */}
      <IdleRewardModal
        reward={pendingReward}
        onClaim={handleClaim}
        onClaimDouble={handleClaimDouble}
      />

      {/* Global animation overlays */}
      <CoinEarnEffect />
      <LevelUpOverlay />
    </>
  );
}
