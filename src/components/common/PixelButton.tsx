import { useCallback } from 'react';
import {
  Pressable,
  View,
  Text,
  StyleSheet,
  ViewStyle,
  TextStyle,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { COLORS, PIXEL_SIZES } from '../../constants/theme';

const PRESS_DEPTH = 4; // pixels of 3D depression effect
const PRESS_DURATION_MS = 80;

interface PixelButtonProps {
  label: string;
  onPress: () => void;
  color?: string;
  shadowColor?: string;
  textColor?: string;
  disabled?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  haptic?: boolean;
}

export function PixelButton({
  label,
  onPress,
  color = COLORS.accent.orange,
  shadowColor,
  textColor = COLORS.bg.primary,
  disabled = false,
  style,
  textStyle,
  haptic = true,
}: PixelButtonProps) {
  const resolvedShadowColor = shadowColor ?? darkenColor(color);
  const pressOffset = useSharedValue(0);

  const animatedTopStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: pressOffset.value }],
  }));

  const handlePressIn = useCallback(() => {
    pressOffset.value = withTiming(PRESS_DEPTH, { duration: PRESS_DURATION_MS });
  }, [pressOffset]);

  const handlePressOut = useCallback(() => {
    pressOffset.value = withTiming(0, { duration: PRESS_DURATION_MS });
  }, [pressOffset]);

  const handlePress = useCallback(() => {
    if (haptic) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    onPress();
  }, [haptic, onPress]);

  return (
    <Pressable
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={handlePress}
      disabled={disabled}
      style={[styles.wrapper, style]}
    >
      {/* Shadow layer (stays fixed) */}
      <View
        style={[
          styles.shadow,
          { backgroundColor: resolvedShadowColor, height: PRESS_DEPTH },
        ]}
      />
      {/* Visible button face (moves down on press) */}
      <Animated.View
        style={[
          styles.face,
          { backgroundColor: disabled ? COLORS.text.dim : color },
          animatedTopStyle,
        ]}
      >
        <Text style={[styles.label, { color: disabled ? COLORS.bg.primary : textColor }, textStyle]}>
          {label}
        </Text>
      </Animated.View>
    </Pressable>
  );
}

/** Darken a hex color by ~30% for shadow */
function darkenColor(hex: string): string {
  const num = parseInt(hex.replace('#', ''), 16);
  const r = Math.max(0, (num >> 16) - 60);
  const g = Math.max(0, ((num >> 8) & 0xff) - 60);
  const b = Math.max(0, (num & 0xff) - 60);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}

const styles = StyleSheet.create({
  wrapper: {
    alignSelf: 'flex-start',
  },
  shadow: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    borderRadius: 0,
  },
  face: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: PIXEL_SIZES.sm,
    fontFamily: 'PressStart2P_400Regular',
    includeFontPadding: false,
  },
});
