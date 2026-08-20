import * as FileSystem from 'expo-file-system';
import * as ImageManipulator from 'expo-image-manipulator';
import { uid } from '../utils/format';

const IMAGE_DIR = `${FileSystem.documentDirectory}images/`;

export async function ensureImageDir(): Promise<void> {
  const info = await FileSystem.getInfoAsync(IMAGE_DIR);
  if (!info.exists) {
    await FileSystem.makeDirectoryAsync(IMAGE_DIR, { intermediates: true });
  }
}

// 压缩并保存到应用私有目录，返回稳定可用的本地 URI
export async function processImage(uri: string): Promise<string> {
  await ensureImageDir();
  try {
    const manipulated = await ImageManipulator.manipulateAsync(
      uri,
      [{ resize: { width: 1080 } }],
      { compress: 0.72, format: ImageManipulator.SaveFormat.JPEG }
    );
    const ext = 'jpg';
    const dest = `${IMAGE_DIR}${uid()}.${ext}`;
    // image-picker / camera 返回的可能在 cache，复制到持久目录
    await FileSystem.copyAsync({ from: manipulated.uri, to: dest });
    // 删除临时文件
    if (manipulated.uri !== uri) {
      try {
        await FileSystem.deleteAsync(manipulated.uri, { idempotent: true });
      } catch {
        /* ignore */
      }
    }
    return dest;
  } catch (e) {
    // 压缩失败则直接复制原图
    await ensureImageDir();
    const ext = uri.split('.').pop()?.split('?')[0] || 'jpg';
    const dest = `${IMAGE_DIR}${uid()}.${ext}`;
    await FileSystem.copyAsync({ from: uri, to: dest });
    return dest;
  }
}

export async function processImages(uris: string[]): Promise<string[]> {
  const out: string[] = [];
  for (const u of uris) {
    out.push(await processImage(u));
  }
  return out;
}

// 删除本地图片文件（删除记录或移除已选图片时调用）
export async function deleteImageFile(uri: string): Promise<void> {
  if (!uri || !uri.startsWith(IMAGE_DIR)) return;
  try {
    await FileSystem.deleteAsync(uri, { idempotent: true });
  } catch {
    /* ignore */
  }
}

export async function deleteImageFiles(uris: string[]): Promise<void> {
  for (const u of uris) {
    await deleteImageFile(u);
  }
}

// 清除全部本地图片（清除缓存用）
export async function clearAllImages(): Promise<void> {
  try {
    await FileSystem.deleteAsync(IMAGE_DIR, { idempotent: true });
  } catch {
    /* ignore */
  }
}
