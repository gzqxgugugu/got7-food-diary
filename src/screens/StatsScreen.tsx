import React, { useMemo, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PieChart } from 'react-native-chart-kit';
import { colors, radius, ratingMeta, categoryColors } from '../theme/theme';
import { ScreenHeader } from '../components/ScreenHeader';
import { Chip } from '../components/CategoryChips';
import { RatingStars } from '../components/RatingStars';
import { EmptyState } from '../components/EmptyState';
import { useAppData } from '../context/AppDataContext';
import { FoodRecord } from '../types';
import { categoryCounts } from '../utils/format';

type RankMode = 'good' | 'bad';

export function StatsScreen() {
  const { records, loading } = useAppData();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();

  const counts = useMemo(() => {
    const c = { yummy: 0, ok: 0, meh: 0, bad: 0 } as Record<string, number>;
    records.forEach((r) => (c[r.ratingLevel] += 1));
    return c;
  }, [records]);

  const catData = useMemo(() => {
    const m = categoryCounts(records);
    const entries = Object.entries(m).sort((a, b) => b[1] - a[1]);
    return entries.map(([name, population], i) => ({
      name,
      population,
      color: categoryColors[i % categoryColors.length],
      legend: `${name} ${population}`,
    }));
  }, [records]);

  const [mode, setMode] = useState<RankMode>('good');
  const [catMode, setCatMode] = useState<RankMode>('good');
  const [selectedCat, setSelectedCat] = useState<string | null>(null);

  const availableCats = useMemo(() => {
    const m = categoryCounts(records);
    return Object.keys(m).sort((a, b) => m[b] - m[a]);
  }, [records]);

  const activeCat = selectedCat && availableCats.includes(selectedCat) ? selectedCat : availableCats[0] || null;

  const totalRanking = useMemo(() => {
    const arr = records.slice();
    arr.sort((a, b) => (mode === 'good' ? b.stars - a.stars : a.stars - b.stars));
    return arr.slice(0, 30);
  }, [records, mode]);

  const catRanking = useMemo(() => {
    if (!activeCat) return [];
    const arr = records.filter((r) => r.categories.includes(activeCat)).slice();
    arr.sort((a, b) => (catMode === 'good' ? b.stars - a.stars : a.stars - b.stars));
    return arr.slice(0, 30);
  }, [records, activeCat, catMode]);

  const pieWidth = width - 28;

  return (
    <View style={styles.screen}>
      <ScreenHeader title="数据统计" subtitle={`共记录 ${records.length} 份美食`} />

      {loading ? (
        <EmptyState title="统计生成中…" />
      ) : (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 30 }]}
          showsVerticalScrollIndicator={false}
        >
          {/* 数据概览 */}
          <Text style={styles.blockTitle}>数据概览</Text>
          <View style={styles.overview}>
            <View style={styles.totalCard}>
              <Text style={styles.totalNum}>{records.length}</Text>
              <Text style={styles.totalLabel}>份美食</Text>
            </View>
            <View style={styles.levelGrid}>
              {(['yummy', 'ok', 'meh', 'bad'] as const).map((k) => (
                <View key={k} style={styles.levelItem}>
                  <View style={[styles.levelDot, { backgroundColor: ratingMeta[k].color }]} />
                  <Text style={styles.levelName}>{ratingMeta[k].label}</Text>
                  <Text style={styles.levelCount}>{counts[k]}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* 分类占比 */}
          <Text style={styles.blockTitle}>分类占比</Text>
          <View style={styles.chartCard}>
            {catData.length === 0 ? (
              <Text style={styles.chartEmpty}>还没有分类数据</Text>
            ) : (
              <>
                <PieChart
                  data={catData as any}
                  width={pieWidth}
                  height={180}
                  chartConfig={chartConfig}
                  accessor="population"
                  backgroundColor="transparent"
                  paddingLeft={String(pieWidth / 2 - 50)}
                  absolute
                />
                <View style={styles.legend}>
                  {catData.map((d) => (
                    <View key={d.name} style={styles.legendItem}>
                      <View style={[styles.legendDot, { backgroundColor: d.color }]} />
                      <Text style={styles.legendText}>{d.legend}</Text>
                    </View>
                  ))}
                </View>
              </>
            )}
          </View>

          {/* 总排行榜 */}
          <Text style={styles.blockTitle}>总排行榜</Text>
          <View style={styles.toggleRow}>
            <Toggle active={mode === 'good'} label="好评榜" onPress={() => setMode('good')} />
            <Toggle active={mode === 'bad'} label="踩雷榜" onPress={() => setMode('bad')} danger={mode === 'bad'} />
          </View>
          {totalRanking.length === 0 ? (
            <EmptyState title="还没有可排行的内容" subtitle="去记录几份美食吧" />
          ) : (
            <RankList items={totalRanking} mode={mode} />
          )}

          {/* 类别排行榜 */}
          <Text style={styles.blockTitle}>类别排行榜</Text>
          {availableCats.length === 0 ? (
            <EmptyState title="暂无分类记录" />
          ) : (
            <>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.catRow}>
                {availableCats.map((c) => (
                  <Chip key={c} label={c} active={c === activeCat} onPress={() => setSelectedCat(c)} />
                ))}
              </ScrollView>
              <View style={styles.toggleRow}>
                <Toggle active={catMode === 'good'} label="好评榜" onPress={() => setCatMode('good')} />
                <Toggle active={catMode === 'bad'} label="踩雷榜" onPress={() => setCatMode('bad')} danger={catMode === 'bad'} />
              </View>
              {catRanking.length === 0 ? (
                <EmptyState title="该分类暂无记录" />
              ) : (
                <RankList items={catRanking} mode={catMode} />
              )}
            </>
          )}
        </ScrollView>
      )}
    </View>
  );
}

function Toggle({
  active,
  label,
  onPress,
  danger,
}: {
  active: boolean;
  label: string;
  onPress: () => void;
  danger?: boolean;
}) {
  const bg = danger ? colors.danger : colors.primary;
  return (
    <TouchableOpacity
      style={[styles.toggle, active && { backgroundColor: bg }]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Text style={[styles.toggleText, active && styles.toggleTextActive]}>{label}</Text>
    </TouchableOpacity>
  );
}

function RankList({ items, mode }: { items: FoodRecord[]; mode: RankMode }) {
  return (
    <View style={styles.rankList}>
      {items.map((r, i) => (
        <View key={r.id} style={styles.rankRow}>
          <View style={[styles.rankNo, i < 3 && styles.rankNoTop]}>
            <Text style={[styles.rankNoText, i < 3 && styles.rankNoTextTop]}>{i + 1}</Text>
          </View>
          <View style={styles.rankBody}>
            <Text style={styles.rankName} numberOfLines={1}>
              {r.name}
            </Text>
            {r.shopName ? <Text style={styles.rankShop}>{r.shopName}</Text> : null}
          </View>
          <RatingStars value={r.stars} size={14} />
        </View>
      ))}
    </View>
  );
}

const chartConfig = {
  backgroundGradientFrom: '#fff',
  backgroundGradientTo: '#fff',
  color: (opacity = 1) => `rgba(46,61,39,${opacity})`,
  labelColor: (opacity = 1) => `rgba(46,61,39,${opacity})`,
  decimalPlaces: 0,
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { flex: 1 },
  content: { padding: 14, gap: 10 },
  blockTitle: { fontSize: 16, fontWeight: '800', color: colors.text, marginTop: 10, marginLeft: 2 },
  overview: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: radius.lg,
    padding: 16,
    gap: 16,
    borderWidth: 1,
    borderColor: colors.divider,
  },
  totalCard: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryUltraLight,
    borderRadius: radius.md,
    paddingVertical: 14,
    paddingHorizontal: 18,
  },
  totalNum: { fontSize: 34, fontWeight: '800', color: colors.primaryDark },
  totalLabel: { fontSize: 13, color: colors.textSecondary, marginTop: 2 },
  levelGrid: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  levelItem: { width: '44%', flexDirection: 'row', alignItems: 'center', gap: 6 },
  levelDot: { width: 12, height: 12, borderRadius: 6 },
  levelName: { fontSize: 13, color: colors.text, flex: 1 },
  levelCount: { fontSize: 15, fontWeight: '800', color: colors.text },
  chartCard: {
    backgroundColor: '#fff',
    borderRadius: radius.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.divider,
  },
  chartEmpty: { textAlign: 'center', color: colors.textSecondary, paddingVertical: 30 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 6 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6, width: '46%' },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendText: { fontSize: 12, color: colors.textSecondary },
  toggleRow: { flexDirection: 'row', gap: 10 },
  toggle: {
    flex: 1,
    backgroundColor: colors.primaryUltraLight,
    borderRadius: radius.pill,
    paddingVertical: 10,
    alignItems: 'center',
  },
  toggleText: { fontSize: 14, fontWeight: '700', color: colors.textSecondary },
  toggleTextActive: { color: '#fff' },
  catRow: { gap: 8, paddingVertical: 4 },
  rankList: { backgroundColor: '#fff', borderRadius: radius.lg, padding: 8, gap: 4, borderWidth: 1, borderColor: colors.divider },
  rankRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, paddingHorizontal: 8 },
  rankNo: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankNoTop: { backgroundColor: colors.primary },
  rankNoText: { fontSize: 13, fontWeight: '800', color: colors.textSecondary },
  rankNoTextTop: { color: '#fff' },
  rankBody: { flex: 1 },
  rankName: { fontSize: 15, fontWeight: '700', color: colors.text },
  rankShop: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
});
