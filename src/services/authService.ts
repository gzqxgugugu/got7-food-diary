import * as SecureStore from 'expo-secure-store';
import { FoodRecord } from '../types';

export interface Account {
  email: string;
  provider: 'local' | 'supabase';
}

const KEY_ACCOUNT = 'got7.account';

export async function getAccount(): Promise<Account | null> {
  const raw = await SecureStore.getItemAsync(KEY_ACCOUNT);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export async function setAccount(account: Account | null): Promise<void> {
  if (account) {
    await SecureStore.setItemAsync(KEY_ACCOUNT, JSON.stringify(account));
  } else {
    await SecureStore.deleteItemAsync(KEY_ACCOUNT);
  }
}

export async function isLoggedIn(): Promise<boolean> {
  return (await getAccount()) !== null;
}

// 本地模式登录（无后端时也可使用，记录保存在本机）
export async function loginLocal(email: string): Promise<Account> {
  const account: Account = { email, provider: 'local' };
  await setAccount(account);
  return account;
}

export async function logout(): Promise<void> {
  await setAccount(null);
}

// 把本地数据推到“云端”（本地模式时为本地文件，仅作演示/单机备份）
export interface CloudPort {
  kind: 'local' | 'supabase';
  push(records: FoodRecord[]): Promise<void>;
  pull(): Promise<FoodRecord[]>;
}
