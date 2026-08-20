import * as SecureStore from 'expo-secure-store';

// 登录仅用于「标识是谁记录的」，不做账号隔离。
// 所有美食记录对全员可见（云端为公共表），昵称只作为 createdBy 写入每条记录。
export interface Account {
  nickname: string;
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

// 设置/修改昵称（本地持久化）。nickname 为空时回退为「匿名吃货」
export async function setNickname(nickname: string, provider: 'local' | 'supabase' = 'local'): Promise<Account> {
  const name = nickname.trim() || '匿名吃货';
  const account: Account = { nickname: name, provider };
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

// 延迟类型避免循环依赖
import type { FoodRecord } from '../types';
