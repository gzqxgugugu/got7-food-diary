import React, { useEffect, useState } from 'react';
import { Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors, radius } from '../theme/theme';
import { BirdMark } from '../theme/Got7Logo';
import {
  AppUpdateInfo,
  checkAppUpdate,
  cleanupDownloadedApk,
  downloadAndInstallApk,
} from '../services/updateService';
import { Icon } from './Icon';

// App 内更新：启动后静默检查远程版本配置，有新版则弹窗。
// 点「立即更新」后由 App 自己下载 APK 并显示进度，下载完直接调起系统安装器，
// 不跳浏览器、不需要用户去文件管理器里手动找安装包。
export function InAppUpdate() {
  const [info, setInfo] = useState<AppUpdateInfo | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');

  useEffect(() => {
    // 启动时清掉上一次残留的安装包，避免长期占用空间
    cleanupDownloadedApk();
    let alive = true;
    checkAppUpdate()
      .then((u) => {
        if (alive && u) setInfo(u);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  if (!info) return null;

  const close = () => {
    if (info.force || downloading) return;
    setInfo(null);
  };

  const startUpdate = async () => {
    setError('');
    setDownloading(true);
    setProgress(0);
    try {
      await downloadAndInstallApk(info.apkUrl, setProgress);
      // 已调起系统安装器，收起弹窗让用户完成安装
      setDownloading(false);
      setInfo(null);
    } catch (e: any) {
      setDownloading(false);
      setProgress(0);
      setError(e?.message || '下载失败，请检查网络后重试');
    }
  };

  return (
    <Modal visible transparent animationType="fade">
      <TouchableOpacity style={styles.overlay} onPress={close} activeOpacity={1}>
        <View style={styles.box}>
          <View style={styles.head}>
            <View style={styles.mark}>
              <BirdMark size={30} color="#fff" />
            </View>
            <Text style={styles.title}>发现新版本 v{info.version}</Text>
          </View>

          {info.notes ? <Text style={styles.notes}>{info.notes}</Text> : null}

          {downloading ? (
            <View style={styles.progressWrap}>
              <View style={styles.progressTrack}>
                <View style={[styles.progressFill, { width: `${Math.max(progress, 3)}%` }]} />
              </View>
              <Text style={styles.progressText}>
                {progress >= 100 ? '下载完成，正在打开安装器…' : `正在下载 ${progress}%`}
              </Text>
            </View>
          ) : (
            <TouchableOpacity style={styles.updateBtn} onPress={startUpdate} activeOpacity={0.85}>
              <Icon name="sync" size={18} color="#fff" />
              <Text style={styles.updateText}>{error ? '重新下载' : '立即更新'}</Text>
            </TouchableOpacity>
          )}

          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          {info.force ? (
            <Text style={styles.forceTip}>该版本需更新后才能继续使用</Text>
          ) : downloading ? null : (
            <TouchableOpacity style={styles.laterBtn} onPress={close}>
              <Text style={styles.laterText}>稍后再说</Text>
            </TouchableOpacity>
          )}
        </View>
      </TouchableOpacity>
    </Modal>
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
  head: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  mark: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { flex: 1, fontSize: 18, fontWeight: '800', color: colors.text },
  notes: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 21,
    marginBottom: 16,
  },
  updateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    paddingVertical: 14,
    shadowColor: colors.primaryDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  updateText: { color: '#fff', fontSize: 16, fontWeight: '800' },
  progressWrap: { paddingVertical: 4 },
  progressTrack: {
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.border,
    overflow: 'hidden',
  },
  progressFill: {
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.primary,
  },
  progressText: {
    marginTop: 10,
    textAlign: 'center',
    fontSize: 13,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  errorText: {
    marginTop: 10,
    textAlign: 'center',
    fontSize: 12,
    color: '#C0392B',
  },
  laterBtn: { alignItems: 'center', paddingVertical: 14 },
  laterText: { fontSize: 14, color: colors.textSecondary, fontWeight: '600' },
  forceTip: { textAlign: 'center', fontSize: 12, color: colors.primaryDark, marginTop: 12 },
});
