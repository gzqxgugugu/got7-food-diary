// GOT7 主题：草绿色 + 白/浅灰为主色调，清爽简洁
export const colors = {
  primary: '#7CB342', // 草绿
  primaryDark: '#558B2F',
  primaryLight: '#AED581',
  primaryUltraLight: '#EAF3E0',
  background: '#F4F7F1', // 浅灰绿底
  card: '#FFFFFF',
  text: '#2E3D27',
  textSecondary: '#7A8A6E',
  textOnPrimary: '#FFFFFF',
  border: '#E3E9DC',
  divider: '#EEF2E9',
  // 评分标签色
  rating: {
    yummy: '#7CB342', // 好吃
    ok: '#FBC02D', // 还可以吧
    meh: '#FB8C00', // 一般般
    bad: '#E53935', // 难吃
  },
  danger: '#E53935',
  success: '#43A047',
  warning: '#FB8C00',
  starEmpty: '#DCE3D3',
  shadow: 'rgba(46, 61, 39, 0.12)',
  overlay: 'rgba(20, 30, 15, 0.55)',
};

export const ratingMeta = {
  yummy: { label: '好吃', color: colors.rating.yummy },
  ok: { label: '还可以吧', color: colors.rating.ok },
  meh: { label: '一般般', color: colors.rating.meh },
  bad: { label: '难吃', color: colors.rating.bad },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 18,
  xl: 24,
  pill: 999,
};

export const fontSize = {
  xs: 11,
  sm: 13,
  md: 15,
  lg: 18,
  xl: 22,
  xxl: 28,
  title: 20,
};

export const defaultCategories = [
  '奶茶',
  '小吃',
  '正餐',
  '甜品',
  '零食',
  '火锅',
  '面食',
  '外卖',
  '其他',
];

// 各分类配色（饼图/标签用）
export const categoryColors = [
  '#7CB342',
  '#26A69A',
  '#FF8A65',
  '#BA68C8',
  '#FFD54F',
  '#4FC3F7',
  '#F06292',
  '#A1887F',
  '#90A4AE',
  '#9CCC65',
  '#7986CB',
  '#FFB74D',
];

export const shadow = {
  shadowColor: colors.shadow,
  shadowOffset: { width: 0, height: 3 },
  shadowOpacity: 1,
  shadowRadius: 8,
  elevation: 4,
};

export const theme = { colors, ratingMeta, spacing, radius, fontSize, defaultCategories, categoryColors, shadow };
