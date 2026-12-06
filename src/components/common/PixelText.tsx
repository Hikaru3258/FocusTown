import { Text, TextProps, StyleSheet } from 'react-native';
import { COLORS, PIXEL_FONT, PIXEL_SIZES } from '../../constants/theme';

// Regex to detect characters that require Japanese font
const JAPANESE_REGEX = /[\u3000-\u9FFF\uF900-\uFAFF\uFF01-\uFF60\uFFE0-\uFFE6]/;

function detectFont(text: string): string {
  return JAPANESE_REGEX.test(text) ? PIXEL_FONT.ja : PIXEL_FONT.en;
}

interface PixelTextProps extends TextProps {
  size?: keyof typeof PIXEL_SIZES;
  color?: string;
  children: string | (string | null | undefined)[];
}

export function PixelText({
  size = 'md',
  color = COLORS.text.primary,
  style,
  children,
  ...props
}: PixelTextProps) {
  const text = Array.isArray(children)
    ? children.filter(Boolean).join('')
    : children ?? '';

  const fontFamily = detectFont(text);

  return (
    <Text
      style={[
        styles.base,
        { fontSize: PIXEL_SIZES[size], color, fontFamily },
        style,
      ]}
      {...props}
    >
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  base: {
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
});
