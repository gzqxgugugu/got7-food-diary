import React, { useMemo, useState } from 'react';
import {
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { colors, radius, ratingMeta } from '../theme/theme';
import { ScreenHeader } from '../components/ScreenHeader';
import { FoodCard } from '../components/FoodCard';
import { Icon } from '../components/Icon';
import { LoadingCard } from '../components/Spinner';
import { EmptyState } from '../components/EmptyState';
import { useAppData } from '../context/AppDataContext';
import { RatingFilter, SortMode } from '../types';

const FILTERS: { key: RatingFilter; label: string; color?: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'yummy', label: ratingMeta.yummy.label, color: ratingMeta.yummy.color },
  { key: 'ok', label: ratingMeta.ok.label, color: ratingMeta.ok.color },
  { key: 'meh', label: ratingMeta.meh.label, color: ratingMeta.meh.color },
  { key: 'bad', label: ratingMeta.bad.label, color: ratingMeta.bad.color },
];

export function HomeScreen() {
  const { records, loading } = useAppData();
  const nav = useNavigation<any>();
  const insets = useSafeAreaInsets();

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<RatingFilter>('all');
  const [sort, setSort] = useState<SortMode>('recent');

  const list = useMemo(() => {
    let arr = records.slice();
    if (filter !== 'all') arr = arr.filter((r) => r.ratingLevel === filter);
    const q = search.trim().toLowerCase();
    if (q) {
      arr = arr.filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          r.shopName.toLowerCase().includes(q) ||
          r.product.toLowerCase().includes(q)
      );
    }
    if (sort === 'rating') {
      arr.sort((a, b) => b.stars - a.stars || b.createdAt - a.createdAt);
    } else {
      arr.sort((a, b) => b.createdAt - a.createdAt);
    }
    return arr;
  }, [records, filter, search, sort]);

  return (
    <View style={styles.screen}>
      <ScreenHeader title="GOT7食记" subtitle={`已记录 ${records.length} 份美食`} />

      <View style={styles.panel}>
        <View style={styles.controls}>
          <View style={styles.searchBox}>
            <Icon name="search" size={18} color={colors.textSecondary} />
            <TextInput
              style={styles.searchInput}
              value={search}
              onChangeText={setSearch}
              placeholder="搜索食物名 / 店铺名"
              placeholderTextColor={colors.textSecondary}
            />
            {search ? (
              <TouchableOpacity onPress={() => setSearch('')}>
                <Icon name="close" size={16} color={colors.textSecondary} strokeWidth={3} />
              </TouchableOpacity>
            ) : null}
          </View>
          <View style={styles.sortToggle}>
            <TouchableOpacity
              style={[styles.sortBtn, sort === 'recent' && styles.sortBtnActive]}
              onPress={() => setSort('recent')}
            >
              <Text style={[styles.sortText, sort === 'recent' && styles.sortTextActive]}>最新</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.sortBtn, sort === 'rating' && styles.sortBtnActive]}
              onPress={() => setSort('rating')}
            >
              <Text style={[styles.sortText, sort === 'rating' && styles.sortTextActive]}>星级</Text>
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          {FILTERS.map((f) => (
            <FilterPill
              key={f.key}
              label={f.label}
              color={f.color}
              active={filter === f.key}
              onPress={() => setFilter(f.key)}
            />
          ))}
        </ScrollView>
      </View>

      {loading ? (
        <LoadingCard text="正在加载你的美食记录…" />
      ) : (
        <FlatList
          data={list}
          keyExtractor={(item) => item.id}
          contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 96 }]}
          showsVerticalScrollIndicator={false}
          initialNumToRender={8}
          windowSize={8}
          maxToRenderPerBatch={8}
          removeClippedSubviews
          ListEmptyComponent={
            <EmptyState
              title={search || filter !== 'all' ? '没有找到匹配的记录' : '还没有美食记录'}
              subtitle={
                search || filter !== 'all'
                  ? '换个关键词或筛选条件试试'
                  : '点击右下角 + 记录第一份好吃的美食吧！'
              }
            />
          }
          renderItem={({ item }) => (
            <FoodCard
              record={item}
              onPress={() => nav.navigate('Detail', { id: item.id })}
            />
          )}
        />
      )}

      <TouchableOpacity
        style={[styles.fab, { bottom: insets.bottom + 76 }]}
        onPress={() => nav.navigate('AddRecord', {})}
        activeOpacity={0.85}
      >
        <Icon name="plus" size={30} color="#fff" strokeWidth={3} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  panel: {
    backgroundColor: '#fff',
    borderRadius: radius.lg,
    marginHorizontal: 14,
    marginTop: 10,
    paddingHorizontal: 12,
    paddingTop: 12,
    paddingBottom: 10,
    borderWidth: 1,
    borderColor: colors.divider,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.background,
    borderRadius: radius.pill,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  searchInput: { flex: 1, fontSize: 14, color: colors.text, padding: 0 },
  sortToggle: {
    flexDirection: 'row',
    backgroundColor: colors.primaryUltraLight,
    borderRadius: radius.pill,
    padding: 3,
    gap: 2,
  },
  sortBtn: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: radius.pill },
  sortBtnActive: { backgroundColor: '#fff' },
  sortText: { fontSize: 13, fontWeight: '700', color: colors.textSecondary },
  sortTextActive: { color: colors.primaryDark },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingTop: 12,
    paddingBottom: 2,
  },
  list: { paddingHorizontal: 14, paddingTop: 10, gap: 12 },
  filterPill: {
    minWidth: 68,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.pill,
    borderWidth: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterPillText: { fontSize: 13.5, fontWeight: '700' },
  fab: {
    position: 'absolute',
    right: 18,
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.primaryDark,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 8,
  },
});

function FilterPill({
  label,
  active,
  onPress,
  color,
}: {
  label: string;
  active?: boolean;
  onPress?: () => void;
  color?: string;
}) {
  const accent = color || colors.primary;
  return (
    <TouchableOpacity
      style={[
        styles.filterPill,
        {
          backgroundColor: active ? accent : '#fff',
          borderColor: active ? accent : colors.border,
        },
      ]}
      onPress={onPress}
      activeOpacity={0.75}
    >
      <Text style={[styles.filterPillText, { color: active ? '#fff' : colors.text }]}>{label}</Text>
    </TouchableOpacity>
  );
}
