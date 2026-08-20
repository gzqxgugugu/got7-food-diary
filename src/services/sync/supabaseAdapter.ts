import Constants from 'expo-constants';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { FoodRecord } from '../../types';
import { CloudPort } from '../authService';
import { decodeCategories, decodeImages, encodeCategories, encodeImages } from '../../utils/format';

interface Row {
  id: string;
  name: string;
  stars: number;
  rating_level: string;
  categories: string;
  images: string;
  shop_name: string | null;
  shop_address: string | null;
  product: string | null;
  review: string | null;
  note: string | null;
  eaten_at: string | null;
  created_by: string | null;
  created_at: number;
  updated_at: number;
  sync_status: string;
  deleted_at: number | null;
}

function toRow(r: FoodRecord): Row {
  return {
    id: r.id,
    name: r.name,
    stars: r.stars,
    rating_level: r.ratingLevel,
    categories: encodeCategories(r.categories),
    images: encodeImages(r.images),
    shop_name: r.shopName || '',
    shop_address: r.shopAddress || '',
    product: r.product || '',
    review: r.review || '',
    note: r.note || '',
    eaten_at: r.eatenAt || '',
    created_by: r.createdBy || '',
    created_at: r.createdAt,
    updated_at: r.updatedAt,
    sync_status: r.syncStatus,
    deleted_at: r.deletedAt ?? null,
  };
}

function fromRow(r: Row): FoodRecord {
  return {
    id: r.id,
    name: r.name,
    stars: r.stars,
    ratingLevel: (r.rating_level as FoodRecord['ratingLevel']) || 'meh',
    categories: decodeCategories(r.categories),
    images: decodeImages(r.images),
    shopName: r.shop_name || '',
    shopAddress: r.shop_address || '',
    product: r.product || '',
    review: r.review || '',
    note: r.note || '',
    eatenAt: r.eaten_at || '',
    createdBy: r.created_by || '',
    createdAt: r.created_at,
    updatedAt: r.updated_at,
    syncStatus: (r.sync_status as FoodRecord['syncStatus']) || 'synced',
    deletedAt: r.deleted_at ?? null,
  };
}

let client: SupabaseClient | null = null;

export function supabaseConfigured(): boolean {
  const url = Constants.expoConfig?.extra?.supabaseUrl as string | undefined;
  const key = Constants.expoConfig?.extra?.supabaseAnonKey as string | undefined;
  return !!url && !!key && url.startsWith('http');
}

export function getSupabaseClient(): SupabaseClient | null {
  if (!supabaseConfigured()) return null;
  if (!client) {
    const url = Constants.expoConfig?.extra?.supabaseUrl as string;
    const key = Constants.expoConfig?.extra?.supabaseAnonKey as string;
    client = createClient(url, key, { auth: { persistSession: true } });
  }
  return client;
}

export class SupabaseCloudAdapter implements CloudPort {
  kind = 'supabase' as const;

  async push(records: FoodRecord[]): Promise<void> {
    const c = getSupabaseClient();
    if (!c) throw new Error('Supabase 未配置');
    const rows = records.map(toRow);
    const { error } = await c.from('food_records').upsert(rows, { onConflict: 'id' });
    if (error) throw new Error(error.message);
  }

  async pull(): Promise<FoodRecord[]> {
    const c = getSupabaseClient();
    if (!c) throw new Error('Supabase 未配置');
    const { data, error } = await c.from('food_records').select('*');
    if (error) throw new Error(error.message);
    return (data as Row[]).map(fromRow);
  }
}
