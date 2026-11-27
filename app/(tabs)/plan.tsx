import React, { useEffect, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Card } from '@/components/Card';
import { ProgressBar } from '@/components/ProgressBar';
import { ScreenHeader } from '@/components/ScreenHeader';
import { useFinance } from '@/context/FinanceContext';
import { colors, radii, spacing } from '@/theme/theme';
import {
  formatCurrency,
  formatPercent,
  parseAmountInput,
} from '@/utils/format';

const SAVINGS_RATE_OPTIONS = [0.1, 0.2, 0.3, 0.4];

export default function PlanScreen() {
  const router = useRouter();
  const { state, summary, updateProfile, loadDemoData, resetAllData } =
    useFinance();
  const currency = state.profile.currency;

  const [cashInput, setCashInput] = useState(
    String(Math.round(state.profile.currentCash))
  );
  const [jobInput, setJobInput] = useState(state.profile.jobTitle);

  useEffect(() => {
    setCashInput(String(Math.round(state.profile.currentCash)));
    setJobInput(state.profile.jobTitle);
  }, [state.profile.currentCash, state.profile.jobTitle]);

  const handleSaveProfile = () => {
    updateProfile({
      currentCash: parseAmountInput(cashInput),
      jobTitle: jobInput.trim() || state.profile.jobTitle,
    });
  };

  const handleReset = async () => {
    await resetAllData();
    router.replace('/onboarding');
  };

  const emergencyRatio =
    summary.emergencyFundTarget > 0
      ? summary.currentCash / summary.emergencyFundTarget
      : 0;

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <ScreenHeader
          title="Finansal Plan & Profil"
          subtitle="Tasarruf hedefini, eldeki nakiti ve güvenlik fonunu yönet"
        />

        {/* Acil Durum Fonu */}
        <Card style={styles.block}>
          <View style={styles.rowBetween}>
            <Text style={styles.sectionTitle}>Acil Durum Fonu (3 Ay)</Text>
            <Text style={styles.highlight}>
              {summary.emergencyFundMonthsCovered.toFixed(1)} ay
            </Text>
          </View>
          <ProgressBar
            progress={Math.min(1, emergencyRatio)}
            color={emergencyRatio >= 1 ? colors.primary : colors.warning}
            height={10}
          />
          <Text style={styles.helperText}>
            Mevcut nakit: {formatCurrency(summary.currentCash, currency)} /
            Hedef: {formatCurrency(summary.emergencyFundTarget, currency)}
          </Text>
        </Card>

        {/* Tasarruf Hedef Oranı */}
        <Card style={styles.block}>
          <Text style={styles.sectionTitle}>Aylık Birikim Hedef Oranı</Text>
          <Text style={styles.helperText}>
            Gelirinin ne kadarını biriktirmek istediğini seç; uygulama günlük
            yeme-içme limitini buna göre yeniden hesaplar.
          </Text>
          <View style={styles.rateRow}>
            {SAVINGS_RATE_OPTIONS.map((rate) => {
              const selected =
                Math.abs(state.profile.targetSavingsRate - rate) < 0.01;
              return (
                <Pressable
                  key={rate}
                  style={[styles.rateChip, selected && styles.rateChipSelected]}
                  onPress={() => updateProfile({ targetSavingsRate: rate })}
                >
                  <Text
                    style={[
                      styles.rateText,
                      selected && styles.rateTextSelected,
                    ]}
                  >
                    {formatPercent(rate)}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </Card>

        {/* Profil ve Nakit Güncelleme */}
        <Card style={styles.block}>
          <Text style={styles.sectionTitle}>Profil ve Eldeki Nakit</Text>
          <Text style={styles.label}>Meslek / İş</Text>
          <TextInput
            style={styles.input}
            value={jobInput}
            onChangeText={setJobInput}
            placeholder="Mesleğin"
            placeholderTextColor={colors.textMuted}
          />
          <Text style={styles.label}>Eldeki Güncel Nakit (₺)</Text>
          <TextInput
            style={styles.input}
            value={cashInput}
            onChangeText={setCashInput}
            keyboardType="numeric"
            placeholder="0"
            placeholderTextColor={colors.textMuted}
          />
          <Pressable style={styles.saveButton} onPress={handleSaveProfile}>
            <Text style={styles.saveButtonText}>Bilgileri Güncelle</Text>
          </Pressable>
        </Card>

        {/* Geliştirici / Hızlı İşlemler */}
        <Card style={styles.block}>
          <Text style={styles.sectionTitle}>Veri Yönetimi</Text>
          <Pressable
            style={styles.secondaryButton}
            onPress={() => {
              loadDemoData();
              setCashInput('45000');
              setJobInput('Yazılım Geliştirici');
            }}
          >
            <Text style={styles.secondaryButtonText}>Demo Verisi Yükle</Text>
          </Pressable>
          <Pressable style={styles.dangerButton} onPress={handleReset}>
            <Text style={styles.dangerButtonText}>
              Verileri Sıfırla ve Kurulumu Yeniden Başlat
            </Text>
          </Pressable>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: 32, gap: spacing.md },
  block: { gap: spacing.md },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: { color: colors.textPrimary, fontSize: 16, fontWeight: '700' },
  highlight: { color: colors.primary, fontSize: 15, fontWeight: '800' },
  helperText: { color: colors.textSecondary, fontSize: 13, lineHeight: 19 },
  rateRow: { flexDirection: 'row', gap: spacing.sm },
  rateChip: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  rateChipSelected: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primary,
  },
  rateText: { color: colors.textSecondary, fontSize: 14, fontWeight: '700' },
  rateTextSelected: { color: colors.primary },
  label: { color: colors.textSecondary, fontSize: 12 },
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
  saveButton: {
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    paddingVertical: 13,
    alignItems: 'center',
  },
  saveButtonText: { color: colors.background, fontSize: 14, fontWeight: '700' },
  secondaryButton: {
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingVertical: 12,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: colors.secondary,
    fontSize: 14,
    fontWeight: '600',
  },
  dangerButton: {
    backgroundColor: colors.dangerSoft,
    borderWidth: 1,
    borderColor: colors.danger,
    borderRadius: radii.md,
    paddingVertical: 12,
    alignItems: 'center',
  },
  dangerButtonText: { color: colors.danger, fontSize: 13, fontWeight: '700' },
});
