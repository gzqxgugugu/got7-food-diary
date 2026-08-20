import React, { useEffect, useState } from 'react';
import {
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useNavigation, useRoute } from '@react-navigation/native';
import { colors, radius } from '../theme/theme';
import { ScreenHeader } from '../components/ScreenHeader';
import { PhotoPicker } from '../components/PhotoPicker';
import { CategorySelector } from '../components/CategoryChips';
import { RatingStars } from '../components/RatingStars';
import { Icon } from '../components/Icon';
import { useAppData, RecordInput } from '../context/AppDataContext';
import { useToast } from '../context/ToastContext';
import { todayISO } from '../utils/format';
import { labelFromStars } from '../services/ratingService';

function dateToStr(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function strToDate(s: string): Date {
  if (!s) return new Date();
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function AddRecordScreen() {
  const nav = useNavigation<any>();
  const route = useRoute<any>();
  const editId = route.params?.editId as string | undefined;
  const { addRecord, updateRecord, getRecord } = useAppData();
  const toast = useToast();
  const insets = useSafeAreaInsets();

  const [name, setName] = useState('');
  const [stars, setStars] = useState(0);
  const [categories, setCategories] = useState<string[]>([]);
  const [images, setImages] = useState<string[]>([]);
  const [shopName, setShopName] = useState('');
  const [shopAddress, setShopAddress] = useState('');
  const [product, setProduct] = useState('');
  const [review, setReview] = useState('');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(new Date());
  const [showDate, setShowDate] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (editId) {
      const r = getRecord(editId);
      if (r) {
        setName(r.name);
        setStars(r.stars);
        setCategories(r.categories);
        setImages(r.images);
        setShopName(r.shopName);
        setShopAddress(r.shopAddress);
        setProduct(r.product);
        setReview(r.review);
        setNote(r.note);
        setDate(strToDate(r.eatenAt));
      }
    }
  }, [editId]);

  const toggleCategory = (c: string) =>
    setCategories((prev) =>
      prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]
    );

  const onDateChange = (_e: any, selected?: Date) => {
    if (Platform.OS === 'android') setShowDate(false);
    if (selected) setDate(selected);
  };

  const buildInput = (): RecordInput => ({
    name,
    stars,
    categories,
    images,
    shopName,
    shopAddress,
    product,
    review,
    note,
    eatenAt: dateToStr(date),
  });

  const handleSave = async () => {
    if (saving) return;
    if (!name.trim()) {
      toast.show('请填写食物名称', 'error');
      return;
    }
    if (stars < 1) {
      toast.show('请先打个分吧', 'error');
      return;
    }
    setSaving(true);
    try {
      if (editId) {
        await updateRecord(editId, buildInput());
        toast.show('已保存修改', 'success');
      } else {
        await addRecord(buildInput());
        toast.show('保存成功', 'success');
      }
      nav.goBack();
    } catch (err) {
      toast.show('保存失败：' + (err as Error).message, 'error');
      setSaving(false);
    }
  };

  return (
    <View style={styles.screen}>
      <ScreenHeader
        title={editId ? '编辑记录' : '新增记录'}
        showBack
        right={
          <TouchableOpacity
            style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
            onPress={handleSave}
            disabled={saving}
            activeOpacity={0.8}
          >
            <Text style={styles.saveText}>{saving ? '保存中' : '保存'}</Text>
          </TouchableOpacity>
        }
      />
      <KeyboardAwareScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 40 }]}
        enableOnAndroid
        extraScrollHeight={90}
        keyboardShouldPersistTaps="handled"
      >
        <Section title="美食图片">
          <PhotoPicker images={images} onChange={setImages} />
        </Section>

        <Section title="食物名称">
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="例如：芝士奶盖绿茶"
            placeholderTextColor={colors.textSecondary}
            maxLength={40}
          />
        </Section>

        <Section title="分类（可多选）">
          <CategorySelector selected={categories} onToggle={toggleCategory} />
        </Section>

        <Section title={`星级打分${stars > 0 ? ' · ' + labelFromStars(stars) : ''}`}>
          <RatingStars value={stars} onChange={setStars} size={34} showLabel />
          <Text style={styles.hint}>
            1 星很难吃 · 2 星一般般 · 3 星还可以吧 · 4-5 星超级好吃
          </Text>
        </Section>

        <Section title="店铺信息">
          <TextInput
            style={styles.input}
            value={shopName}
            onChangeText={setShopName}
            placeholder="店铺名称"
            placeholderTextColor={colors.textSecondary}
            maxLength={40}
          />
          <View style={{ height: 10 }} />
          <TextInput
            style={styles.input}
            value={shopAddress}
            onChangeText={setShopAddress}
            placeholder="门店地址"
            placeholderTextColor={colors.textSecondary}
            maxLength={80}
          />
        </Section>

        <Section title="产品详情">
          <TextInput
            style={styles.input}
            value={product}
            onChangeText={setProduct}
            placeholder="具体是哪一款菜品 / 饮品"
            placeholderTextColor={colors.textSecondary}
            maxLength={60}
          />
        </Section>

        <Section title="详细评价">
          <TextInput
            style={[styles.input, styles.textArea]}
            value={review}
            onChangeText={setReview}
            placeholder="写下你的食用感受吧～"
            placeholderTextColor={colors.textSecondary}
            multiline
            textAlignVertical="top"
            maxLength={1000}
          />
        </Section>

        <Section title="备注">
          <TextInput
            style={styles.input}
            value={note}
            onChangeText={setNote}
            placeholder="价格 / 食用时间 / 同行人…"
            placeholderTextColor={colors.textSecondary}
            maxLength={60}
          />
        </Section>

        <Section title="食用日期">
          <TouchableOpacity style={styles.dateRow} onPress={() => setShowDate(true)} activeOpacity={0.7}>
            <Icon name="calendar" size={20} color={colors.primary} />
            <Text style={styles.dateText}>{dateToStr(date)}</Text>
            <Icon name="chevron-down" size={18} color={colors.textSecondary} />
          </TouchableOpacity>
          {showDate ? (
            Platform.OS === 'ios' ? (
              <View style={styles.pickerWrap}>
                <DateTimePicker
                  value={date}
                  mode="date"
                  display="inline"
                  onChange={onDateChange}
                  maximumDate={new Date()}
                />
                <TouchableOpacity style={styles.doneBtn} onPress={() => setShowDate(false)}>
                  <Text style={styles.doneText}>完成</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <DateTimePicker
                value={date}
                mode="date"
                display="default"
                onChange={onDateChange}
                maximumDate={new Date()}
              />
            )
          ) : null}
        </Section>

        <TouchableOpacity
          style={[styles.submit, saving && styles.submitDisabled]}
          onPress={handleSave}
          disabled={saving}
          activeOpacity={0.85}
        >
          <Text style={styles.submitText}>{editId ? '保存修改' : '保存这条美食记录'}</Text>
        </TouchableOpacity>
      </KeyboardAwareScrollView>
    </View>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.sectionBody}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  saveBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: radius.pill,
  },
  saveBtnDisabled: { opacity: 0.6 },
  saveText: { color: '#fff', fontWeight: '800', fontSize: 14 },
  scroll: { flex: 1 },
  content: { padding: 14, gap: 6 },
  section: { marginBottom: 8 },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.primaryDark,
    marginBottom: 8,
    marginLeft: 2,
  },
  sectionBody: {
    backgroundColor: '#fff',
    borderRadius: radius.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.divider,
  },
  input: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 15,
    color: colors.text,
  },
  textArea: { height: 110, paddingTop: 12 },
  hint: { fontSize: 12, color: colors.textSecondary, marginTop: 10 },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  dateText: { flex: 1, fontSize: 15, color: colors.text, fontWeight: '600' },
  pickerWrap: {
    marginTop: 10,
    backgroundColor: colors.background,
    borderRadius: radius.md,
    padding: 6,
  },
  doneBtn: {
    alignSelf: 'flex-end',
    backgroundColor: colors.primary,
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: radius.pill,
    marginTop: 6,
  },
  doneText: { color: '#fff', fontWeight: '700' },
  submit: {
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 10,
    shadowColor: colors.primaryDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  submitDisabled: { opacity: 0.6 },
  submitText: { color: '#fff', fontSize: 16, fontWeight: '800' },
});
