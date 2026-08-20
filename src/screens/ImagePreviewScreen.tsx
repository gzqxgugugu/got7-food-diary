import React from 'react';
import { StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ImageZoomViewer from 'react-native-image-zoom-viewer';
import { colors } from '../theme/theme';
import { Icon } from '../components/Icon';
import { useNavigation, useRoute } from '@react-navigation/native';

export function ImagePreviewScreen() {
  const nav = useNavigation<any>();
  const route = useRoute<any>();
  const images: string[] = route.params?.images || [];
  const index: number = route.params?.index || 0;
  const insets = useSafeAreaInsets();

  if (images.length === 0) {
    nav.goBack();
    return null;
  }

  const imageUrls = images.map((url) => ({ url }));

  return (
    <View style={styles.screen}>
      <StatusBar hidden />
      <ImageZoomViewer
        imageUrls={imageUrls}
        index={index}
        enableSwipeDown
        onSwipeDown={() => nav.goBack()}
        backgroundColor="rgba(0,0,0,0.95)"
        renderIndicator={(current, total) => (
          <View style={[styles.indicator, { top: insets.top + 14 }]}>
            <Text style={styles.indicatorText}>
              {current} / {total}
            </Text>
          </View>
        )}
      />
      <TouchableOpacity
        style={[styles.close, { top: insets.top + 12 }]}
        onPress={() => nav.goBack()}
        activeOpacity={0.7}
      >
        <Icon name="close" size={22} color="#fff" strokeWidth={3} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: 'rgba(0,0,0,0.95)' },
  close: {
    position: 'absolute',
    right: 18,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  indicator: {
    position: 'absolute',
    alignSelf: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 999,
  },
  indicatorText: { color: '#fff', fontSize: 13, fontWeight: '700' },
});
