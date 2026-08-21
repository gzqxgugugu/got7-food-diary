import * as SQLite from 'expo-sqlite';
import { FoodRecord, RatingFilter, SortMode } from '../types';
import { decodeCategories, decodeImages, encodeCategories, encodeImages } from '../utils/format';

let db: SQLite.SQLiteDatabase | null = null;

export async function getDB(): Promise<SQLite.SQLiteDatabase> {
  if (db) return db;
  db = await SQLite.openDatabaseAsync('got7food.db');
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS records (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      stars INTEGER NOT NULL,
      ratingLevel TEXT NOT NULL,
      categories TEXT NOT NULL,
      images TEXT NOT NULL,
      shopName TEXT,
      shopAddress TEXT,
      product TEXT,
      review TEXT,
      note TEXT,
      eatenAt TEXT,
      createdBy TEXT,
      createdAt INTEGER NOT NULL,
      updatedAt INTEGER NOT NULL,
      syncStatus TEXT NOT NULL,
      deletedAt INTEGER
    );
    CREATE INDEX IF NOT EXISTS idx_records_updatedAt ON records(updatedAt);
    CREATE INDEX IF NOT EXISTS idx_records_ratingLevel ON records(ratingLevel);
  `);

  // 兼容旧版数据库：自动补缺失的列
  await ensureColumn('createdBy', 'TEXT');

  return db;
}

async function ensureColumn(column: string, type: string): Promise<void> {
  const database = await SQLite.openDatabaseAsync('got7food.db');
  const rows = await database.getAllAsync<{ name: string }>(
    `PRAGMA table_info(records);`
  );
  const exists = rows.some((r) => r.name === column);
  if (!exists) {
    await database.execAsync(`ALTER TABLE records ADD COLUMN ${column} ${type};`);
  }
}

interface Row {
  id: string;
  name: string;
  stars: number;
  ratingLevel: string;
  categories: string;
  images: string;
  shopName: string | null;
  shopAddress: string | null;
  product: string | null;
  review: string | null;
  note: string | null;
  eatenAt: string | null;
  createdBy: string | null;
  createdAt: number;
  updatedAt: number;
  syncStatus: string;
  deletedAt: number | null;
}

function rowToRecord(r: Row): FoodRecord {
  return {
    id: r.id,
    name: r.name,
    stars: r.stars,
    ratingLevel: r.ratingLevel as FoodRecord['ratingLevel'],
    categories: decodeCategories(r.categories),
    images: decodeImages(r.images),
    shopName: r.shopName || '',
    shopAddress: r.shopAddress || '',
    product: r.product || '',
    review: r.review || '',
    note: r.note || '',
    eatenAt: r.eatenAt || '',
    createdBy: r.createdBy || '',
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
    syncStatus: r.syncStatus as FoodRecord['syncStatus'],
    deletedAt: r.deletedAt ?? null,
  };
}

function recordToRow(r: FoodRecord): Row {
  return {
    id: r.id,
    name: r.name,
    stars: r.stars,
    ratingLevel: r.ratingLevel,
    categories: encodeCategories(r.categories),
    images: encodeImages(r.images),
    shopName: r.shopName || '',
    shopAddress: r.shopAddress || '',
    product: r.product || '',
    review: r.review || '',
    note: r.note || '',
    eatenAt: r.eatenAt || '',
    createdBy: r.createdBy || '',
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
    syncStatus: r.syncStatus,
    deletedAt: r.deletedAt ?? null,
  };
}

export async function insertRecord(r: FoodRecord): Promise<void> {
  const database = await getDB();
  const row = recordToRow(r);
  await database.runAsync(
    `INSERT INTO records
      (id,name,stars,ratingLevel,categories,images,shopName,shopAddress,product,review,note,eatenAt,createdBy,createdAt,updatedAt,syncStatus,deletedAt)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    [
      row.id, row.name, row.stars, row.ratingLevel, row.categories, row.images,
      row.shopName, row.shopAddress, row.product, row.review, row.note, row.eatenAt,
      row.createdBy, row.createdAt, row.updatedAt, row.syncStatus, row.deletedAt,
    ]
  );
}

export async function updateRecord(r: FoodRecord): Promise<void> {
  const database = await getDB();
  const row = recordToRow(r);
  await database.runAsync(
    `UPDATE records SET
      name=?,stars=?,ratingLevel=?,categories=?,images=?,shopName=?,shopAddress=?,product=?,review=?,note=?,eatenAt=?,createdBy=?,updatedAt=?,syncStatus=?,deletedAt=?
     WHERE id=?`,
    [
      row.name, row.stars, row.ratingLevel, row.categories, row.images,
      row.shopName, row.shopAddress, row.product, row.review, row.note, row.eatenAt,
      row.createdBy, row.updatedAt, row.syncStatus, row.deletedAt, row.id,
    ]
  );
}

export async function softDeleteRecord(id: string, updatedAt: number): Promise<void> {
  const database = await getDB();
  await database.runAsync(
    `UPDATE records SET deletedAt=?, updatedAt=?, syncStatus='pending' WHERE id=?`,
    [updatedAt, updatedAt, id]
  );
}

export async function getRecordById(id: string): Promise<FoodRecord | null> {
  const database = await getDB();
  const row = await database.getFirstAsync<Row>('SELECT * FROM records WHERE id=?', [id]);
  return row ? rowToRecord(row) : null;
}

export interface ListQuery {
  filter?: RatingFilter;
  search?: string;
  sort?: SortMode;
  category?: string | null;
}

export async function listRecords(q: ListQuery = {}): Promise<FoodRecord[]> {
  const database = await getDB();
  const where: string[] = ['deletedAt IS NULL'];
  const params: any[] = [];
  if (q.filter && q.filter !== 'all') {
    where.push('ratingLevel = ?');
    params.push(q.filter);
  }
  if (q.category) {
    // 分类以 JSON 数组存储，模糊匹配
    where.push('categories LIKE ?');
    params.push(`%"${q.category}"%`);
  }
  if (q.search && q.search.trim()) {
    const s = `%${q.search.trim()}%`;
    where.push('(name LIKE ? OR shopName LIKE ? OR product LIKE ?)');
    params.push(s, s, s);
  }
  const order =
    q.sort === 'rating'
      ? 'ORDER BY stars DESC, createdAt DESC'
      : 'ORDER BY createdAt DESC';
  const sql = `SELECT * FROM records WHERE ${where.join(' AND ')} ${order}`;
  const rows = await database.getAllAsync<Row>(sql, params);
  return rows.map(rowToRecord);
}

// 同步用：返回全部记录（含软删除），供云端合并
export async function getAllRecordsForSync(): Promise<FoodRecord[]> {
  const database = await getDB();
  const rows = await database.getAllAsync<Row>('SELECT * FROM records');
  return rows.map(rowToRecord);
}

export async function getAllRecords(): Promise<FoodRecord[]> {
  return listRecords();
}

// 云端拉回后批量合并（按 updatedAt 取较新者；云端无则插入）
export async function mergeRecords(remote: FoodRecord[]): Promise<void> {
  const database = await getDB();
  const local = await getAllRecordsForSync();
  const localMap = new Map(local.map((r) => [r.id, r]));
  await database.withTransactionAsync(async () => {
    for (const r of remote) {
      const existing = localMap.get(r.id);
      if (!existing || r.updatedAt > existing.updatedAt) {
        await database.runAsync(
          `INSERT OR REPLACE INTO records
            (id,name,stars,ratingLevel,categories,images,shopName,shopAddress,product,review,note,eatenAt,createdBy,createdAt,updatedAt,syncStatus,deletedAt)
           VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
          [
            r.id, r.name, r.stars, r.ratingLevel, encodeCategories(r.categories),
            encodeImages(r.images), r.shopName, r.shopAddress, r.product, r.review,
            r.note, r.eatenAt, r.createdBy || '', r.createdAt, r.updatedAt, 'synced', r.deletedAt ?? null,
          ]
        );
      } else {
        // 本地较新：保持本地，但标记已同步
        await database.runAsync(
          `UPDATE records SET syncStatus='synced' WHERE id=?`,
          [r.id]
        );
      }
    }
  });
}

export async function markAllSynced(): Promise<void> {
  const database = await getDB();
  await database.runAsync(`UPDATE records SET syncStatus='synced' WHERE deletedAt IS NULL AND syncStatus != 'synced'`);
}

export async function countRecords(): Promise<number> {
  const database = await getDB();
  const row = await database.getFirstAsync<{ c: number }>(
    'SELECT COUNT(*) as c FROM records WHERE deletedAt IS NULL'
  );
  return row?.c ?? 0;
}

// 清除本地数据库（清除缓存用）
export async function clearLocalDatabase(): Promise<void> {
  const database = await getDB();
  await database.execAsync('DELETE FROM records;');
}
