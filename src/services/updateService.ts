import Constants from 'expo-constants';
import { Linking, Platform } from 'react-native';
import * as FileSystem from 'expo-file-system';
import * as IntentLauncher from 'expo-intent-launcher';

// App 内更新机制：启动后拉取远程版本配置（update.json），
// 若远程 versionCode 大于本机则弹窗提示；用户点「立即更新」后，
// 由 App 自己把 APK 下载到本地私有目录，下载完直接调起 Android 安装器。
// 全程不跳浏览器、不需要用户去文件管理器里手动找包安装。
export interface AppUpdateInfo {
  version: string;
  versionCode: number;
  apkUrl: string;
  // 下载落地页：App 内安装失败时打开它兜底（对齐 got小灶 的 page 字段）
  page?: string;
  notes?: string;
  force?: boolean;
}

const DEFAULT_CHECK_URL = (Constants.expoConfig?.extra?.updateCheckUrl as string | undefined) || '';

const APK_FILE = 'got7-food-diary-update.apk';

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
      page: data.page || '',
      notes: data.notes || '',
      force: !!data.force,
    };
  } catch {
    return null;
  }
}

// iOS 无法静默安装，只能跳外链（本项目主要面向 Android）
export function openUpdateUrl(apkUrl: string) {
  if (apkUrl) Linking.openURL(apkUrl);
}

// Android：在 App 内下载 APK 到本地私有目录，下载完成后直接调起系统安装器
export async function downloadAndInstallApk(
  apkUrl: string,
  onProgress?: (percent: number) => void,
  pageUrl?: string
): Promise<void> {
  if (!apkUrl) throw new Error('下载地址为空');

  if (Platform.OS !== 'android') {
    openUpdateUrl(apkUrl);
    return;
  }

  const target = `${FileSystem.documentDirectory}${APK_FILE}`;

  // 清掉上一次没装完的残留包，避免占用空间
  try {
    const prev = await FileSystem.getInfoAsync(target);
    if (prev.exists) await FileSystem.deleteAsync(target, { idempotent: true });
  } catch {
    // 清理失败不影响本次下载
  }

  const task = FileSystem.createDownloadResumable(
    apkUrl,
    target,
    {},
    (p) => {
      if (p.totalBytesExpectedToWrite > 0) {
        onProgress?.(Math.round((p.totalBytesWritten / p.totalBytesExpectedToWrite) * 100));
      }
    }
  );

  const result = await task.downloadAsync();
  if (!result?.uri) throw new Error('下载失败，请检查网络后重试');

  onProgress?.(100);

  try {
    // 把应用私有文件暴露成安装器可读的 content:// URI
    const contentUri = await FileSystem.getContentUriAsync(result.uri);

    await IntentLauncher.startActivityAsync('android.intent.action.VIEW', {
      data: contentUri,
      flags: 1, // FLAG_GRANT_READ_URI_PERMISSION
      type: 'application/vnd.android.package-archive',
    });
  } catch {
    // 系统安装器拉不起来时（最常见原因：没给本 App 开「允许安装未知应用」授权），
    // 优先打开下载落地页（有版本说明和引导），没有落地页才直接开 APK 直链
    await Linking.openURL(pageUrl || apkUrl);
  }
}

// 清理已下载的安装包，避免长期占用用户存储空间
export async function cleanupDownloadedApk(): Promise<void> {
  try {
    const target = `${FileSystem.documentDirectory}${APK_FILE}`;
    const info = await FileSystem.getInfoAsync(target);
    if (info.exists) await FileSystem.deleteAsync(target, { idempotent: true });
  } catch {
    // 忽略清理失败
  }
}
