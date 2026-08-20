import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors } from '../theme/theme';
import { Icon } from './Icon';
import { labelFromStars } from '../services/ratingService';

// 星级展示 / 可交互打分
export function RatingStars({
  value,
  onChange,
  size = 22,
  showLabel = false,
}: {
  value: number;
  onChange?: (stars: number) => void;
  size?: number;
  showLabel?: boolean;
}) {
  const interactive = !!onChange;
  const stars = [1, 2, 3, 4, 5];
  return (
    <View style={styles.row}>
      <View style={styles.stars}>
        {stars.map((s) => {
          const filled = s <= value;
          const star = (
            <Icon
              name={filled ? 'star-filled' : 'star'}
              size={size}
              color={filled ? colors.primary : colors.starEmpty}
            />
          );
          return interactive ? (
            <TouchableOpacity
              key={s}
              onPress={() => onChange && onChange(s)}
              hitSlop={{ top: 8, bottom: 8, left: 6, right: 6 }}
              activeOpacity={0.6}
            >
              {star}
            </TouchableOpacity>
          ) : (
            <View key={s}>{star}</View>
          );
        })}
      </View>
      {showLabel && value > 0 ? (
        <Text style={[styles.label, { color: colors.primaryDark }]}>{labelFromStars(value)}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  stars: { flexDirection: 'row', gap: 2 },
  label: { fontSize: 14, fontWeight: '700' },
});
