import React from 'react';
import {
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { FoodRecord } from '../types';
import { colors, radius, shadow } from '../theme/theme';
import { RatingStars } from './RatingStars';
import { BirdMark } from '../theme/Got7Logo';
import { Chip } from './CategoryChips';
import { labelFromStars } from '../services/ratingService';
import { formatDate } from '../utils/format';

export function FoodCard({
  record,
  onPress,
}: {
  record: FoodRecord;
  onPress: () => void;
}) {
  const thumb = record.images && record.images.length > 0 ? record.images[0] : null;
  const level = labelFromStars(record.stars);
  const levelColor = colors.rating[record.ratingLevel];
  return (
    <TouchableOpacity style={[styles.card, shadow]} onPress={onPress} activeOpacity={0.92}>
      <View style={styles.thumb}>
        {thumb ? (
          <Image source={{ uri: thumb }} style={styles.thumbImg} resizeMode="cover" />
        ) : (
          <View style={styles.thumbPlaceholder}>
            <BirdMark size={34} color={colors.primaryLight} />
          </View>
        )}
        <View style={[styles.badge, { backgroundColor: levelColor }]}>
          <Text style={styles.badgeText}>{level}</Text>
        </View>
      </View>
      <View style={styles.body}>
        <Text style={styles.name} numberOfLines={1}>
          {record.name}
        </Text>
        {record.shopName ? (
          <Text style={styles.shop} numberOfLines={1}>
            {record.shopName}
          </Text>
        ) : null}
        {record.createdBy ? (
          <Text style={styles.creator} numberOfLines={1}>
            @{record.createdBy}
          </Text>
        ) : null}
        <View style={styles.metaRow}>
          <RatingStars value={record.stars} size={14} />
          <Text style={styles.date}>{formatDate(record.eatenAt)}</Text>
        </View>
        {record.categories.length > 0 ? (
          <View style={styles.tags}>
            {record.categories.slice(0, 3).map((c) => (
              <Chip key={c} label={c} color={colors.primaryLight} />
            ))}
            {record.categories.length > 3 ? (
              <Text style={styles.more}>+{record.categories.length - 3}</Text>
            ) : null}
          </View>
        ) : null}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: 10,
    gap: 12,
  },
  thumb: {
    width: 92,
    height: 92,
    borderRadius: radius.md,
    overflow: 'hidden',
    backgroundColor: colors.primaryUltraLight,
    position: 'relative',
  },
  thumbImg: { width: '100%', height: '100%' },
  thumbPlaceholder: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    left: 6,
    bottom: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
  },
  badgeText: { color: '#fff', fontSize: 11, fontWeight: '800' },
  body: { flex: 1, gap: 5, justifyContent: 'center' },
  name: { fontSize: 16, fontWeight: '800', color: colors.text },
  shop: { fontSize: 13, color: colors.textSecondary },
  creator: { fontSize: 12, color: colors.primaryDark, fontWeight: '600' },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  date: { fontSize: 12, color: colors.textSecondary },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 2 },
  more: { fontSize: 12, color: colors.textSecondary, alignSelf: 'center' },
});
