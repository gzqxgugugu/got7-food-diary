import AsyncStorage from '@react-native-async-storage/async-storage';
import { SyncState } from '../types';

const KEY_AUTO_SYNC = 'got7.autosync';
const KEY_LAST_SYNC = 'got7.lastsync';
const KEY_CLOUD = 'got7.cloud';

export type CloudProvider = 'auto' | 'local' | 'supabase';

export async function getAutoSync(): Promise<boolean> {
  const v = await AsyncStorage.getItem(KEY_AUTO_SYNC);
  return v === null ? true : v === '1';
}

export async function setAutoSync(v: boolean): Promise<void> {
  await AsyncStorage.setItem(KEY_AUTO_SYNC, v ? '1' : '0');
}

export async function getLastSyncAt(): Promise<number | null> {
  const v = await AsyncStorage.getItem(KEY_LAST_SYNC);
  return v ? Number(v) : null;
}

export async function setLastSyncAt(ts: number): Promise<void> {
  await AsyncStorage.setItem(KEY_LAST_SYNC, String(ts));
}

export async function getCloudProviderPref(): Promise<CloudProvider> {
  const v = await AsyncStorage.getItem(KEY_CLOUD);
  return (v as CloudProvider) || 'auto';
}

export async function setCloudProviderPref(p: CloudProvider): Promise<void> {
  await AsyncStorage.setItem(KEY_CLOUD, p);
}

export function emptySyncState(): SyncState {
  return { status: 'idle', lastSyncedAt: null, autoSync: true };
}
