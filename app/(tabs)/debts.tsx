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
import { useFinance } from '@/context/FinanceContext';
import { colors, radii, spacing } from '@/theme/theme';
import {
  formatCurrency,
  formatPercent,
  parseAmountInput,
} from '@/utils/format';

export default function DebtsScreen() {
  const { state, summary, addDebt, payDebt, removeDebt } = useFinance();
  const currency = state.profile.currency;

  const [title, setTitle] = useState('');
  const [totalAmount, setTotalAmount] = useState('');
  const [monthlyPayment, setMonthlyPayment] = useState('');
  const [interestRate, setInterestRate] = useState('');

  const handleAdd = () => {
    const total = parseAmountInput(totalAmount);
    const monthly = parseAmountInput(monthlyPayment);
    if (total <= 0) return;

    const rate = parseAmountInput(interestRate);
    addDebt({
      title: title.trim() || 'Borç',
      totalAmount: total,
      remainingAmount: total,
      monthlyPayment: monthly > 0 ? monthly : Math.round(total / 12),
      interestRate: rate > 0 ? rate : undefined,
    });
    setTitle('');
    setTotalAmount('');
    setMonthlyPayment('');
    setInterestRate('');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <ScreenHeader
          title="Borçlar"
          subtitle="Borç yükünü takip et ve taksit ödemelerini kaydet"
        />

        <View style={styles.summaryRow}>
          <Card style={styles.summaryCard}>
            <Text style={styles.label}>Toplam Kalan</Text>
            <Text style={[styles.metric, { color: colors.danger }]}>
              {formatCurrency(summary.totalRemainingDebt, currency)}
            </Text>
          </Card>
          <Card style={styles.summaryCard}>
            <Text style={styles.label}>Aylık Taksit ({formatPercent(summary.debtToIncomeRatio)})</Text>
            <Text style={[styles.metric, { color: colors.warning }]}>
              {formatCurrency(summary.totalMonthlyDebtPayments, currency)}
            </Text>
          </Card>
        </View>

        <Card style={styles.form}>
          <Text style={styles.sectionTitle}>Yeni Borç Ekle</Text>
          <TextInput
            style={styles.input}
            placeholder="Borç adı (Örn. Kredi Kartı, İhtiyaç Kredisi)"
            placeholderTextColor={colors.textMuted}
            value={title}
            onChangeText={setTitle}
          />
          <TextInput
            style={styles.input}
            placeholder="Toplam kalan borç tutarı (₺)"
            placeholderTextColor={colors.textMuted}
            value={totalAmount}
            onChangeText={setTotalAmount}
            keyboardType="numeric"
          />
          <TextInput
            style={styles.input}
            placeholder="Aylık taksit tutarı (₺)"
            placeholderTextColor={colors.textMuted}
            value={monthlyPayment}
            onChangeText={setMonthlyPayment}
            keyboardType="numeric"
          />
          <TextInput
            style={styles.input}
            placeholder="Aylık faiz oranı % (opsiyonel)"
            placeholderTextColor={colors.textMuted}
            value={interestRate}
            onChangeText={setInterestRate}
            keyboardType="numeric"
          />
          <Pressable style={styles.addButton} onPress={handleAdd}>
            <Text style={styles.addButtonText}>Borç Kaydet</Text>
          </Pressable>
        </Card>

        {state.debts.length === 0 ? (
          <EmptyState
            title="Borç kaydın bulunmuyor"
            description="Harika! Borçların varsa buraya ekleyerek gelirine göre güvenli harcama limitini hesaplatabilirsin."
          />
        ) : (
          state.debts.map((debt) => {
            const paidRatio =
              debt.totalAmount > 0
                ? (debt.totalAmount - debt.remainingAmount) / debt.totalAmount
                : 0;
            const monthsLeft =
              debt.monthlyPayment > 0
                ? Math.ceil(debt.remainingAmount / debt.monthlyPayment)
                : 0;

            return (
              <Card key={debt.id} style={styles.debtCard}>
                <View style={styles.rowBetween}>
                  <View style={styles.flex}>
                    <Text style={styles.debtTitle}>{debt.title}</Text>
                    <Text style={styles.debtMeta}>
                      Aylık {formatCurrency(debt.monthlyPayment, currency)}
                      {debt.interestRate ? ` · %${debt.interestRate} faiz` : ''}
                      {monthsLeft > 0 ? ` · ~${monthsLeft} ay kaldı` : ' · Ödendi'}
                    </Text>
                  </View>
                  <Text style={styles.remainingAmount}>
                    {formatCurrency(debt.remainingAmount, currency)}
                  </Text>
                </View>

                <ProgressBar
                  progress={paidRatio}
                  color={colors.primary}
                  height={8}
                />

                <View style={styles.debtActions}>
                  {debt.remainingAmount > 0 ? (
                    <Pressable
                      style={styles.payButton}
                      onPress={() =>
                        payDebt(
                          debt.id,
                          Math.min(debt.monthlyPayment, debt.remainingAmount)
                        )
                      }
                    >
                      <Text style={styles.payButtonText}>
                        1 Taksit Öde (
                        {formatCurrency(
                          Math.min(debt.monthlyPayment, debt.remainingAmount),
                          currency
                        )}
                        )
                      </Text>
                    </Pressable>
                  ) : (
                    <Text style={styles.paidBadge}>Tamamlandı</Text>
                  )}

                  <Pressable onPress={() => removeDebt(debt.id)}>
                    <Text style={styles.deleteText}>Sil</Text>
                  </Pressable>
                </View>
              </Card>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: 32, gap: spacing.md },
  flex: { flex: 1 },
  summaryRow: { flexDirection: 'row', gap: spacing.md },
  summaryCard: { flex: 1, gap: 4 },
  label: { color: colors.textSecondary, fontSize: 12 },
  metric: { fontSize: 19, fontWeight: '800' },
  form: { gap: spacing.md },
  sectionTitle: { color: colors.textPrimary, fontSize: 16, fontWeight: '700' },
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
  addButton: {
    backgroundColor: colors.danger,
    borderRadius: radii.md,
    paddingVertical: 13,
    alignItems: 'center',
  },
  addButtonText: { color: colors.white, fontSize: 14, fontWeight: '700' },
  debtCard: { gap: spacing.md },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  debtTitle: { color: colors.textPrimary, fontSize: 16, fontWeight: '700' },
  debtMeta: { color: colors.textSecondary, fontSize: 12, marginTop: 2 },
  remainingAmount: { color: colors.danger, fontSize: 16, fontWeight: '800' },
  debtActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  payButton: {
    backgroundColor: colors.primarySoft,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: radii.sm,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  payButtonText: { color: colors.primary, fontSize: 12, fontWeight: '700' },
  paidBadge: { color: colors.primary, fontSize: 13, fontWeight: '700' },
  deleteText: { color: colors.danger, fontSize: 12, fontWeight: '600' },
});
