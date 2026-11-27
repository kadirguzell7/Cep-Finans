import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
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
import { useFinance } from '@/context/FinanceContext';
import { colors, radii, spacing } from '@/theme/theme';
import { parseAmountInput } from '@/utils/format';

export default function OnboardingScreen() {
  const router = useRouter();
  const { completeOnboarding, loadDemoData } = useFinance();

  const [name, setName] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [currentCash, setCurrentCash] = useState('');
  const [activeIncome, setActiveIncome] = useState('');
  const [passiveIncome, setPassiveIncome] = useState('');
  const [fixedExpense, setFixedExpense] = useState('');
  const [foodExpense, setFoodExpense] = useState('');
  const [debtTotal, setDebtTotal] = useState('');
  const [debtMonthly, setDebtMonthly] = useState('');

  const handleComplete = () => {
    completeOnboarding({
      name,
      jobTitle,
      currentCash: parseAmountInput(currentCash),
      initialActiveIncome: parseAmountInput(activeIncome),
      initialPassiveIncome: parseAmountInput(passiveIncome),
      initialFixedExpense: parseAmountInput(fixedExpense),
      initialFoodExpense: parseAmountInput(foodExpense),
      initialDebtRemaining: parseAmountInput(debtTotal),
      initialDebtMonthly: parseAmountInput(debtMonthly),
    });
    router.replace('/(tabs)');
  };

  const handleLoadDemo = () => {
    loadDemoData();
    router.replace('/(tabs)');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.badge}>FİKİR FİNANS</Text>
          <Text style={styles.title}>Finansal Profilini Oluştur</Text>
          <Text style={styles.subtitle}>
            Gelirini, işini, elindeki nakiti, giderlerini ve borçlarını gir.
            Uygulama sana yeme-içme limitini ve birikim planını anında çıkarsın.
          </Text>

          <Card style={styles.section}>
            <Text style={styles.sectionTitle}>1. Profil ve Eldeki Nakit</Text>
            <Field
              label="Adın"
              placeholder="Örn. Kadir"
              value={name}
              onChangeText={setName}
            />
            <Field
              label="İşin / Mesleğin"
              placeholder="Örn. Yazılım Geliştirici, Öğrenci..."
              value={jobTitle}
              onChangeText={setJobTitle}
            />
            <Field
              label="Elinde Şu An Ne Kadar Para Var? (₺)"
              placeholder="Örn. 25000"
              value={currentCash}
              onChangeText={setCurrentCash}
              keyboardType="numeric"
            />
          </Card>

          <Card style={styles.section}>
            <Text style={styles.sectionTitle}>2. Aylık Gelirlerin</Text>
            <Field
              label="Aktif Gelir (Maaş, Freelance vb.) (₺)"
              placeholder="Örn. 50000"
              value={activeIncome}
              onChangeText={setActiveIncome}
              keyboardType="numeric"
            />
            <Field
              label="Pasif Gelir (Kira, Temettü, Faiz vb.) (₺)"
              placeholder="Örn. 5000 (yoksa boş bırak)"
              value={passiveIncome}
              onChangeText={setPassiveIncome}
              keyboardType="numeric"
            />
          </Card>

          <Card style={styles.section}>
            <Text style={styles.sectionTitle}>3. Aylık Giderler ve Borçlar</Text>
            <Field
              label="Sabit Zorunlu Giderler (Kira, Fatura vb.) (₺)"
              placeholder="Örn. 18000"
              value={fixedExpense}
              onChangeText={setFixedExpense}
              keyboardType="numeric"
            />
            <Field
              label="Mevcut Aylık Yeme-İçme Harcaman (₺)"
              placeholder="Örn. 9000"
              value={foodExpense}
              onChangeText={setFoodExpense}
              keyboardType="numeric"
            />
            <Field
              label="Toplam Kalan Borcun (₺)"
              placeholder="Örn. 40000 (yoksa boş bırak)"
              value={debtTotal}
              onChangeText={setDebtTotal}
              keyboardType="numeric"
            />
            <Field
              label="Aylık Borç Ödemen (₺)"
              placeholder="Örn. 5000"
              value={debtMonthly}
              onChangeText={setDebtMonthly}
              keyboardType="numeric"
            />
          </Card>

          <Pressable style={styles.primaryButton} onPress={handleComplete}>
            <Text style={styles.primaryButtonText}>
              Analizi Başlat ve Uygulamaya Gir
            </Text>
          </Pressable>

          <Pressable style={styles.secondaryButton} onPress={handleLoadDemo}>
            <Text style={styles.secondaryButtonText}>
              Örnek Demo Verisiyle Hızlıca İncele
            </Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

interface FieldProps {
  label: string;
  placeholder: string;
  value: string;
  onChangeText: (text: string) => void;
  keyboardType?: 'default' | 'numeric';
}

function Field({
  label,
  placeholder,
  value,
  onChangeText,
  keyboardType = 'default',
}: FieldProps) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={styles.input}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  content: {
    padding: spacing.xl,
    paddingBottom: 48,
    gap: spacing.lg,
  },
  badge: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.5,
  },
  title: {
    color: colors.textPrimary,
    fontSize: 28,
    fontWeight: '800',
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 21,
  },
  section: {
    gap: spacing.md,
  },
  sectionTitle: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: '700',
  },
  field: {
    gap: spacing.xs,
  },
  label: {
    color: colors.textSecondary,
    fontSize: 13,
    fontWeight: '500',
  },
  input: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    color: colors.textPrimary,
    fontSize: 15,
  },
  primaryButton: {
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    paddingVertical: 15,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: colors.background,
    fontSize: 15,
    fontWeight: '700',
  },
  secondaryButton: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingVertical: 14,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: colors.secondary,
    fontSize: 14,
    fontWeight: '600',
  },
});
