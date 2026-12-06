import { useState } from 'react';
import { View, ScrollView, StyleSheet, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { COLORS, PIXEL_SIZES } from '../src/constants/theme';
import { PixelText } from '../src/components/common/PixelText';
import { PixelButton } from '../src/components/common/PixelButton';
import { PixelModal } from '../src/components/common/PixelModal';
import { useSettingsStore } from '../src/stores/useSettingsStore';
import { useEconomyStore } from '../src/stores/useEconomyStore';
import { useTownStore } from '../src/stores/useTownStore';
import { useCharacterStore } from '../src/stores/useCharacterStore';
import { useTimerStore } from '../src/stores/useTimerStore';
import { cancelAllNotifications } from '../src/hooks/useNotifications';
import { clearAllData } from '../src/db/repository';
import { Text, Pressable } from 'react-native';

// ─── Helpers ──────────────────────────────────────────────────────────────────

interface StepperProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  onChange: (v: number) => void;
}

function Stepper({ label, value, min, max, step, unit, onChange }: StepperProps) {
  return (
    <View style={stepperStyles.row}>
      <PixelText size="xs" color={COLORS.text.secondary} style={stepperStyles.label}>
        {label}
      </PixelText>
      <View style={stepperStyles.controls}>
        <Pressable
          onPress={() => onChange(Math.max(min, value - step))}
          style={[stepperStyles.btn, value <= min && stepperStyles.btnDisabled]}
          disabled={value <= min}
        >
          <Text style={stepperStyles.btnText}>−</Text>
        </Pressable>
        <View style={stepperStyles.valueBox}>
          <PixelText size="xs" color={COLORS.accent.cyan}>{`${value}${unit}`}</PixelText>
        </View>
        <Pressable
          onPress={() => onChange(Math.min(max, value + step))}
          style={[stepperStyles.btn, value >= max && stepperStyles.btnDisabled]}
          disabled={value >= max}
        >
          <Text style={stepperStyles.btnText}>＋</Text>
        </Pressable>
      </View>
    </View>
  );
}

const stepperStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
  },
  label: {
    flex: 1,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  btn: {
    width: 32,
    height: 32,
    backgroundColor: COLORS.bg.tertiary,
    borderWidth: 2,
    borderColor: COLORS.accent.cyan,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnDisabled: {
    borderColor: COLORS.text.dim,
    opacity: 0.4,
  },
  btnText: {
    color: COLORS.text.primary,
    fontSize: 18,
    lineHeight: 22,
  },
  valueBox: {
    minWidth: 60,
    alignItems: 'center',
    backgroundColor: COLORS.bg.secondary,
    borderWidth: 2,
    borderColor: COLORS.bg.tertiary,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
});

interface ToggleRowProps {
  label: string;
  subLabel?: string;
  value: boolean;
  onToggle: () => void;
}

function ToggleRow({ label, subLabel, value, onToggle }: ToggleRowProps) {
  return (
    <Pressable style={toggleStyles.row} onPress={onToggle}>
      <View style={toggleStyles.textBlock}>
        <PixelText size="xs" color={COLORS.text.secondary}>{label}</PixelText>
        {subLabel && (
          <PixelText size="xs" color={COLORS.text.dim}>{subLabel}</PixelText>
        )}
      </View>
      <View style={[toggleStyles.track, value && toggleStyles.trackOn]}>
        <View style={[toggleStyles.thumb, value && toggleStyles.thumbOn]} />
      </View>
    </Pressable>
  );
}

const toggleStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  textBlock: {
    flex: 1,
    gap: 2,
  },
  track: {
    width: 48,
    height: 24,
    backgroundColor: COLORS.bg.tertiary,
    borderWidth: 2,
    borderColor: COLORS.text.dim,
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  trackOn: {
    backgroundColor: COLORS.accent.green + '44',
    borderColor: COLORS.accent.green,
  },
  thumb: {
    width: 18,
    height: 18,
    backgroundColor: COLORS.text.dim,
  },
  thumbOn: {
    backgroundColor: COLORS.accent.green,
    alignSelf: 'flex-end',
  },
});

interface SectionProps {
  title: string;
  children: React.ReactNode;
}

function Section({ title, children }: SectionProps) {
  return (
    <View style={sectionStyles.container}>
      <View style={sectionStyles.titleBar}>
        <PixelText size="xs" color={COLORS.accent.yellow}>{title}</PixelText>
      </View>
      <View style={sectionStyles.body}>{children}</View>
    </View>
  );
}

const sectionStyles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  titleBar: {
    backgroundColor: COLORS.bg.tertiary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.accent.yellow,
  },
  body: {
    backgroundColor: COLORS.bg.secondary,
    paddingHorizontal: 16,
    paddingBottom: 4,
  },
});

// ─── Main screen ──────────────────────────────────────────────────────────────

export default function SettingsScreen() {
  const router = useRouter();
  const [showResetModal, setShowResetModal] = useState(false);

  const {
    focusDuration,
    shortBreakDuration,
    longBreakDuration,
    sessionsUntilLongBreak,
    soundEnabled,
    notificationsEnabled,
    hapticEnabled,
    setFocusDuration,
    setShortBreakDuration,
    setLongBreakDuration,
    setSessionsUntilLongBreak,
    setSoundEnabled,
    setNotificationsEnabled,
    setHapticEnabled,
    resetStore: resetSettings,
  } = useSettingsStore();

  const resetEconomy = useEconomyStore((s) => s.resetStore);
  const resetTown = useTownStore((s) => s.resetStore);
  const resetCharacter = useCharacterStore((s) => s.resetStore);
  const resetTimer = useTimerStore((s) => s.resetStore);

  const handleReset = async () => {
    setShowResetModal(false);
    try {
      // 1. Cancel all scheduled notifications
      await cancelAllNotifications().catch(() => {});
      // 2. Wipe the database
      await clearAllData();
      // 3. Reset all in-memory stores to initial state
      resetEconomy();
      resetTown();
      resetCharacter();
      resetTimer();
      resetSettings();
      Alert.alert('リセット完了', 'すべてのデータを削除しました。', [{ text: 'OK' }]);
    } catch {
      Alert.alert('エラー', 'リセット中にエラーが発生しました。', [{ text: 'OK' }]);
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <PixelText size="md" color={COLORS.accent.cyan}>SETTINGS</PixelText>
        <Pressable style={styles.closeButton} onPress={() => router.back()}>
          <PixelText size="sm" color={COLORS.text.dim}>✕</PixelText>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Timer settings */}
        <Section title="⏱ タイマー設定">
          <Stepper
            label="集中時間"
            value={focusDuration}
            min={5}
            max={60}
            step={5}
            unit="分"
            onChange={setFocusDuration}
          />
          <View style={styles.divider} />
          <Stepper
            label="短い休憩"
            value={shortBreakDuration}
            min={1}
            max={15}
            step={1}
            unit="分"
            onChange={setShortBreakDuration}
          />
          <View style={styles.divider} />
          <Stepper
            label="長い休憩"
            value={longBreakDuration}
            min={5}
            max={30}
            step={5}
            unit="分"
            onChange={setLongBreakDuration}
          />
          <View style={styles.divider} />
          <Stepper
            label="長休憩までのセット数"
            value={sessionsUntilLongBreak}
            min={2}
            max={8}
            step={1}
            unit="回"
            onChange={setSessionsUntilLongBreak}
          />
        </Section>

        {/* Sound / notification settings */}
        <Section title="🔔 サウンド・通知">
          <ToggleRow
            label="効果音 / BGM"
            subLabel="タイマー音・購入音・BGM"
            value={soundEnabled}
            onToggle={() => setSoundEnabled(!soundEnabled)}
          />
          <View style={styles.divider} />
          <ToggleRow
            label="通知"
            subLabel="タイマー完了・放置報酬リマインダー"
            value={notificationsEnabled}
            onToggle={() => setNotificationsEnabled(!notificationsEnabled)}
          />
          <View style={styles.divider} />
          <ToggleRow
            label="バイブレーション"
            value={hapticEnabled}
            onToggle={() => setHapticEnabled(!hapticEnabled)}
          />
        </Section>

        {/* App info */}
        <Section title="ℹ️ アプリ情報">
          <View style={styles.infoRow}>
            <PixelText size="xs" color={COLORS.text.dim}>バージョン</PixelText>
            <PixelText size="xs" color={COLORS.text.secondary}>1.0.0</PixelText>
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <PixelText size="xs" color={COLORS.text.dim}>作者</PixelText>
            <PixelText size="xs" color={COLORS.text.secondary}>Hikaru3258</PixelText>
          </View>
        </Section>

        {/* Data reset */}
        <Section title="⚠️ データ管理">
          <View style={styles.resetArea}>
            <PixelText size="xs" color={COLORS.text.dim}>
              すべてのゲームデータを削除します。この操作は元に戻せません。
            </PixelText>
            <PixelButton
              label="データをリセット"
              onPress={() => setShowResetModal(true)}
              color={COLORS.accent.red}
              style={styles.resetBtn}
            />
          </View>
        </Section>
      </ScrollView>

      {/* Reset confirmation modal */}
      <PixelModal
        visible={showResetModal}
        title="⚠️ データリセット"
        body="すべてのコイン・建物・キャラ・セッション記録が消えます。本当にリセットしますか？"
        actions={[
          {
            label: 'キャンセル',
            onPress: () => setShowResetModal(false),
            color: COLORS.text.dim,
          },
          {
            label: 'リセットする',
            onPress: handleReset,
            color: COLORS.accent.red,
          },
        ]}
        onClose={() => setShowResetModal(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg.primary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 16,
    backgroundColor: COLORS.bg.secondary,
    borderBottomWidth: 2,
    borderBottomColor: COLORS.accent.cyan,
  },
  closeButton: {
    width: 40,
    height: 40,
    backgroundColor: COLORS.bg.tertiary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: COLORS.text.dim,
  },
  content: {
    paddingVertical: 16,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.bg.tertiary,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
  },
  resetArea: {
    paddingVertical: 12,
    gap: 12,
  },
  resetBtn: {
    alignSelf: 'flex-start',
  },
});
