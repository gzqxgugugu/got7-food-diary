import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/theme';

export function Spinner({ size = 'large', text }: { size?: 'small' | 'large'; text?: string }) {
  return (
    <View style={styles.center}>
      <ActivityIndicator color={colors.primary} size={size} />
      {text ? <Text style={styles.text}>{text}</Text> : null}
    </View>
  );
}

export function LoadingCard({ text = '加载中…' }: { text?: string }) {
  return (
    <View style={styles.card}>
      <ActivityIndicator color={colors.primary} size="large" />
      <Text style={styles.text}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    gap: 12,
  },
  text: {
    marginTop: 10,
    color: colors.textSecondary,
    fontSize: 14,
  },
});
