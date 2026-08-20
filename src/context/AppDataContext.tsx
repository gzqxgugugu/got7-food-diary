import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { FoodRecord, SyncState } from '../types';
import {
  insertRecord,
  listRecords,
  updateRecord as dbUpdate,
  softDeleteRecord,
  getRecordById,
} from '../database/database';
import { levelFromStars } from '../services/ratingService';
import { uid } from '../utils/format';
import { performSync } from '../services/sync/syncEngine';
import {
  getAutoSync,
  getLastSyncAt,
  setAutoSync as persistAutoSync,
  setLastSyncAt,
} from '../services/settingsService';
import { getAccount } from '../services/authService';
import { useToast } from './ToastContext';

export interface RecordInput {
  name: string;
  stars: number;
  categories: string[];
  images: string[];
  shopName: string;
  shopAddress: string;
  product: string;
  review: string;
  note: string;
  eatenAt: string;
}

interface AppData {
  records: FoodRecord[];
  loading: boolean;
  refresh: () => Promise<void>;
  addRecord: (input: RecordInput) => Promise<FoodRecord>;
  updateRecord: (id: string, input: RecordInput) => Promise<FoodRecord | null>;
  removeRecord: (id: string) => Promise<void>;
  getRecord: (id: string) => FoodRecord | undefined;
  syncState: SyncState;
  syncNow: () => Promise<void>;
  setAutoSync: (v: boolean) => Promise<void>;
}

const Ctx = createContext<AppData | null>(null);

export function useAppData(): AppData {
  const c = useContext(Ctx);
  if (!c) throw new Error('useAppData must be used within AppDataProvider');
  return c;
}

export function AppDataProvider({ children }: { children: React.ReactNode }) {
  const toast = useToast();
  const [records, setRecords] = useState<FoodRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncState, setSyncState] = useState<SyncState>({
    status: 'idle',
    lastSyncedAt: null,
    autoSync: true,
  });

  const refresh = useCallback(async () => {
    const list = await listRecords();
    setRecords(list);
  }, []);

  const runSync = useCallback(
    async (showToast = true) => {
      setSyncState((s) => ({ ...s, status: 'syncing' }));
      const res = await performSync();
      if (res.ok) {
        const ts = Date.now();
        await setLastSyncAt(ts);
        setSyncState((s) => ({
          ...s,
          status: 'success',
          lastSyncedAt: ts,
          message: res.message,
        }));
        if (showToast) toast.show(res.message, 'success');
      } else {
        setSyncState((s) => ({ ...s, status: 'error', message: res.message }));
        if (showToast) toast.show('同步失败：' + res.message, 'error');
      }
    },
    [toast]
  );

  // 初始化：加载设置 + 数据
  useEffect(() => {
    (async () => {
      const [auto, last] = await Promise.all([getAutoSync(), getLastSyncAt()]);
      setSyncState((s) => ({ ...s, autoSync: auto, lastSyncedAt: last }));
      await refresh();
      setLoading(false);
      // 启动后若曾登录且开启自动同步，尝试一次后台同步
      if (auto) {
        runSync(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const addRecord = useCallback(
    async (input: RecordInput): Promise<FoodRecord> => {
      const now = Date.now();
      const acc = await getAccount();
      const creator = acc?.nickname || '匿名吃货';
      const rec: FoodRecord = {
        id: uid(),
        name: input.name.trim(),
        stars: input.stars,
        ratingLevel: levelFromStars(input.stars),
        categories: input.categories,
        images: input.images,
        shopName: input.shopName,
        shopAddress: input.shopAddress,
        product: input.product,
        review: input.review,
        note: input.note,
        eatenAt: input.eatenAt,
        createdBy: creator,
        createdAt: now,
        updatedAt: now,
        syncStatus: 'pending',
        deletedAt: null,
      };
      await insertRecord(rec);
      await refresh();
      if (syncState.autoSync) await runSync(false);
      return rec;
    },
    [refresh, runSync, syncState.autoSync]
  );

  const updateRecord = useCallback(
    async (id: string, input: RecordInput): Promise<FoodRecord | null> => {
      const existing = await getRecordById(id);
      if (!existing) return null;
      const now = Date.now();
      const rec: FoodRecord = {
        ...existing,
        name: input.name.trim(),
        stars: input.stars,
        ratingLevel: levelFromStars(input.stars),
        categories: input.categories,
        images: input.images,
        shopName: input.shopName,
        shopAddress: input.shopAddress,
        product: input.product,
        review: input.review,
        note: input.note,
        eatenAt: input.eatenAt,
        updatedAt: now,
        syncStatus: 'pending',
      };
      await dbUpdate(rec);
      await refresh();
      if (syncState.autoSync) await runSync(false);
      return rec;
    },
    [refresh, runSync, syncState.autoSync]
  );

  const removeRecord = useCallback(
    async (id: string) => {
      await softDeleteRecord(id, Date.now());
      await refresh();
      if (syncState.autoSync) await runSync(false);
    },
    [refresh, runSync, syncState.autoSync]
  );

  const getRecord = useCallback(
    (id: string) => records.find((r) => r.id === id),
    [records]
  );

  const syncNow = useCallback(async () => {
    await runSync(true);
  }, [runSync]);

  const setAutoSync = useCallback(async (v: boolean) => {
    await persistAutoSync(v);
    setSyncState((s) => ({ ...s, autoSync: v }));
    if (v) await runSync(false);
  }, [runSync]);

  return (
    <Ctx.Provider
      value={{
        records,
        loading,
        refresh,
        addRecord,
        updateRecord,
        removeRecord,
        getRecord,
        syncState,
        syncNow,
        setAutoSync,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}
