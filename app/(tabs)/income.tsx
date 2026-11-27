import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card } from '@/components/Card';
import { EmptyState } from '@/components/EmptyState';
import { ScreenHeader } from '@/components/ScreenHeader';
import {
  INCOME_CATEGORIES,
  getIncomeCategoryLabel,
} from '@/constants/categories';
import { useFinance } from '@/context/FinanceContext';
import { colors, radii, spacing } from '@/theme/theme';
import { IncomeCategory, IncomeType } from '@/types/finance';
import { formatCurrency, parseAmountInput } from '@/utils/format';

export default function IncomeScreen() {
  const { state, summary, addIncome, removeIncome } = useFinance();
  const currency = state.profile.currency;

  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<IncomeType>('active');
  const [category, setCategory] = useState<IncomeCategory>('salary');
  const [filter, setFilter] = useState<'all' | IncomeType>('all');

  const handleAdd = () => {
    const parsed = parseAmountInput(amount);
    if (parsed <= 0) return;
    addIncome({
      title: title.trim() || getIncomeCategoryLabel(category),
      amount: parsed,
      type,
      category,
      frequency: 'monthly',
    });
    setTitle('');
    setAmount('');
  };

  const filtered = state.incomes.filter((item) =>
    filter === 'all' ? true : item.type === filter
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <ScreenHeader
          title="Gelirler"
          subtitle="Aktif ve pasif gelir kaynaklarını ayrı takip et"
        />

        <View style={styles.summaryRow}>
          <Card style={styles.summaryCard}>
            <Text style={styles.label}>Aktif Gelir</Text>
            <Text style={[styles.metric, { color: colors.primary }]}>
              {formatCurrency(summary.totalActiveIncome, currency)}
            </Text>
          </Card>
          <Card style={styles.summaryCard}>
            <Text style={styles.label}>Pasif Gelir</Text>
            <Text style={[styles.metric, { color: colors.secondary }]}>
              {formatCurrency(summary.totalPassiveIncome, currency)}
            </Text>
          </Card>
        </View>

        <Card style={styles.form}>
          <Text style={styles.sectionTitle}>Yeni Gelir Ekle</Text>

          <View style={styles.toggleRow}>
            <Pressable
              style={[
                styles.toggleChip,
                type === 'active' && styles.toggleActive,
              ]}
              onPress={() => {
                setType('active');
                setCategory('salary');
              }}
            >
              <Text
                style={[
                  styles.toggleText,
                  type === 'active' && styles.toggleTextSelected,
                ]}
              >
                Aktif Gelir
              </Text>
            </Pressable>
            <Pressable
              style={[
                styles.toggleChip,
                type === 'passive' && styles.togglePassive,
              ]}
              onPress={() => {
                setType('passive');
                setCategory('dividend');
              }}
            >
              <Text
                style={[
                  styles.toggleText,
                  type === 'passive' && styles.toggleTextSelected,
                ]}
              >
                Pasif Gelir
              </Text>
            </Pressable>
          </View>

          <TextInput
            style={styles.input}
            placeholder="Gelir açıklaması (Örn. Maaş, Kira, Temettü)"
            placeholderTextColor={colors.textMuted}
            value={title}
            onChangeText={setTitle}
          />
          <TextInput
            style={styles.input}
            placeholder="Aylık tutar (₺)"
            placeholderTextColor={colors.textMuted}
            value={amount}
            onChangeText={setAmount}
            keyboardType="numeric"
          />

          <View style={styles.chipWrap}>
            {INCOME_CATEGORIES.map((cat) => (
              <Pressable
                key={cat.value}
                style={[
                  styles.catChip,
                  category === cat.value && styles.catChipSelected,
                ]}
                onPress={() => {
                  setCategory(cat.value);
                  setType(cat.defaultType);
                }}
              >
                <Text
                  style={[
                    styles.catChipText,
                    category === cat.value && styles.catChipTextSelected,
                  ]}
                >
                  {cat.label}
                </Text>
              </Pressable>
            ))}
          </View>

          <Pressable style={styles.addButton} onPress={handleAdd}>
            <Text style={styles.addButtonText}>Gelir Kaydet</Text>
          </Pressable>
        </Card>

        <View style={styles.filterRow}>
          {(['all', 'active', 'passive'] as const).map((tab) => (
            <Pressable
              key={tab}
              style={[
                styles.filterPill,
                filter === tab && styles.filterPillActive,
              ]}
              onPress={() => setFilter(tab)}
            >
              <Text
                style={[
                  styles.filterText,
                  filter === tab && styles.filterTextActive,
                ]}
              >
                {tab === 'all' ? 'Tümü' : tab === 'active' ? 'Aktif' : 'Pasif'}
              </Text>
            </Pressable>
          ))}
        </View>

        {filtered.length === 0 ? (
          <EmptyState
            title="Henüz gelir kaydı yok"
            description="Yukarıdaki formdan maaş, freelance veya kira/temettü gibi gelirlerini ekleyebilirsin."
          />
        ) : (
          filtered.map((item) => (
            <Card key={item.id} style={styles.itemCard}>
              <View style={styles.itemLeft}>
                <Text style={styles.itemTitle}>{item.title}</Text>
                <Text style={styles.itemMeta}>
                  {item.type === 'active' ? 'Aktif' : 'Pasif'} ·{' '}
                  {getIncomeCategoryLabel(item.category)}
                </Text>
              </View>
              <View style={styles.itemRight}>
                <Text
                  style={[
                    styles.itemAmount,
                    {
                      color:
                        item.type === 'active'
                          ? colors.primary
                          : colors.secondary,
                    },
                  ]}
                >
                  +{formatCurrency(item.amount, currency)}
                </Text>
                <Pressable onPress={() => removeIncome(item.id)}>
                  <Text style={styles.deleteText}>Sil</Text>
                </Pressable>
              </View>
            </Card>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: 32, gap: spacing.md },
  summaryRow: { flexDirection: 'row', gap: spacing.md },
  summaryCard: { flex: 1, gap: 4 },
  label: { color: colors.textSecondary, fontSize: 12 },
  metric: { fontSize: 20, fontWeight: '800' },
  form: { gap: spacing.md },
  sectionTitle: { color: colors.textPrimary, fontSize: 16, fontWeight: '700' },
  toggleRow: { flexDirection: 'row', gap: spacing.sm },
  toggleChip: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  toggleActive: { backgroundColor: colors.primarySoft, borderColor: colors.primary },
  togglePassive: {
    backgroundColor: colors.secondarySoft,
    borderColor: colors.secondary,
  },
  toggleText: { color: colors.textSecondary, fontSize: 13, fontWeight: '600' },
  toggleTextSelected: { color: colors.textPrimary },
  input: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 11,
    color: colors.textPrimary,
    fontSize: 14,
  },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  catChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.border,
  },
  catChipSelected: {
    backgroundColor: colors.surfaceElevated,
    borderColor: colors.primary,
  },
  catChipText: { color: colors.textSecondary, fontSize: 12 },
  catChipTextSelected: { color: colors.textPrimary, fontWeight: '600' },
  addButton: {
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    paddingVertical: 13,
    alignItems: 'center',
  },
  addButtonText: { color: colors.background, fontSize: 14, fontWeight: '700' },
  filterRow: { flexDirection: 'row', gap: spacing.sm },
  filterPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  filterPillActive: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  filterText: { color: colors.textSecondary, fontSize: 12, fontWeight: '600' },
  filterTextActive: { color: colors.primary },
  itemCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemLeft: { flex: 1, gap: 3 },
  itemTitle: { color: colors.textPrimary, fontSize: 15, fontWeight: '600' },
  itemMeta: { color: colors.textSecondary, fontSize: 12 },
  itemRight: { alignItems: 'flex-end', gap: 4 },
  itemAmount: { fontSize: 16, fontWeight: '700' },
  deleteText: { color: colors.danger, fontSize: 12, fontWeight: '600' },
});
