import React, { useEffect, useState } from 'react';
import { Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors, radius } from '../theme/theme';
import { BirdMark } from '../theme/Got7Logo';
import { AppUpdateInfo, checkAppUpdate, openUpdateUrl } from '../services/updateService';
import { Icon } from './Icon';

// App 内更新检查：启动后静默拉取远程版本配置，有新版则弹窗，
// 点「立即更新」直接跳转到下载地址（不再依赖聊天发链接）。
export function InAppUpdate() {
  const [info, setInfo] = useState<AppUpdateInfo | null>(null);

  useEffect(() => {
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
    if (info.force) return;
    setInfo(null);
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

          <TouchableOpacity
            style={styles.updateBtn}
            onPress={() => openUpdateUrl(info.apkUrl)}
            activeOpacity={0.85}
          >
            <Icon name="sync" size={18} color="#fff" />
            <Text style={styles.updateText}>立即更新</Text>
          </TouchableOpacity>

          {info.force ? (
            <Text style={styles.forceTip}>该版本需更新后才能继续使用</Text>
          ) : (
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
  laterBtn: { alignItems: 'center', paddingVertical: 14 },
  laterText: { fontSize: 14, color: colors.textSecondary, fontWeight: '600' },
  forceTip: { textAlign: 'center', fontSize: 12, color: colors.primaryDark, marginTop: 12 },
});
