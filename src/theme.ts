export const colors = {
  bg: '#F2F3F5',
  card: '#FFFFFF',
  cardAlt: '#EFF1F4',
  border: '#DCE0E6',
  text: '#191B1F',
  textDim: '#5F6672',
  textFaint: '#8A919C',
  accent: '#E8590C',
  accentSoft: 'rgba(232, 89, 12, 0.12)',
  green: '#0B7A3B',
  greenSoft: 'rgba(11, 122, 59, 0.12)',
  red: '#D93025',
  redSoft: 'rgba(217, 48, 37, 0.10)',
  blue: '#1A73E8',
  blueSoft: 'rgba(26, 115, 232, 0.12)',
  /** 图表数据线颜色：浅色卡片 #FFFFFF 上已通过对比度与亮度带校验 */
  chartSeries: '#e8590c',
  /** 弹层遮罩 */
  overlay: 'rgba(0, 0, 0, 0.35)',
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 18,
  xl: 24,
};

export const space = (n: number) => n * 4;

export const mono = {
  fontVariant: ['tabular-nums'] as const,
};
