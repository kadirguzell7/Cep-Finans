import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card } from '@/components/Card';
import { ProgressBar } from '@/components/ProgressBar';
import { ScreenHeader } from '@/components/ScreenHeader';
import { useFinance } from '@/context/FinanceContext';
import { colors, radii, spacing } from '@/theme/theme';
import { InsightSeverity } from '@/types/finance';
import { formatCurrency, formatPercent } from '@/utils/format';

const SEVERITY_COLORS: Record<
  InsightSeverity,
  { border: string; bg: string; title: string }
> = {
  positive: {
    border: colors.primary,
    bg: colors.primarySoft,
    title: colors.primary,
  },
  info: {
    border: colors.secondary,
    bg: colors.secondarySoft,
    title: colors.secondary,
  },
  warning: {
    border: colors.warning,
    bg: colors.warningSoft,
    title: colors.warning,
  },
  danger: {
    border: colors.danger,
    bg: colors.dangerSoft,
    title: colors.danger,
  },
};

export default function DashboardScreen() {
  const { state, summary } = useFinance();
  const currency = state.profile.currency;

  const cashFlowPositive = summary.monthlyNetCashFlow >= 0;

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <ScreenHeader
          title={`Merhaba, ${state.profile.name || 'Kullanıcı'}`}
          subtitle={state.profile.jobTitle || 'Kişisel Finans Özeti'}
        />

        {/* Ana Bakiye ve Net Değer Kartı */}
        <Card elevated style={styles.heroCard}>
          <Text style={styles.heroLabel}>Elimizdeki Mevcut Nakit</Text>
          <Text style={styles.heroAmount}>
            {formatCurrency(summary.currentCash, currency)}
          </Text>

          <View style={styles.heroRow}>
            <View style={styles.heroStat}>
              <Text style={styles.statLabel}>Net Değer</Text>
              <Text
                style={[
                  styles.statValue,
                  {
                    color:
                      summary.netWorth >= 0 ? colors.textPrimary : colors.danger,
                  },
                ]}
              >
                {formatCurrency(summary.netWorth, currency)}
              </Text>
            </View>
            <View style={styles.heroDivider} />
            <View style={styles.heroStat}>
              <Text style={styles.statLabel}>Aylık Net Akış</Text>
              <Text
                style={[
                  styles.statValue,
                  { color: cashFlowPositive ? colors.primary : colors.danger },
                ]}
              >
                {cashFlowPositive ? '+' : ''}
                {formatCurrency(summary.monthlyNetCashFlow, currency)}
              </Text>
            </View>
          </View>
        </Card>

        {/* Yeme-İçme & Tasarruf Öneri Kartları */}
        <View style={styles.gridRow}>
          <Card style={styles.gridCard}>
            <Text style={styles.cardTag}>YEME & İÇME LİMİTİ</Text>
            <Text style={[styles.bigMetric, { color: colors.secondary }]}>
              {formatCurrency(summary.recommendedDailyFoodBudget, currency)}
              <Text style={styles.unit}> / gün</Text>
            </Text>
            <Text style={styles.helperText}>
              Aylık öneri:{' '}
              {formatCurrency(summary.recommendedMonthlyFoodBudget, currency)}
            </Text>
          </Card>

          <Card style={styles.gridCard}>
            <Text style={styles.cardTag}>BİRİKTİRME HEDEFİ</Text>
            <Text style={[styles.bigMetric, { color: colors.primary }]}>
              {formatCurrency(summary.recommendedMonthlySavings, currency)}
              <Text style={styles.unit}> / ay</Text>
            </Text>
            <Text style={styles.helperText}>
              Günlük serbest limit:{' '}
              {formatCurrency(summary.safeDailyDiscretionarySpend, currency)}
            </Text>
          </Card>
        </View>

        {/* Aktif vs Pasif Gelir Özeti */}
        <Card style={styles.block}>
          <View style={styles.rowBetween}>
            <Text style={styles.sectionTitle}>Aktif / Pasif Gelir Dengesi</Text>
            <Text style={styles.badgeText}>
              Pasif: {formatPercent(summary.passiveIncomeRatio)}
            </Text>
          </View>

          <ProgressBar
            progress={summary.passiveIncomeRatio}
            color={colors.secondary}
            height={10}
          />

          <View style={styles.splitRow}>
            <View>
              <Text style={styles.statLabel}>Aktif Gelir</Text>
              <Text style={styles.subAmount}>
                {formatCurrency(summary.totalActiveIncome, currency)}
              </Text>
            </View>
            <View style={styles.alignRight}>
              <Text style={styles.statLabel}>Pasif Gelir</Text>
              <Text style={[styles.subAmount, { color: colors.secondary }]}>
                {formatCurrency(summary.totalPassiveIncome, currency)}
              </Text>
            </View>
          </View>
        </Card>

        {/* Aylık Nakit Özeti */}
        <Card style={styles.block}>
          <Text style={styles.sectionTitle}>Aylık Özet</Text>
          <SummaryLine
            label="Toplam Aylık Gelir"
            value={formatCurrency(summary.totalMonthlyIncome, currency)}
            valueColor={colors.primary}
          />
          <SummaryLine
            label="Toplam Aylık Gider"
            value={`-${formatCurrency(summary.totalMonthlyExpenses, currency)}`}
            valueColor={colors.warning}
          />
          <SummaryLine
            label="Aylık Borç Taksitleri"
            value={`-${formatCurrency(summary.totalMonthlyDebtPayments, currency)}`}
            valueColor={colors.danger}
          />
          <SummaryLine
            label="Toplam Kalan Borç"
            value={formatCurrency(summary.totalRemainingDebt, currency)}
            valueColor={colors.textSecondary}
          />
        </Card>

        {/* Akıllı Öneriler */}
        <View style={styles.insightsSection}>
          <Text style={styles.sectionTitle}>Uygulama Önerileri</Text>
          {summary.insights.map((insight) => {
            const palette = SEVERITY_COLORS[insight.severity];
            return (
              <View
                key={insight.id}
                style={[
                  styles.insightCard,
                  {
                    backgroundColor: palette.bg,
                    borderLeftColor: palette.border,
                  },
                ]}
              >
                <Text style={[styles.insightTitle, { color: palette.title }]}>
                  {insight.title}
                </Text>
                <Text style={styles.insightBody}>{insight.description}</Text>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function SummaryLine({
  label,
  value,
  valueColor,
}: {
  label: string;
  value: string;
  valueColor: string;
}) {
  return (
    <View style={styles.summaryLine}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={[styles.summaryValue, { color: valueColor }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: 32,
    gap: spacing.md,
  },
  heroCard: {
    gap: spacing.md,
  },
  heroLabel: {
    color: colors.textSecondary,
    fontSize: 13,
  },
  heroAmount: {
    color: colors.textPrimary,
    fontSize: 34,
    fontWeight: '800',
  },
  heroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  heroStat: {
    flex: 1,
  },
  heroDivider: {
    width: 1,
    height: 32,
    backgroundColor: colors.border,
    marginHorizontal: spacing.md,
  },
  statLabel: {
    color: colors.textSecondary,
    fontSize: 12,
  },
  statValue: {
    fontSize: 16,
    fontWeight: '700',
    marginTop: 2,
  },
  gridRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  gridCard: {
    flex: 1,
    gap: spacing.xs,
  },
  cardTag: {
    color: colors.textMuted,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  bigMetric: {
    fontSize: 20,
    fontWeight: '800',
  },
  unit: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  helperText: {
    color: colors.textSecondary,
    fontSize: 12,
    lineHeight: 16,
  },
  block: {
    gap: spacing.md,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: '700',
  },
  badgeText: {
    color: colors.secondary,
    fontSize: 12,
    fontWeight: '700',
  },
  splitRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  alignRight: {
    alignItems: 'flex-end',
  },
  subAmount: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: '700',
    marginTop: 2,
  },
  summaryLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryValue: {
    fontSize: 15,
    fontWeight: '700',
  },
  insightsSection: {
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  insightCard: {
    borderRadius: radii.md,
    borderLeftWidth: 4,
    padding: spacing.md,
    gap: 4,
  },
  insightTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  insightBody: {
    color: colors.textPrimary,
    fontSize: 13,
    lineHeight: 19,
  },
});
