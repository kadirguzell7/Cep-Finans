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
import { ProgressBar } from '@/components/ProgressBar';
import { ScreenHeader } from '@/components/ScreenHeader';
import {
  EXPENSE_CATEGORIES,
  getExpenseCategoryLabel,
} from '@/constants/categories';
import { useFinance } from '@/context/FinanceContext';
import { colors, radii, spacing } from '@/theme/theme';
import { ExpenseCategory } from '@/types/finance';
import { formatCurrency, parseAmountInput } from '@/utils/format';

export default function ExpensesScreen() {
  const { state, summary, addExpense, removeExpense } = useFinance();
  const currency = state.profile.currency;

  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>('food_drink');
  const [isEssential, setIsEssential] = useState(true);

  const handleAdd = () => {
    const parsed = parseAmountInput(amount);
    if (parsed <= 0) return;
    addExpense({
      title: title.trim() || getExpenseCategoryLabel(category),
      amount: parsed,
      category,
      isEssential,
      frequency: 'monthly',
    });
    setTitle('');
    setAmount('');
  };

  const foodUsageRatio =
    summary.recommendedMonthlyFoodBudget > 0
      ? summary.totalFoodDrinkExpenses / summary.recommendedMonthlyFoodBudget
      : 0;

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <ScreenHeader
          title="Giderler"
          subtitle="Yeme-içme limitini ve zorunlu/keyfi harcamaları yönet"
        />

        <Card style={styles.foodCard}>
          <View style={styles.rowBetween}>
            <Text style={styles.sectionTitle}>Yeme & İçme Bütçe Durumu</Text>
            <Text
              style={[
                styles.statusText,
                {
                  color:
                    foodUsageRatio > 1 ? colors.danger : colors.primary,
                },
              ]}
            >
              {formatCurrency(summary.totalFoodDrinkExpenses, currency)} /{' '}
              {formatCurrency(summary.recommendedMonthlyFoodBudget, currency)}
            </Text>
          </View>
          <ProgressBar
            progress={Math.min(1, foodUsageRatio)}
            color={foodUsageRatio > 1 ? colors.danger : colors.secondary}
            height={10}
          />
          <Text style={styles.helperText}>
            Günlük güvenli yeme-içme limitin:{' '}
            {formatCurrency(summary.recommendedDailyFoodBudget, currency)}
          </Text>
        </Card>

        <View style={styles.summaryRow}>
          <Card style={styles.summaryCard}>
            <Text style={styles.label}>Zorunlu Gider</Text>
            <Text style={[styles.metric, { color: colors.warning }]}>
              {formatCurrency(summary.totalEssentialExpenses, currency)}
            </Text>
          </Card>
          <Card style={styles.summaryCard}>
            <Text style={styles.label}>İsteğe Bağlı</Text>
            <Text style={[styles.metric, { color: colors.purple }]}>
              {formatCurrency(summary.totalOptionalExpenses, currency)}
            </Text>
          </Card>
        </View>

        <Card style={styles.form}>
          <Text style={styles.sectionTitle}>Yeni Gider Ekle</Text>
          <TextInput
            style={styles.input}
            placeholder="Gider adı (Örn. Market, Kahve, Kira)"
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
            {EXPENSE_CATEGORIES.map((cat) => (
              <Pressable
                key={cat.value}
                style={[
                  styles.catChip,
                  category === cat.value && styles.catChipSelected,
                ]}
                onPress={() => {
                  setCategory(cat.value);
                  setIsEssential(cat.defaultEssential);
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

          <View style={styles.toggleRow}>
            <Pressable
              style={[
                styles.toggleChip,
                isEssential && styles.toggleEssential,
              ]}
              onPress={() => setIsEssential(true)}
            >
              <Text style={styles.toggleText}>Zorunlu Gider</Text>
            </Pressable>
            <Pressable
              style={[
                styles.toggleChip,
                !isEssential && styles.toggleOptional,
              ]}
              onPress={() => setIsEssential(false)}
            >
              <Text style={styles.toggleText}>İsteğe Bağlı</Text>
            </Pressable>
          </View>

          <Pressable style={styles.addButton} onPress={handleAdd}>
            <Text style={styles.addButtonText}>Gider Kaydet</Text>
          </Pressable>
        </Card>

        {state.expenses.length === 0 ? (
          <EmptyState
            title="Henüz gider kaydı yok"
            description="Aylık kira, fatura, yeme-içme ve diğer giderlerini ekledikçe bütçe önerilerin netleşecek."
          />
        ) : (
          state.expenses.map((item) => (
            <Card key={item.id} style={styles.itemCard}>
              <View style={styles.itemLeft}>
                <Text style={styles.itemTitle}>{item.title}</Text>
                <Text style={styles.itemMeta}>
                  {getExpenseCategoryLabel(item.category)} ·{' '}
                  {item.isEssential ? 'Zorunlu' : 'İsteğe Bağlı'}
                </Text>
              </View>
              <View style={styles.itemRight}>
                <Text style={styles.itemAmount}>
                  -{formatCurrency(item.amount, currency)}
                </Text>
                <Pressable onPress={() => removeExpense(item.id)}>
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
  foodCard: { gap: spacing.sm },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
  sectionTitle: { color: colors.textPrimary, fontSize: 16, fontWeight: '700' },
  statusText: { fontSize: 13, fontWeight: '700' },
  helperText: { color: colors.textSecondary, fontSize: 12 },
  summaryRow: { flexDirection: 'row', gap: spacing.md },
  summaryCard: { flex: 1, gap: 4 },
  label: { color: colors.textSecondary, fontSize: 12 },
  metric: { fontSize: 20, fontWeight: '800' },
  form: { gap: spacing.md },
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
    borderColor: colors.warning,
  },
  catChipText: { color: colors.textSecondary, fontSize: 12 },
  catChipTextSelected: { color: colors.textPrimary, fontWeight: '600' },
  toggleRow: { flexDirection: 'row', gap: spacing.sm },
  toggleChip: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  toggleEssential: {
    backgroundColor: colors.warningSoft,
    borderColor: colors.warning,
  },
  toggleOptional: {
    backgroundColor: colors.purpleSoft,
    borderColor: colors.purple,
  },
  toggleText: { color: colors.textPrimary, fontSize: 13, fontWeight: '600' },
  addButton: {
    backgroundColor: colors.warning,
    borderRadius: radii.md,
    paddingVertical: 13,
    alignItems: 'center',
  },
  addButtonText: { color: colors.background, fontSize: 14, fontWeight: '700' },
  itemCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemLeft: { flex: 1, gap: 3 },
  itemTitle: { color: colors.textPrimary, fontSize: 15, fontWeight: '600' },
  itemMeta: { color: colors.textSecondary, fontSize: 12 },
  itemRight: { alignItems: 'flex-end', gap: 4 },
  itemAmount: { color: colors.warning, fontSize: 16, fontWeight: '700' },
  deleteText: { color: colors.danger, fontSize: 12, fontWeight: '600' },
});
