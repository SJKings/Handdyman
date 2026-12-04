import { useWindowDimensions } from 'react-native';

export const C = {
  green: '#0B3B2C',
  green2: '#11573F',
  mint: '#2ED18A',
  mintBg: '#E2F7EC',
  violet: '#5A3FF0',
  ink: '#0F1F1A',
  muted: '#4D5E58',
  tile: '#F3F5F4',
  border: '#E3E8E6',
  danger: '#B3361F',
  soft: '#C9E6DA',
  white: '#FFFFFF'
};

/**
 * Screen classes:
 *  - phone:  < 600 wide
 *  - tab7:   600–899 (7" tablets, portrait) → bottom bar, wider grids
 *  - tab10:  ≥ 900 (10" tablets, landscape) → side rail, two columns
 */
export type Size = 'phone' | 'tab7' | 'tab10';

export function useLayout() {
  const { width, height } = useWindowDimensions();
  const size: Size = width >= 900 ? 'tab10' : width >= 600 ? 'tab7' : 'phone';
  return {
    size,
    width,
    height,
    wide: size !== 'phone',
    rail: size === 'tab10',
    gridCols: size === 'tab10' ? 6 : size === 'tab7' ? 4 : 4,
    pad: size === 'phone' ? 20 : 28
  };
}
