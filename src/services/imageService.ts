import * as FileSystem from 'expo-file-system';
import * as ImageManipulator from 'expo-image-manipulator';
import { uid } from '../utils/format';

const IMAGE_DIR = `${FileSystem.documentDirectory}images/`;
const TMP_DIR = `${FileSystem.cacheDirectory}tmp/`;

export async function ensureImageDir(): Promise<void> {
  const info = await FileSystem.getInfoAsync(IMAGE_DIR);
  if (!info.exists) {
    await FileSystem.makeDirectoryAsync(IMAGE_DIR, { intermediates: true });
  }
}

// 把 content:// 等不可直接读取的来源复制成 file:// 临时文件，
// 避免 ImageManipulator 在部分 Android 机型上读不了导致压缩失败、图片渲染成乱码。
async function toFileUri(uri: string): Promise<string> {
  if (!uri.startsWith('content://')) return uri;
  await FileSystem.makeDirectoryAsync(TMP_DIR, { intermediates: true });
  const tmp = `${TMP_DIR}${uid()}.jpg`;
  await FileSystem.copyAsync({ from: uri, to: tmp });
  return tmp;
}

// 压缩并保存到应用私有目录，返回稳定可用的本地 URI
export async function processImage(uri: string): Promise<string> {
  await ensureImageDir();
  // 统一用 .jpg 扩展名，保证 React Native 的 <Image> 能按 JPEG 正确解码，
  // 不会因为原图是 heic/png 却带错扩展名而显示成无法识别的乱码。
  const dest = `${IMAGE_DIR}${uid()}.jpg`;
  let source = uri;
  try {
    source = await toFileUri(uri);
    const manipulated = await ImageManipulator.manipulateAsync(
      source,
      [{ resize: { width: 1080 } }],
      { compress: 0.72, format: ImageManipulator.SaveFormat.JPEG }
    );
    await FileSystem.copyAsync({ from: manipulated.uri, to: dest });
    // 清理 ImageManipulator 产出的临时文件
    if (manipulated.uri !== source) {
      try {
        await FileSystem.deleteAsync(manipulated.uri, { idempotent: true });
      } catch {
        /* ignore */
      }
    }
    return dest;
  } catch (e) {
    // 极少数机型/特殊格式下压缩仍失败：直接复制原图兜底，至少保证有图可显示
    try {
      await FileSystem.copyAsync({ from: source, to: dest });
    } catch {
      /* ignore */
    }
    return dest;
  } finally {
    // 清理 content:// 复制出来的临时文件
    if (source !== uri) {
      try {
        await FileSystem.deleteAsync(source, { idempotent: true });
      } catch {
        /* ignore */
      }
    }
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
