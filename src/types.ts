export type RatingLevel = 'yummy' | 'ok' | 'meh' | 'bad';

export interface FoodRecord {
  id: string;
  name: string;
  stars: number; // 1-5
  ratingLevel: RatingLevel;
  categories: string[]; // 选中的分类
  images: string[]; // 本地/远程图片 URI 列表
  shopName: string;
  shopAddress: string;
  product: string;
  review: string;
  note: string;
  eatenAt: string; // 'YYYY-MM-DD'
  createdBy: string; // 记录人昵称（仅用于标识，不做账号隔离；所有记录对全员可见）
  createdAt: number;
  updatedAt: number;
  syncStatus: 'local' | 'synced' | 'pending';
  deletedAt?: number | null; // 软删除时间戳（用于同步删除）
}

export type SortMode = 'recent' | 'rating';

export type RatingFilter = 'all' | RatingLevel;

export interface SyncState {
  status: 'idle' | 'syncing' | 'success' | 'error';
  lastSyncedAt: number | null;
  message?: string;
  autoSync: boolean;
}
