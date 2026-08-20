import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius } from '../theme/theme';
import { ScreenHeader } from '../components/ScreenHeader';
import { Icon } from '../components/Icon';
import { BirdMark } from '../theme/Got7Logo';
import { useToast } from '../context/ToastContext';
import { useAppData } from '../context/AppDataContext';
import { getAccount, setNickname } from '../services/authService';
import { supabaseConfigured } from '../services/sync/supabaseAdapter';
import { useNavigation } from '@react-navigation/native';

export function LoginScreen() {
  const toast = useToast();
  const nav = useNavigation<any>();
  const { syncNow, refresh } = useAppData();
  const insets = useSafeAreaInsets();

  const [nickname, setNicknameState] = useState('');
  const [busy, setBusy] = useState(false);
  const useCloud = supabaseConfigured();

  useEffect(() => {
    (async () => {
      const acc = await getAccount();
      if (acc) setNicknameState(acc.nickname);
    })();
  }, []);

  const submit = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const account = await setNickname(nickname, useCloud ? 'supabase' : 'local');
      toast.show('昵称已保存：' + account.nickname, 'success');
      await refresh();
      await syncNow();
      nav.goBack();
    } catch (e) {
      toast.show('保存失败：' + (e as Error).message, 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.screen}>
      <ScreenHeader title="设置昵称" showBack />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 30 }]}>
          <View style={styles.hero}>
            <View style={styles.heroMark}>
              <BirdMark size={44} color={colors.primary} />
            </View>
            <Text style={styles.heroTitle}>给自己起个名 🐤</Text>
            <Text style={styles.heroSub}>
              昵称只用来标注「是谁记录的」，所有美食记录对全员可见，不参与账号隔离。
            </Text>
          </View>

          <View style={styles.form}>
            <Text style={styles.label}>昵称</Text>
            <TextInput
              style={styles.input}
              value={nickname}
              onChangeText={setNicknameState}
              placeholder="例如：小七 / 阿 J"
              placeholderTextColor={colors.textSecondary}
              maxLength={20}
              autoFocus
            />
            <TouchableOpacity
              style={[styles.submit, busy && styles.submitDisabled]}
              onPress={submit}
              disabled={busy}
              activeOpacity={0.85}
            >
              <Text style={styles.submitText}>{busy ? '保存中…' : '保存昵称'}</Text>
            </TouchableOpacity>
          </View>

          {!useCloud ? (
            <View style={styles.tip}>
              <Icon name="bird" size={16} color={colors.primary} />
              <Text style={styles.tipText}>
                尚未配置云端共享：在 app.json 的 extra 填入 Supabase 地址后，记录即可跨设备全员可见。
              </Text>
            </View>
          ) : (
            <View style={styles.tip}>
              <Icon name="sync" size={16} color={colors.primary} />
              <Text style={styles.tipText}>已开启云端共享：你记录的美食会与大家实时同步。</Text>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 18, gap: 8 },
  hero: { alignItems: 'center', paddingVertical: 18 },
  heroMark: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: colors.primaryUltraLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  heroTitle: { fontSize: 22, fontWeight: '800', color: colors.text },
  heroSub: {
    fontSize: 13.5,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
    paddingHorizontal: 20,
  },
  form: { gap: 8, marginTop: 8 },
  label: { fontSize: 13, fontWeight: '700', color: colors.primaryDark, marginLeft: 2, marginTop: 8 },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: colors.text,
  },
  submit: {
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 14,
    shadowColor: colors.primaryDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  submitDisabled: { opacity: 0.6 },
  submitText: { color: '#fff', fontSize: 16, fontWeight: '800' },
  tip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.primaryUltraLight,
    borderRadius: radius.md,
    padding: 12,
    marginTop: 16,
  },
  tipText: { flex: 1, fontSize: 12.5, color: colors.primaryDark, lineHeight: 18 },
});
