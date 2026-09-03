import React, { useEffect, useState } from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius } from '../theme/theme';
import { ScreenHeader } from '../components/ScreenHeader';
import { Icon, IconName } from '../components/Icon';
import { BirdMark, Got7Wordmark } from '../theme/Got7Logo';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useAppData } from '../context/AppDataContext';
import { useToast } from '../context/ToastContext';
import { useUpdate } from '../context/UpdateContext';
import { getAccount, logout, Account } from '../services/authService';
import { clearLocalDatabase } from '../database/database';
import { clearAllImages } from '../services/imageService';
import { exportCSV, shareCSV } from '../services/csvService';
import { formatDateTime } from '../utils/format';
import { useNavigation, useFocusEffect } from '@react-navigation/native';

export function ProfileScreen() {
  const { records, refresh, syncState } = useAppData();
  const toast = useToast();
  const nav = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const { available, checking, checkNow, version } = useUpdate();

  const [account, setAccount] = useState<Account | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [about, setAbout] = useState(false);

  useFocusEffect(
    React.useCallback(() => {
      let active = true;
      getAccount().then((acc) => {
        if (active) setAccount(acc);
      });
      return () => {
        active = false;
      };
    }, [])
  );

  const handleLogout = async () => {
    await logout();
    setAccount(null);
    toast.show('已退出登录', 'info');
  };

  const handleExport = async () => {
    if (records.length === 0) {
      toast.show('还没有记录可导出', 'info');
      return;
    }
    try {
      const uri = await exportCSV(records);
      await shareCSV(uri);
    } catch (e) {
      toast.show('导出失败：' + (e as Error).message, 'error');
    }
  };

  const handleClear = async () => {
    setConfirmClear(false);
    await clearLocalDatabase();
    await clearAllImages();
    await refresh();
    toast.show('本地缓存已清除', 'success');
  };

  return (
    <View style={styles.screen}>
      <ScreenHeader title="我的" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 30 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* 账号卡片 */}
        <TouchableOpacity
          style={styles.accountCard}
          onPress={() => nav.navigate('Login')}
          activeOpacity={0.9}
        >
          <View style={styles.avatar}>
            <BirdMark size={36} color="#fff" />
          </View>
          <View style={styles.accountInfo}>
            {account ? (
              <>
                <Text style={styles.accountName}>{account.nickname}</Text>
                <Text style={styles.accountSub}>
                  {account.provider === 'supabase' ? '云端共享 · 已同步昵称' : '本地 · 已设置昵称'}
                </Text>
              </>
            ) : (
              <>
                <Text style={styles.accountName}>未设置昵称</Text>
                <Text style={styles.accountSub}>点击设置昵称（仅用于标注记录人）</Text>
              </>
            )}
          </View>
          <Icon name="chevron-left" size={20} color={colors.textSecondary} />
        </TouchableOpacity>

        {/* 同步状态 */}
        <View style={styles.syncStatus}>
          <Icon
            name="sync"
            size={18}
            color={syncState.status === 'error' ? colors.danger : colors.primary}
          />
          <Text style={styles.syncStatusText}>
            {syncState.status === 'syncing'
              ? '同步中…'
              : syncState.status === 'error'
              ? '同步失败'
              : syncState.status === 'success'
              ? `同步成功 · ${syncState.lastSyncedAt ? formatDateTime(syncState.lastSyncedAt) : ''}`
              : syncState.lastSyncedAt
              ? `上次同步 ${formatDateTime(syncState.lastSyncedAt)}`
              : '尚未同步'}
          </Text>
        </View>

        <Group>
          <Row
            icon="sync"
            label={
              available ? `有新版本 v${available.version}` : checking ? '正在检查…' : '检查更新'
            }
            badge={!!available}
            onPress={checkNow}
          />
          <Row icon="settings" label="云端同步设置" onPress={() => nav.navigate('SyncSettings')} />
          <Row icon="export" label="导出全部记录 (CSV)" onPress={handleExport} />
          <Row icon="trash" label="清除本地缓存" danger onPress={() => setConfirmClear(true)} />
          <Row icon="bird" label="关于 GOT7食记" onPress={() => setAbout(true)} />
        </Group>

        {account ? (
          <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout} activeOpacity={0.8}>
            <Icon name="logout" size={18} color={colors.danger} />
            <Text style={styles.logoutText}>退出登录</Text>
          </TouchableOpacity>
        ) : null}

        <View style={styles.footer}>
          <Got7Wordmark size={18} color={colors.textSecondary} />
          <Text style={styles.footerText}>个人美食记录工具 · v{version}</Text>
        </View>
      </ScrollView>

      <ConfirmDialog
        visible={confirmClear}
        title="清除本地缓存？"
        message="将删除本机全部美食记录与图片，且无法恢复。云端有备份时重登可拉回。"
        danger
        confirmText="清除"
        onConfirm={handleClear}
        onCancel={() => setConfirmClear(false)}
      />

      <Modal visible={about} transparent animationType="fade" onRequestClose={() => setAbout(false)}>
        <TouchableOpacity style={styles.aboutOverlay} onPress={() => setAbout(false)} activeOpacity={1}>
          <View style={styles.aboutBox}>
            <BirdMark size={48} color={colors.primary} />
            <Text style={styles.aboutTitle}>GOT7食记</Text>
            <Text style={styles.aboutText}>
              一款以 GOT7 草绿主题打造的个人美食吃喝记录工具。记录每一份好吃/难吃，留存你的味觉记忆。
            </Text>
            <Text style={styles.aboutSub}>纯个人工具 · 无广告 · 无支付</Text>
            <TouchableOpacity style={styles.aboutClose} onPress={() => setAbout(false)}>
              <Text style={styles.aboutCloseText}>知道了</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

function Group({ children }: { children: React.ReactNode }) {
  return <View style={styles.group}>{children}</View>;
}

function Row({
  icon,
  label,
  onPress,
  danger,
  badge,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
  danger?: boolean;
  badge?: boolean;
}) {
  return (
    <TouchableOpacity style={styles.row} onPress={onPress} activeOpacity={0.7}>
      <View style={[styles.rowIcon, danger && styles.rowIconDanger]}>
        <Icon name={icon} size={18} color={danger ? colors.danger : colors.primary} />
      </View>
      <Text style={[styles.rowLabel, danger && styles.rowLabelDanger]}>{label}</Text>
      {badge ? <View style={styles.dot} /> : null}
      <Icon name="chevron-left" size={18} color={colors.textSecondary} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { flex: 1 },
  content: { padding: 14, gap: 14 },
  accountCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    padding: 18,
    gap: 14,
    shadowColor: colors.primaryDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 5,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  accountInfo: { flex: 1 },
  accountName: { fontSize: 17, fontWeight: '800', color: '#fff' },
  accountSub: { fontSize: 12.5, color: 'rgba(255,255,255,0.85)', marginTop: 3 },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.danger,
    marginRight: 8,
  },
  syncStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#fff',
    borderRadius: radius.md,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: colors.divider,
  },
  syncStatusText: { fontSize: 13, color: colors.text, fontWeight: '600' },
  group: {
    backgroundColor: '#fff',
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.divider,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 15,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  rowIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: colors.primaryUltraLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowIconDanger: { backgroundColor: '#FDECEC' },
  rowLabel: { flex: 1, fontSize: 15, fontWeight: '600', color: colors.text },
  rowLabelDanger: { color: colors.danger },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#fff',
    borderRadius: radius.lg,
    paddingVertical: 15,
    borderWidth: 1,
    borderColor: '#FBD5D5',
  },
  logoutText: { fontSize: 15, fontWeight: '700', color: colors.danger },
  footer: { alignItems: 'center', gap: 6, marginTop: 8 },
  footerText: { fontSize: 12, color: colors.textSecondary },
  aboutOverlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 36,
  },
  aboutBox: {
    backgroundColor: '#fff',
    borderRadius: radius.lg,
    padding: 24,
    width: '100%',
    maxWidth: 340,
    alignItems: 'center',
  },
  aboutTitle: { fontSize: 20, fontWeight: '800', color: colors.text, marginTop: 12 },
  aboutText: {
    marginTop: 12,
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  aboutSub: { marginTop: 10, fontSize: 12, color: colors.primaryDark, fontWeight: '700' },
  aboutClose: {
    marginTop: 18,
    backgroundColor: colors.primary,
    paddingHorizontal: 28,
    paddingVertical: 11,
    borderRadius: radius.pill,
  },
  aboutCloseText: { color: '#fff', fontWeight: '800' },
});
