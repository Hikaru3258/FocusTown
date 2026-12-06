import { Dimensions } from 'react-native';

/** Base design width: iPhone 14 = 390px */
const BASE_WIDTH = 390;

const { width: SCREEN_WIDTH } = Dimensions.get('window');

/** Scale factor relative to iPhone 14 */
export const scale = SCREEN_WIDTH / BASE_WIDTH;

/**
 * Scale a size value proportionally to the device screen width.
 * e.g. ps(16) on a 430px-wide device → ~17.6
 */
export function ps(size: number): number {
  return Math.round(size * scale);
}

/**
 * Scale font sizes with a gentler curve to avoid too-large text on tablets.
 * Caps at 1.3× the base size.
 */
export function psFontSize(size: number): number {
  const factor = Math.min(scale, 1.3);
  return Math.round(size * factor);
}
