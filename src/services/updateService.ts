import Constants from 'expo-constants';
import { Linking } from 'react-native';

// App 内更新机制：启动后拉取一个远程版本配置（update.json），
// 若远程 versionCode 大于本机，则弹窗提示在 App 内直接下载新版，
// 不再依赖聊天里发链接。
export interface AppUpdateInfo {
  version: string;
  versionCode: number;
  apkUrl: string;
  notes?: string;
  force?: boolean;
}

const DEFAULT_CHECK_URL = (Constants.expoConfig?.extra?.updateCheckUrl as string | undefined) || '';

// 读取本机版本号（android.versionCode / ios.buildNumber）
export function currentVersionCode(): number {
  const android = (Constants.expoConfig?.android as any)?.versionCode;
  const ios = (Constants.expoConfig?.ios as any)?.buildNumber;
  return Number(android || ios || 1);
}

export function currentVersion(): string {
  return (Constants.expoConfig?.version as string) || '1.0.0';
}

export async function checkAppUpdate(checkUrl?: string): Promise<AppUpdateInfo | null> {
  const url = checkUrl || DEFAULT_CHECK_URL;
  if (!url) return null;
  try {
    const res = await fetch(url, { headers: { 'Cache-Control': 'no-cache' } });
    if (!res.ok) return null;
    const data = await res.json();
    const remoteCode = Number(data?.versionCode);
    if (!remoteCode || remoteCode <= currentVersionCode()) return null;
    return {
      version: data.version || String(remoteCode),
      versionCode: remoteCode,
      apkUrl: data.apkUrl || '',
      notes: data.notes || '',
      force: !!data.force,
    };
  } catch {
    return null;
  }
}

export function openUpdateUrl(apkUrl: string) {
  if (apkUrl) Linking.openURL(apkUrl);
}
