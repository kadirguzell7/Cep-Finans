import { FinanceInsight, FinanceState, FinanceSummary } from '@/types/finance';
import { formatCurrency, formatPercent } from '@/utils/format';

const DAYS_IN_MONTH = 30;

/**
 * Kullanıcının elindeki nakit, aktif/pasif gelirleri, giderleri ve borçlarına göre
 * nakit akışı, yeme-içme bütçesi, tasarruf hedefi ve finansal önerileri hesaplar.
 */
export function calculateFinanceSummary(state: FinanceState): FinanceSummary {
  const { profile, incomes, expenses, debts } = state;
  const currency = profile.currency;

  const monthlyIncomes = incomes.filter((i) => i.frequency === 'monthly');
  const totalActiveIncome = monthlyIncomes
    .filter((i) => i.type === 'active')
    .reduce((sum, item) => sum + item.amount, 0);

  const totalPassiveIncome = monthlyIncomes
    .filter((i) => i.type === 'passive')
    .reduce((sum, item) => sum + item.amount, 0);

  const totalMonthlyIncome = totalActiveIncome + totalPassiveIncome;
  const passiveIncomeRatio =
    totalMonthlyIncome > 0 ? totalPassiveIncome / totalMonthlyIncome : 0;

  const monthlyExpenses = expenses.filter((e) => e.frequency === 'monthly');
  const totalEssentialExpenses = monthlyExpenses
    .filter((e) => e.isEssential)
    .reduce((sum, item) => sum + item.amount, 0);

  const totalOptionalExpenses = monthlyExpenses
    .filter((e) => !e.isEssential)
    .reduce((sum, item) => sum + item.amount, 0);

  const totalFoodDrinkExpenses = monthlyExpenses
    .filter((e) => e.category === 'food_drink')
    .reduce((sum, item) => sum + item.amount, 0);

  const totalMonthlyExpenses = totalEssentialExpenses + totalOptionalExpenses;

  const totalRemainingDebt = debts.reduce(
    (sum, item) => sum + item.remainingAmount,
    0
  );
  const totalMonthlyDebtPayments = debts.reduce(
    (sum, item) => sum + item.monthlyPayment,
    0
  );

  const debtToIncomeRatio =
    totalMonthlyIncome > 0 ? totalMonthlyDebtPayments / totalMonthlyIncome : 0;

  const netWorth = profile.currentCash - totalRemainingDebt;
  const monthlyNetCashFlow =
    totalMonthlyIncome - totalMonthlyExpenses - totalMonthlyDebtPayments;

  // Sabit zorunlu giderler (yeme-içme hariç) + borç taksitleri düştükten sonra kalan havuz
  const fixedNonFoodEssentials = monthlyExpenses
    .filter((e) => e.isEssential && e.category !== 'food_drink')
    .reduce((sum, item) => sum + item.amount, 0);

  const disposableIncome = Math.max(
    0,
    totalMonthlyIncome - fixedNonFoodEssentials - totalMonthlyDebtPayments
  );

  // Hedef tasarruf: kullanıcının hedef oranını (varsayılan %20) baz alır;
  // ancak harcanabilir gelirin %45'ini geçmeyecek şekilde gerçekçi tutar.
  const desiredSavings = totalMonthlyIncome * profile.targetSavingsRate;
  const maxRealisticSavings = disposableIncome * 0.45;
  const recommendedMonthlySavings = Math.max(
    0,
    Math.min(desiredSavings, maxRealisticSavings)
  );

  // Tasarruf ayrıldıktan sonra günlük yaşam + yeme-içme için kalan bütçe
  const spendableAfterSavings = Math.max(
    0,
    disposableIncome - recommendedMonthlySavings
  );

  // Önerilen yeme-içme bütçesi: kalan harcanabilir bütçenin %55'i
  // (ancak toplam gelirin %25'ini aşmayacak şekilde dengelenir)
  const foodCapByIncome = totalMonthlyIncome * 0.25;
  const recommendedMonthlyFoodBudget = Math.max(
    0,
    Math.min(spendableAfterSavings * 0.55, foodCapByIncome)
  );
  const recommendedDailyFoodBudget =
    recommendedMonthlyFoodBudget / DAYS_IN_MONTH;

  // Tüm mevcut giderler ve önerilen tasarruf sonrası günlük serbest harcama limiti
  const remainingDiscretionaryPool = Math.max(
    0,
    totalMonthlyIncome -
      totalMonthlyExpenses -
      totalMonthlyDebtPayments -
      recommendedMonthlySavings
  );
  const safeDailyDiscretionarySpend =
    remainingDiscretionaryPool / DAYS_IN_MONTH;

  // Acil durum fonu hedefi: 3 aylık zorunlu gider + borç taksiti
  const monthlySurvivalCost = totalEssentialExpenses + totalMonthlyDebtPayments;
  const emergencyFundTarget = monthlySurvivalCost * 3;
  const emergencyFundMonthsCovered =
    monthlySurvivalCost > 0 ? profile.currentCash / monthlySurvivalCost : 0;

  const insights = buildInsights({
    currency,
    currentCash: profile.currentCash,
    totalMonthlyIncome,
    totalPassiveIncome,
    passiveIncomeRatio,
    totalFoodDrinkExpenses,
    recommendedMonthlyFoodBudget,
    recommendedDailyFoodBudget,
    recommendedMonthlySavings,
    monthlyNetCashFlow,
    totalRemainingDebt,
    debtToIncomeRatio,
    emergencyFundMonthsCovered,
    emergencyFundTarget,
  });

  return {
    currentCash: profile.currentCash,
    totalActiveIncome,
    totalPassiveIncome,
    totalMonthlyIncome,
    passiveIncomeRatio,
    totalEssentialExpenses,
    totalOptionalExpenses,
    totalFoodDrinkExpenses,
    totalMonthlyExpenses,
    totalRemainingDebt,
    totalMonthlyDebtPayments,
    debtToIncomeRatio,
    netWorth,
    monthlyNetCashFlow,
    disposableIncome,
    recommendedMonthlySavings,
    recommendedMonthlyFoodBudget,
    recommendedDailyFoodBudget,
    safeDailyDiscretionarySpend,
    emergencyFundTarget,
    emergencyFundMonthsCovered,
    insights,
  };
}

interface InsightInput {
  currency: FinanceState['profile']['currency'];
  currentCash: number;
  totalMonthlyIncome: number;
  totalPassiveIncome: number;
  passiveIncomeRatio: number;
  totalFoodDrinkExpenses: number;
  recommendedMonthlyFoodBudget: number;
  recommendedDailyFoodBudget: number;
  recommendedMonthlySavings: number;
  monthlyNetCashFlow: number;
  totalRemainingDebt: number;
  debtToIncomeRatio: number;
  emergencyFundMonthsCovered: number;
  emergencyFundTarget: number;
}

function buildInsights(input: InsightInput): FinanceInsight[] {
  const insights: FinanceInsight[] = [];

  if (input.totalMonthlyIncome <= 0) {
    insights.push({
      id: 'no-income',
      title: 'Aylık gelir kaydı ekleyin',
      description:
        'Yeme-içme bütçenizi ve birikim hedefinizi hesaplayabilmemiz için aktif veya pasif gelirlerinizi girin.',
      severity: 'info',
    });
    return insights;
  }

  // 1. Nakit akışı durumu
  if (input.monthlyNetCashFlow < 0) {
    insights.push({
      id: 'negative-cashflow',
      title: 'Aylık açık veriyorsunuz',
      description: `Giderleriniz ve borç taksitleriniz gelirinizi ${formatCurrency(
        Math.abs(input.monthlyNetCashFlow),
        input.currency
      )} aşıyor. İsteğe bağlı harcamaları kısmanız gerekiyor.`,
      severity: 'danger',
    });
  } else if (input.monthlyNetCashFlow >= input.recommendedMonthlySavings) {
    insights.push({
      id: 'healthy-savings',
      title: 'Birikim hedefinize ulaşabiliyorsunuz',
      description: `Bu ay en az ${formatCurrency(
        input.recommendedMonthlySavings,
        input.currency
      )} kenara koyabilir, elinizde ${formatCurrency(
        input.monthlyNetCashFlow - input.recommendedMonthlySavings,
        input.currency
      )} ek esneklik bırakabilirsiniz.`,
      severity: 'positive',
    });
  } else {
    insights.push({
      id: 'tight-savings',
      title: 'Tasarruf marjınız dar',
      description: `Önerilen aylık birikim ${formatCurrency(
        input.recommendedMonthlySavings,
        input.currency
      )}, ancak mevcut akışta ${formatCurrency(
        input.monthlyNetCashFlow,
        input.currency
      )} kalıyor.`,
      severity: 'warning',
    });
  }

  // 2. Yeme-içme bütçesi kontrolü
  if (input.recommendedMonthlyFoodBudget > 0) {
    if (input.totalFoodDrinkExpenses > input.recommendedMonthlyFoodBudget) {
      const over =
        input.totalFoodDrinkExpenses - input.recommendedMonthlyFoodBudget;
      insights.push({
        id: 'food-over-budget',
        title: 'Yeme-içme harcaması limitin üstünde',
        description: `Önerilen yeme-içme bütçeniz aylık ${formatCurrency(
          input.recommendedMonthlyFoodBudget,
          input.currency
        )} (günlük ${formatCurrency(
          input.recommendedDailyFoodBudget,
          input.currency
        )}). Şu an ${formatCurrency(over, input.currency)} fazlanız var.`,
        severity: 'warning',
      });
    } else {
      insights.push({
        id: 'food-ok',
        title: 'Günlük yeme-içme limitiniz dengeli',
        description: `Gelir ve borçlarınıza göre günde ortalama ${formatCurrency(
          input.recommendedDailyFoodBudget,
          input.currency
        )} (aylık ${formatCurrency(
          input.recommendedMonthlyFoodBudget,
          input.currency
        )}) yeme-içmeye ayırabilirsiniz.`,
        severity: 'positive',
      });
    }
  }

  // 3. Borç yükü kontrolü
  if (input.totalRemainingDebt > 0) {
    if (input.debtToIncomeRatio > 0.35) {
      insights.push({
        id: 'high-debt-ratio',
        title: 'Borç taksit yükü yüksek',
        description: `Gelirinizin ${formatPercent(
          input.debtToIncomeRatio
        )} kadarı borç taksitlerine gidiyor. Yüksek faizli borçları önceliklendirmeniz (çığ yöntemi) önerilir.`,
        severity: 'danger',
      });
    } else {
      insights.push({
        id: 'manageable-debt',
        title: 'Borç oranı kontrol altında',
        description: `Borç taksitleriniz gelirinizin ${formatPercent(
          input.debtToIncomeRatio
        )} seviyesinde. Ekstra gelirlerle erken kapama yapabilirsiniz.`,
        severity: 'info',
      });
    }
  }

  // 4. Pasif gelir dengesi
  if (input.totalPassiveIncome <= 0) {
    insights.push({
      id: 'no-passive-income',
      title: 'Pasif gelir kaynağınız henüz yok',
      description:
        'Tüm geliriniz aktif çalışmaya bağlı. Birikimlerinizin bir kısmını temettü, fon veya kira gibi pasif gelir araçlarına yönlendirebilirsiniz.',
      severity: 'info',
    });
  } else if (input.passiveIncomeRatio >= 0.2) {
    insights.push({
      id: 'strong-passive',
      title: 'Güçlü pasif gelir katkısı',
      description: `Toplam gelirinizin ${formatPercent(
        input.passiveIncomeRatio
      )} bölümü pasif kaynaklardan geliyor. Bu oran finansal özgürlük için çok sağlıklı.`,
      severity: 'positive',
    });
  }

  // 5. Acil durum fonu
  if (
    input.emergencyFundTarget > 0 &&
    input.emergencyFundMonthsCovered < 3
  ) {
    insights.push({
      id: 'emergency-fund',
      title: 'Acil durum fonunu güçlendirin',
      description: `Eldeki nakit (${formatCurrency(
        input.currentCash,
        input.currency
      )}), zorunlu gider ve borçlarınızı yaklaşık ${input.emergencyFundMonthsCovered.toFixed(
        1
      )} ay karşılıyor. Hedef: en az 3 ay (${formatCurrency(
        input.emergencyFundTarget,
        input.currency
      )}).`,
      severity: 'warning',
    });
  }

  return insights;
}
