import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { colors, defaultCategories, radius } from '../theme/theme';
import { Icon } from './Icon';

export function Chip({
  label,
  active,
  onPress,
  color,
  onRemove,
}: {
  label: string;
  active?: boolean;
  onPress?: () => void;
  color?: string;
  onRemove?: () => void;
}) {
  const accent = color || colors.primary;
  return (
    <View
      style={[
        styles.chip,
        {
          backgroundColor: active ? accent : '#fff',
          borderColor: active ? accent : colors.border,
        },
      ]}
    >
      <TouchableOpacity
        style={styles.chipInner}
        disabled={!onPress}
        onPress={onPress}
        activeOpacity={0.7}
      >
        <Text style={[styles.chipText, { color: active ? '#fff' : colors.text }]}>{label}</Text>
      </TouchableOpacity>
      {onRemove ? (
        <TouchableOpacity onPress={onRemove} hitSlop={{ top: 6, bottom: 6, left: 4, right: 4 }} style={styles.remove}>
          <Icon name="close" size={13} color={active ? '#fff' : colors.textSecondary} strokeWidth={3} />
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

// 分类多选 + 自定义新增
export function CategorySelector({
  selected,
  onToggle,
  allowCustom = true,
}: {
  selected: string[];
  onToggle: (cat: string) => void;
  allowCustom?: boolean;
}) {
  const [adding, setAdding] = useState(false);
  const [text, setText] = useState('');
  const customOptions = selected.filter((c) => !defaultCategories.includes(c));
  const options = [...defaultCategories, ...customOptions];

  const submit = () => {
    const v = text.trim();
    if (v) onToggle(v);
    setText('');
    setAdding(false);
  };

  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        {options.map((c) => (
          <Chip key={c} label={c} active={selected.includes(c)} onPress={() => onToggle(c)} />
        ))}
        {allowCustom && !adding ? (
          <TouchableOpacity style={styles.addBtn} onPress={() => setAdding(true)} activeOpacity={0.7}>
            <Icon name="plus" size={16} color={colors.primary} strokeWidth={3} />
            <Text style={styles.addText}>自定义</Text>
          </TouchableOpacity>
        ) : null}
      </View>
      {adding ? (
        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            value={text}
            onChangeText={setText}
            placeholder="输入新分类"
            placeholderTextColor={colors.textSecondary}
            autoFocus
            returnKeyType="done"
            onSubmitEditing={submit}
            maxLength={10}
          />
          <TouchableOpacity style={styles.okBtn} onPress={submit}>
            <Text style={styles.okText}>添加</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.cancelBtn} onPress={() => setAdding(false)}>
            <Icon name="close" size={16} color={colors.textSecondary} strokeWidth={3} />
          </TouchableOpacity>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 10 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.pill,
    borderWidth: 1,
    paddingRight: 6,
  },
  chipInner: {
    paddingVertical: 7,
    paddingHorizontal: 14,
  },
  chipText: { fontSize: 13.5, fontWeight: '600' },
  remove: { paddingLeft: 2 },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.primaryLight,
    borderStyle: 'dashed',
  },
  addText: { color: colors.primary, fontSize: 13.5, fontWeight: '600' },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  input: {
    flex: 1,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 14,
    color: colors.text,
  },
  okBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: radius.md,
  },
  okText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  cancelBtn: { padding: 6 },
});
