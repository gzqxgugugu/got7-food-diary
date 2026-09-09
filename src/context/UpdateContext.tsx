import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Alert, Modal, StyleSheet, Text, View } from 'react-native';
import { colors, radius } from '../theme/theme';
import { BirdMark } from '../theme/Got7Logo';
import {
  AppUpdateInfo,
  checkAppUpdate,
  cleanupDownloadedApk,
  currentVersion,
  downloadAndInstallApk,
} from '../services/updateService';

// 更新策略（对齐 GOT7小灶）：启动只做静默检查，不弹窗打扰用户。
// 有新版本时只在「我的」页显示红点，用户自己点「检查更新」才下载安装。
// 唯一例外：update.json 里 force=true 的版本会立刻弹窗，用于强制升级。
interface UpdateContextValue {
  available: AppUpdateInfo | null;
  checking: boolean;
  version: string;
  checkNow: () => Promise<void>;
}

const UpdateContext = createContext<UpdateContextValue | null>(null);

export function useUpdate(): UpdateContextValue {
  const ctx = useContext(UpdateContext);
  if (!ctx) throw new Error('useUpdate 必须在 UpdateProvider 内使用');
  return ctx;
}

export function UpdateProvider({ children }: { children: React.ReactNode }) {
  const [available, setAvailable] = useState<AppUpdateInfo | null>(null);
  const [checking, setChecking] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [progress, setProgress] = useState(0);

  const runUpdate = useCallback(async (info: AppUpdateInfo) => {
    setDownloading(true);
    setProgress(0);
    try {
      await downloadAndInstallApk(info.apkUrl, setProgress, info.page);
      setDownloading(false);
    } catch (e: any) {
      setDownloading(false);
      setProgress(0);
      Alert.alert('更新失败', e?.message || '下载失败，请检查网络后重试');
    }
  }, []);

  const confirmAndUpdate = useCallback(
    (info: AppUpdateInfo) => {
      Alert.alert(
        '发现新版本',
        `v${info.version} 已发布${info.notes ? '\n\n' + info.notes : ''}\n\n（记录都存在本机，更新后不丢失）`,
        [
          ...(info.force ? [] : [{ text: '稍后再说', style: 'cancel' as const }]),
          { text: '立即更新', onPress: () => runUpdate(info) },
        ]
      );
    },
    [runUpdate]
  );

  // 启动静默检查：只记住结果；只有强制更新才立即弹窗
  useEffect(() => {
    cleanupDownloadedApk();
    checkAppUpdate()
      .then((u) => {
        setAvailable(u);
        if (u?.force) confirmAndUpdate(u);
      })
      .catch(() => {});
  }, [confirmAndUpdate]);

  // 用户在「我的」页手动点「检查更新」
  const checkNow = useCallback(async () => {
    setChecking(true);
    try {
      const u = await checkAppUpdate();
      setAvailable(u);
      if (u) confirmAndUpdate(u);
      else Alert.alert('已是最新版本', `当前版本 v${currentVersion()}`);
    } catch {
      Alert.alert('检查失败', '请稍后重试');
    } finally {
      setChecking(false);
    }
  }, [confirmAndUpdate]);

  const value = useMemo(
    () => ({ available, checking, version: currentVersion(), checkNow }),
    [available, checking, checkNow]
  );

  return (
    <UpdateContext.Provider value={value}>
      {children}
      <Modal visible={downloading} transparent animationType="fade">
        <View style={styles.overlay}>
          <View style={styles.box}>
            <View style={styles.head}>
              <View style={styles.mark}>
                <BirdMark size={30} color="#fff" />
              </View>
              <Text style={styles.title}>正在更新</Text>
            </View>
            <View style={styles.track}>
              <View style={[styles.fill, { width: `${Math.max(progress, 3)}%` }]} />
            </View>
            <Text style={styles.progressText}>
              {progress >= 100 ? '下载完成，正在打开安装器…' : `正在下载 ${progress}%`}
            </Text>
          </View>
        </View>
      </Modal>
    </UpdateContext.Provider>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 34,
  },
  box: {
    backgroundColor: '#fff',
    borderRadius: radius.lg,
    padding: 22,
    width: '100%',
    maxWidth: 340,
  },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 },
  mark: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { flex: 1, fontSize: 18, fontWeight: '800', color: colors.text },
  track: {
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.border,
    overflow: 'hidden',
  },
  fill: { height: 10, borderRadius: 5, backgroundColor: colors.primary },
  progressText: {
    marginTop: 12,
    textAlign: 'center',
    fontSize: 13,
    color: colors.textSecondary,
    fontWeight: '600',
  },
});
