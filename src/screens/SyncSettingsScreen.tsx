import React, { useEffect, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius } from '../theme/theme';
import { ScreenHeader } from '../components/ScreenHeader';
import { Icon } from '../components/Icon';
import { useAppData } from '../context/AppDataContext';
import { useToast } from '../context/ToastContext';
import { supabaseConfigured } from '../services/sync/supabaseAdapter';
import { getCloudProviderPref, CloudProvider } from '../services/settingsService';
import { formatDateTime } from '../utils/format';

export function SyncSettingsScreen() {
  const { syncState, syncNow, setAutoSync } = useAppData();
  const toast = useToast();
  const insets = useSafeAreaInsets();
  const [cloud] = useState(supabaseConfigured() ? 'supabase' : 'local');
  const [pref, setPref] = useState<CloudProvider>('auto');

  useEffect(() => {
    getCloudProviderPref().then(setPref);
  }, []);

  const statusColor =
    syncState.status === 'error'
      ? colors.danger
      : syncState.status === 'success' || syncState.status === 'idle'
      ? colors.success
      : colors.warning;

  return (
    <View style={styles.screen}>
      <ScreenHeader title="云端同步设置" showBack />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 30 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* 状态卡 */}
        <View style={styles.statusCard}>
          <Icon name="sync" size={22} color={statusColor} />
          <View style={styles.statusText}>
            <Text style={styles.statusTitle}>
              {syncState.status === 'syncing'
                ? '正在同步…'
                : syncState.status === 'error'
                ? '同步失败'
                : syncState.status === 'success'
                ? '同步成功'
                : '当前未同步'}
            </Text>
            <Text style={styles.statusSub}>
              {syncState.lastSyncedAt ? `上次同步：${formatDateTime(syncState.lastSyncedAt)}` : '还没有同步记录'}
            </Text>
          </View>
        </View>

        {/* 自动同步 */}
        <View style={styles.card}>
          <View style={styles.cardRow}>
            <View style={styles.cardLabel}>
              <Text style={styles.cardTitle}>自动同步</Text>
              <Text style={styles.cardDesc}>新增 / 修改 / 删除记录实时上传云端</Text>
            </View>
            <TouchableOpacity
              style={[styles.switch, syncState.autoSync && styles.switchOn]}
              onPress={() => setAutoSync(!syncState.autoSync)}
              activeOpacity={0.8}
            >
              <View style={[styles.knob, syncState.autoSync && styles.knobOn]} />
            </TouchableOpacity>
          </View>
        </View>

        {/* 手动同步 */}
        <TouchableOpacity
          style={[styles.syncBtn, syncState.status === 'syncing' && styles.syncBtnDisabled]}
          onPress={() => syncNow()}
          disabled={syncState.status === 'syncing'}
          activeOpacity={0.85}
        >
          <Icon name="sync" size={18} color="#fff" />
          <Text style={styles.syncBtnText}>
            {syncState.status === 'syncing' ? '同步中…' : '立即同步'}
          </Text>
        </TouchableOpacity>

        <View style={styles.info}>
          <InfoLine label="云端方式" value={cloud === 'supabase' ? 'Supabase 云端' : '本地备份（本机）'} />
          <InfoLine label="同步策略" value={pref === 'auto' ? '自动（优先云端）' : pref === 'supabase' ? '仅云端' : '仅本地'} />
          <InfoLine label="离线使用" value="支持，联网后自动同步" />
        </View>

        <View style={styles.tip}>
          <Icon name="bird" size={16} color={colors.primary} />
          <Text style={styles.tipText}>
            开启自动同步后，新增/修改/删除都会实时上传。换手机登录同一账号即可拉回全部美食记录。
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

function InfoLine({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoLine}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { flex: 1 },
  content: { padding: 14, gap: 14 },
  statusCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#fff',
    borderRadius: radius.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.divider,
  },
  statusText: { flex: 1 },
  statusTitle: { fontSize: 16, fontWeight: '800', color: colors.text },
  statusSub: { fontSize: 12.5, color: colors.textSecondary, marginTop: 3 },
  card: {
    backgroundColor: '#fff',
    borderRadius: radius.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.divider,
  },
  cardRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cardLabel: { flex: 1, marginRight: 12 },
  cardTitle: { fontSize: 15, fontWeight: '700', color: colors.text },
  cardDesc: { fontSize: 12.5, color: colors.textSecondary, marginTop: 3 },
  switch: {
    width: 50,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.border,
    padding: 3,
    justifyContent: 'center',
  },
  switchOn: { backgroundColor: colors.primary, alignItems: 'flex-end' },
  knob: { width: 24, height: 24, borderRadius: 12, backgroundColor: '#fff' },
  knobOn: { backgroundColor: '#fff' },
  syncBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    paddingVertical: 15,
    shadowColor: colors.primaryDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  syncBtnDisabled: { opacity: 0.6 },
  syncBtnText: { color: '#fff', fontSize: 16, fontWeight: '800' },
  info: {
    backgroundColor: '#fff',
    borderRadius: radius.lg,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: colors.divider,
  },
  infoLine: { flexDirection: 'row', justifyContent: 'space-between' },
  infoLabel: { fontSize: 14, color: colors.textSecondary },
  infoValue: { fontSize: 14, fontWeight: '700', color: colors.text },
  tip: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: colors.primaryUltraLight,
    borderRadius: radius.md,
    padding: 12,
  },
  tipText: { flex: 1, fontSize: 12.5, color: colors.primaryDark, lineHeight: 18 },
});
