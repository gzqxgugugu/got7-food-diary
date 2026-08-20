import { FoodRecord } from '../../types';
import { getAllRecordsForSync, mergeRecords, markAllSynced } from '../../database/database';
import { CloudPort } from '../authService';
import { getCloudProviderPref } from '../settingsService';
import { LocalCloudAdapter } from './localCloudAdapter';
import { SupabaseCloudAdapter, supabaseConfigured } from './supabaseAdapter';

export async function pickAdapter(): Promise<CloudPort> {
  const pref = await getCloudProviderPref();
  if (pref === 'supabase') {
    return supabaseConfigured() ? new SupabaseCloudAdapter() : new LocalCloudAdapter();
  }
  if (pref === 'local') return new LocalCloudAdapter();
  // auto：优先 Supabase（已配置且已登录），否则本地备份
  if (supabaseConfigured()) {
    const { getAccount } = await import('../authService');
    const acc = await getAccount();
    if (acc && acc.provider === 'supabase') return new SupabaseCloudAdapter();
  }
  return new LocalCloudAdapter();
}

export interface SyncResult {
  ok: boolean;
  message: string;
  provider: 'local' | 'supabase';
}

export async function performSync(): Promise<SyncResult> {
  try {
    const adapter = await pickAdapter();
    const local = await getAllRecordsForSync();
    await adapter.push(local);
    const remote = await adapter.pull();
    await mergeRecords(remote);
    await markAllSynced();
    return {
      ok: true,
      message: adapter.kind === 'supabase' ? '同步成功' : '已保存到本地备份',
      provider: adapter.kind,
    };
  } catch (e) {
    return {
      ok: false,
      message: (e as Error)?.message || '同步失败',
      provider: 'local',
    };
  }
}
