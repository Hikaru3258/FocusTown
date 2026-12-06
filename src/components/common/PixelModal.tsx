import { useEffect } from 'react';
import {
  View,
  Pressable,
  StyleSheet,
  Modal,
  ViewStyle,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
  runOnJS,
} from 'react-native-reanimated';
import { COLORS, PIXEL_SIZES } from '../../constants/theme';
import { PixelText } from './PixelText';
import { PixelButton } from './PixelButton';

interface ModalAction {
  label: string;
  onPress: () => void;
  color?: string;
}

interface PixelModalProps {
  visible: boolean;
  title: string;
  body?: string;
  actions?: ModalAction[];
  onClose: () => void;
  style?: ViewStyle;
}

const SLIDE_HEIGHT = 500;
const ANIM_DURATION = 260;

export function PixelModal({
  visible,
  title,
  body,
  actions = [],
  onClose,
  style,
}: PixelModalProps) {
  const translateY = useSharedValue(SLIDE_HEIGHT);
  const opacity = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      opacity.value = withTiming(1, { duration: ANIM_DURATION });
      translateY.value = withTiming(0, {
        duration: ANIM_DURATION,
        easing: Easing.out(Easing.back(1.4)),
      });
    } else {
      opacity.value = withTiming(0, { duration: ANIM_DURATION });
      translateY.value = withTiming(SLIDE_HEIGHT, {
        duration: ANIM_DURATION,
        easing: Easing.in(Easing.cubic),
      });
    }
  }, [visible, opacity, translateY]);

  const overlayStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <Modal
      transparent
      visible={visible}
      animationType="none"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      {/* Dark overlay */}
      <Animated.View style={[StyleSheet.absoluteFill, styles.overlay, overlayStyle]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
      </Animated.View>

      {/* Sheet */}
      <Animated.View style={[styles.sheet, sheetStyle, style]}>
        {/* Title bar */}
        <View style={styles.titleBar}>
          <PixelText size="md" color={COLORS.accent.cyan}>{title}</PixelText>
          <Pressable onPress={onClose} style={styles.closeButton}>
            <PixelText size="sm" color={COLORS.text.dim}>✕</PixelText>
          </Pressable>
        </View>

        {/* Divider */}
        <View style={styles.divider} />

        {/* Body */}
        {body ? (
          <View style={styles.body}>
            <PixelText size="sm" color={COLORS.text.secondary}>{body}</PixelText>
          </View>
        ) : null}

        {/* Actions */}
        {actions.length > 0 && (
          <View style={styles.actions}>
            {actions.map((action, i) => (
              <PixelButton
                key={i}
                label={action.label}
                onPress={action.onPress}
                color={action.color ?? COLORS.accent.orange}
                style={styles.actionButton}
              />
            ))}
          </View>
        )}
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    backgroundColor: 'rgba(0,0,0,0.7)',
  },
  sheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.bg.secondary,
    borderTopWidth: 4,
    borderLeftWidth: 4,
    borderRightWidth: 4,
    borderColor: COLORS.accent.cyan,
    paddingBottom: 40,
  },
  titleBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  closeButton: {
    padding: 8,
  },
  divider: {
    height: 2,
    backgroundColor: COLORS.bg.tertiary,
    marginHorizontal: 20,
  },
  body: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  actionButton: {
    flex: 1,
    alignSelf: 'stretch',
  },
});
