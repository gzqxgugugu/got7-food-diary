import React, { useState } from 'react';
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
import { loginLocal, Account, setAccount } from '../services/authService';
import { supabaseConfigured, getSupabaseClient } from '../services/sync/supabaseAdapter';
import { useNavigation } from '@react-navigation/native';

export function LoginScreen() {
  const toast = useToast();
  const nav = useNavigation<any>();
  const { syncNow, refresh } = useAppData();
  const insets = useSafeAreaInsets();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const useCloud = supabaseConfigured();

  const submit = async () => {
    if (busy) return;
    if (!email.trim() || !password) {
      toast.show('请输入邮箱和密码', 'error');
      return;
    }
    setBusy(true);
    try {
      if (useCloud) {
        const client = getSupabaseClient();
        if (!client) throw new Error('Supabase 未配置');
        let { error } = await client.auth.signInWithPassword({ email: email.trim(), password });
        if (error && /Invalid login credentials/i.test(error.message)) {
          // 自动注册
          const signUp = await client.auth.signUp({ email: email.trim(), password });
          if (signUp.error) throw signUp.error;
          const signIn2 = await client.auth.signInWithPassword({ email: email.trim(), password });
          if (signIn2.error) throw signIn2.error;
        } else if (error) {
          throw error;
        }
        const account: Account = { email: email.trim(), provider: 'supabase' };
        await setAccount(account);
        toast.show('登录成功', 'success');
      } else {
        const account = await loginLocal(email.trim());
        toast.show('已登录（本地模式）', 'success');
        void account;
      }
      await refresh();
      await syncNow();
      nav.goBack();
    } catch (e) {
      toast.show('登录失败：' + (e as Error).message, 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.screen}>
      <ScreenHeader title="账号登录" showBack />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 30 }]}>
          <View style={styles.hero}>
            <View style={styles.heroMark}>
              <BirdMark size={44} color={colors.primary} />
            </View>
            <Text style={styles.heroTitle}>欢迎回来 🐤</Text>
            <Text style={styles.heroSub}>
              {useCloud ? '登录云端账号，换手机也能拉回全部美食记录' : '本地模式：记录保存在本机，可开启本地备份'}
            </Text>
          </View>

          <View style={styles.form}>
            <Text style={styles.label}>邮箱</Text>
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              placeholder="you@example.com"
              placeholderTextColor={colors.textSecondary}
              autoCapitalize="none"
              keyboardType="email-address"
            />
            <Text style={styles.label}>密码</Text>
            <TextInput
              style={styles.input}
              value={password}
              onChangeText={setPassword}
              placeholder="至少 6 位"
              placeholderTextColor={colors.textSecondary}
              secureTextEntry
            />
            <TouchableOpacity
              style={[styles.submit, busy && styles.submitDisabled]}
              onPress={submit}
              disabled={busy}
              activeOpacity={0.85}
            >
              <Text style={styles.submitText}>{busy ? '处理中…' : '登录 / 注册'}</Text>
            </TouchableOpacity>
          </View>

          {!useCloud ? (
            <View style={styles.tip}>
              <Icon name="bird" size={16} color={colors.primary} />
              <Text style={styles.tipText}>
                未配置云端：在 app.json 的 extra 填入 Supabase 地址即可开启跨设备同步
              </Text>
            </View>
          ) : null}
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
