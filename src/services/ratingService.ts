import { RatingLevel } from '../types';
import { colors, ratingMeta } from '../theme/theme';

// 星级 -> 评分档位（根据需求映射）
// 1 星 难吃 / 2 星 一般般 / 3 星 还可以吧 / 4-5 星 好吃
export function levelFromStars(stars: number): RatingLevel {
  if (stars >= 4) return 'yummy';
  if (stars === 3) return 'ok';
  if (stars === 2) return 'meh';
  return 'bad';
}

export function labelFromStars(stars: number): string {
  return ratingMeta[levelFromStars(stars)].label;
}

export function colorFromStars(stars: number): string {
  return ratingMeta[levelFromStars(stars)].color;
}

export function levelLabel(level: RatingLevel): string {
  return ratingMeta[level].label;
}

export function levelColor(level: RatingLevel): string {
  return ratingMeta[level].color;
}

export const STAR_COLORS = {
  active: colors.primary,
  inactive: colors.starEmpty,
};
