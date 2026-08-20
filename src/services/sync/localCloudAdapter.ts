import * as FileSystem from 'expo-file-system';
import { FoodRecord } from '../../types';
import { CloudPort } from '../authService';

// 本地“云端”：把数据序列化到应用私有目录，演示同步流程 / 单机备份。
// 说明：本地模式仅在本机内有效；要实现换手机拉回数据，请改用 Supabase 适配器（见 supabaseAdapter）。
const CLOUD_DIR = `${FileSystem.documentDirectory}cloud/`;
const CLOUD_FILE = `${CLOUD_DIR}records.json`;

export class LocalCloudAdapter implements CloudPort {
  kind = 'local' as const;

  private async ensure() {
    const info = await FileSystem.getInfoAsync(CLOUD_DIR);
    if (!info.exists) await FileSystem.makeDirectoryAsync(CLOUD_DIR, { intermediates: true });
  }

  async push(records: FoodRecord[]): Promise<void> {
    await this.ensure();
    await FileSystem.writeAsStringAsync(CLOUD_FILE, JSON.stringify(records), {
      encoding: FileSystem.EncodingType.UTF8,
    });
  }

  async pull(): Promise<FoodRecord[]> {
    const info = await FileSystem.getInfoAsync(CLOUD_FILE);
    if (!info.exists) return [];
    const raw = await FileSystem.readAsStringAsync(CLOUD_FILE, {
      encoding: FileSystem.EncodingType.UTF8,
    });
    try {
      const arr = JSON.parse(raw);
      return Array.isArray(arr) ? (arr as FoodRecord[]) : [];
    } catch {
      return [];
    }
  }
}
