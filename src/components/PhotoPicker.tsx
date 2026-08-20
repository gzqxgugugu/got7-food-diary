import React from 'react';
import {
  Alert,
  Image,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  launchCamera,
  launchImageLibrary,
  ImagePickerResponse,
} from 'react-native-image-picker';
import { colors, radius } from '../theme/theme';
import { Icon } from './Icon';
import { processImage } from '../services/imageService';
import { useToast } from '../context/ToastContext';

function pickImageResponse(response: ImagePickerResponse): string[] {
  if (response.didCancel || response.errorCode || !response.assets) return [];
  return response.assets.map((a) => a.uri).filter((u): u is string => !!u);
}

export function PhotoPicker({
  images,
  onChange,
}: {
  images: string[];
  onChange: (uris: string[]) => void;
}) {
  const toast = useToast();

  const addImages = async (newUris: string[]) => {
    const processed = await Promise.all(newUris.map((u) => processImage(u)));
    onChange([...images, ...processed]);
  };

  const takePhoto = () => {
    launchCamera(
      {
        mediaType: 'photo',
        maxWidth: 1600,
        maxHeight: 1600,
        quality: 0.9,
        saveToPhotos: false,
        includeBase64: false,
      },
      async (response) => {
        if (response.errorCode) {
          if (response.errorCode === 'permission') {
            Alert.alert(
              '需要相机权限',
              Platform.OS === 'ios'
                ? '请在系统设置中允许使用相机'
                : '请在系统设置中允许使用相机拍摄美食照片'
            );
          } else {
            toast.show('相机调用失败：' + (response.errorMessage || response.errorCode), 'error');
          }
          return;
        }
        const uris = pickImageResponse(response);
        if (uris.length) await addImages(uris);
      }
    );
  };

  const pickLibrary = () => {
    launchImageLibrary(
      {
        mediaType: 'photo',
        maxWidth: 1600,
        maxHeight: 1600,
        quality: 0.9,
        selectionLimit: 9 - images.length,
        includeBase64: false,
      },
      async (response) => {
        if (response.errorCode) {
          if (response.errorCode === 'permission') {
            Alert.alert('需要相册权限', '请在系统设置中允许访问相册');
          } else {
            toast.show('相册调用失败：' + (response.errorMessage || response.errorCode), 'error');
          }
          return;
        }
        const uris = pickImageResponse(response);
        if (uris.length) await addImages(uris);
      }
    );
  };

  const remove = (uri: string) => {
    onChange(images.filter((u) => u !== uri));
  };

  return (
    <View style={styles.wrap}>
      <View style={styles.grid}>
        {images.map((uri) => (
          <View key={uri} style={styles.item}>
            <Image source={{ uri }} style={styles.img} resizeMode="cover" />
            <TouchableOpacity
              style={styles.remove}
              onPress={() => remove(uri)}
              hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
              activeOpacity={0.7}
            >
              <Icon name="close" size={13} color="#fff" strokeWidth={3} />
            </TouchableOpacity>
          </View>
        ))}
        {images.length < 9 ? (
          <>
            <TouchableOpacity style={styles.addTile} onPress={takePhoto} activeOpacity={0.8}>
              <Icon name="camera" size={24} color={colors.primary} />
              <Text style={styles.addText}>拍照</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.addTile} onPress={pickLibrary} activeOpacity={0.8}>
              <Icon name="image" size={24} color={colors.primary} />
              <Text style={styles.addText}>相册</Text>
            </TouchableOpacity>
          </>
        ) : null}
      </View>
      <Text style={styles.hint}>支持拍照 / 多选相册，最多 9 张，自动压缩存储</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 8 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  item: {
    width: 96,
    height: 96,
    borderRadius: radius.md,
    overflow: 'hidden',
    backgroundColor: colors.primaryUltraLight,
  },
  img: { width: '100%', height: '100%' },
  remove: {
    position: 'absolute',
    top: 5,
    right: 5,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addTile: {
    width: 96,
    height: 96,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.primaryLight,
    backgroundColor: colors.primaryUltraLight,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  addText: { color: colors.primary, fontSize: 12, fontWeight: '700' },
  hint: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
});
