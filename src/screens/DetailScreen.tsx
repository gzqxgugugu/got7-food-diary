import React, { useState } from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { colors, radius } from '../theme/theme';
import { ScreenHeader } from '../components/ScreenHeader';
import { RatingStars } from '../components/RatingStars';
import { Chip } from '../components/CategoryChips';
import { Icon } from '../components/Icon';
import { BirdMark } from '../theme/Got7Logo';
import { EmptyState } from '../components/EmptyState';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useAppData } from '../context/AppDataContext';
import { useToast } from '../context/ToastContext';
import { labelFromStars } from '../services/ratingService';
import { formatDate } from '../utils/format';

export function DetailScreen() {
  const nav = useNavigation<any>();
  const route = useRoute<any>();
  const id = route.params?.id as string;
  const { getRecord, removeRecord } = useAppData();
  const toast = useToast();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [confirm, setConfirm] = useState(false);

  const record = getRecord(id);

  if (!record) {
    return (
      <View style={styles.screen}>
        <ScreenHeader title="记录详情" showBack />
        <EmptyState title="记录不存在" subtitle="可能已被删除" />
      </View>
    );
  }

  const levelColor = colors.rating[record.ratingLevel];

  const onDelete = async () => {
    setConfirm(false);
    await removeRecord(id);
    toast.show('已删除记录', 'success');
    nav.goBack();
  };

  return (
    <View style={styles.screen}>
      <ScreenHeader
        title="记录详情"
        showBack
        right={
          <View style={styles.headerActions}>
            <TouchableOpacity
              style={styles.iconBtn}
              onPress={() => nav.navigate('AddRecord', { editId: id })}
              activeOpacity={0.7}
            >
              <Icon name="edit" size={20} color={colors.primaryDark} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconBtn} onPress={() => setConfirm(true)} activeOpacity={0.7}>
              <Icon name="trash" size={20} color={colors.danger} />
            </TouchableOpacity>
          </View>
        }
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 30 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* 图片画廊 */}
        {record.images.length > 0 ? (
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            style={styles.gallery}
          >
            {record.images.map((uri, i) => (
              <TouchableOpacity
                key={uri}
                style={[styles.galleryItem, { width: width - 28 }]}
                onPress={() => nav.navigate('ImagePreview', { images: record.images, index: i })}
                activeOpacity={0.9}
              >
                <Image source={{ uri }} style={styles.galleryImg} resizeMode="cover" />
              </TouchableOpacity>
            ))}
          </ScrollView>
        ) : (
          <View style={styles.noImage}>
            <BirdMark size={48} color={colors.primaryLight} />
            <Text style={styles.noImageText}>这次没有拍照哦</Text>
          </View>
        )}

        <View style={styles.titleBlock}>
          <Text style={styles.name}>{record.name}</Text>
          <View style={[styles.levelBadge, { backgroundColor: levelColor }]}>
            <Text style={styles.levelText}>{labelFromStars(record.stars)}</Text>
          </View>
        </View>

        <View style={styles.row}>
          <RatingStars value={record.stars} size={20} />
          <Text style={styles.date}>{formatDate(record.eatenAt)}</Text>
        </View>

        {record.categories.length > 0 ? (
          <View style={styles.chipRow}>
            {record.categories.map((c) => (
              <Chip key={c} label={c} color={colors.primaryLight} />
            ))}
          </View>
        ) : null}

        {record.createdBy ? (
          <InfoRow icon="user" label="记录人" value={`@${record.createdBy}`} />
        ) : null}

        <InfoRow icon="tag" label="店铺" value={record.shopName} />
        <InfoRow icon="tag" label="地址" value={record.shopAddress} />
        <InfoRow icon="star" label="产品" value={record.product} />
        <InfoRow icon="clock" label="备注" value={record.note} />

        {record.review ? (
          <View style={styles.reviewBox}>
            <Text style={styles.reviewLabel}>详细评价</Text>
            <Text style={styles.reviewText}>{record.review}</Text>
          </View>
        ) : null}
      </ScrollView>

      <ConfirmDialog
        visible={confirm}
        title="删除这条记录？"
        message="删除后可在云端同步中移除，确定要删除吗？"
        danger
        confirmText="删除"
        onConfirm={onDelete}
        onCancel={() => setConfirm(false)}
      />
    </View>
  );
}

function InfoRow({ icon, label, value }: { icon: any; label: string; value: string }) {
  if (!value) return null;
  return (
    <View style={styles.infoRow}>
      <Icon name={icon} size={18} color={colors.primary} />
      <View style={styles.infoText}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue}>{value}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  headerActions: { flexDirection: 'row', gap: 8 },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.primaryUltraLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: { flex: 1 },
  content: { padding: 14, gap: 12 },
  gallery: { borderRadius: radius.lg, overflow: 'hidden', backgroundColor: colors.primaryUltraLight },
  galleryItem: { height: 240 },
  galleryImg: { width: '100%', height: '100%' },
  noImage: {
    height: 180,
    borderRadius: radius.lg,
    backgroundColor: colors.primaryUltraLight,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  noImageText: { color: colors.textSecondary, fontSize: 13 },
  titleBlock: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    borderRadius: radius.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.divider,
  },
  name: { flex: 1, fontSize: 20, fontWeight: '800', color: colors.text },
  levelBadge: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: radius.pill },
  levelText: { color: '#fff', fontWeight: '800', fontSize: 13 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 4 },
  date: { fontSize: 13, color: colors.textSecondary },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingHorizontal: 4 },
  infoRow: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: '#fff',
    borderRadius: radius.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.divider,
  },
  infoText: { flex: 1 },
  infoLabel: { fontSize: 12, color: colors.textSecondary, marginBottom: 3 },
  infoValue: { fontSize: 15, color: colors.text },
  reviewBox: {
    backgroundColor: '#fff',
    borderRadius: radius.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.divider,
  },
  reviewLabel: { fontSize: 13, fontWeight: '800', color: colors.primaryDark, marginBottom: 8 },
  reviewText: { fontSize: 15, color: colors.text, lineHeight: 23 },
});
