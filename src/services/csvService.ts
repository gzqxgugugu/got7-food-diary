import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { FoodRecord } from '../types';
import { labelFromStars } from './ratingService';
import { formatDate } from '../utils/format';

function esc(v: string): string {
  const s = v ?? '';
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return '"' + s.replace(/"/g, '""') + '"';
  }
  return s;
}

export function recordsToCSV(records: FoodRecord[]): string {
  const header = [
    '食物名称', '星级', '评分', '分类', '店铺名称', '门店地址', '产品详情',
    '详细评价', '备注', '食用日期', '图片数量', '创建时间', '更新时间',
  ];
  const lines = [header.join(',')];
  for (const r of records) {
    lines.push([
      esc(r.name),
      String(r.stars),
      esc(labelFromStars(r.stars)),
      esc((r.categories || []).join('/')),
      esc(r.shopName),
      esc(r.shopAddress),
      esc(r.product),
      esc(r.review),
      esc(r.note),
      esc(formatDate(r.eatenAt)),
      String((r.images || []).length),
      new Date(r.createdAt).toISOString(),
      new Date(r.updatedAt).toISOString(),
    ].join(','));
  }
  // 加 BOM，保证 Excel 正确识别中文
  return '﻿' + lines.join('\r\n');
}

export async function exportCSV(records: FoodRecord[]): Promise<string> {
  const csv = recordsToCSV(records);
  const dir = `${FileSystem.documentDirectory}exports/`;
  const info = await FileSystem.getInfoAsync(dir);
  if (!info.exists) await FileSystem.makeDirectoryAsync(dir, { intermediates: true });
  const fileUri = `${dir}got7-food-${Date.now()}.csv`;
  await FileSystem.writeAsStringAsync(fileUri, csv, { encoding: FileSystem.EncodingType.UTF8 });
  return fileUri;
}

export async function shareCSV(fileUri: string): Promise<void> {
  const can = await Sharing.isAvailableAsync();
  if (can) {
    await Sharing.shareAsync(fileUri, {
      mimeType: 'text/csv',
      dialogTitle: '导出 GOT7食记 CSV',
    });
  } else {
    throw new Error('当前设备不支持分享，文件已保存至：' + fileUri);
  }
}
