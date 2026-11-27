export type CurrencyCode = 'TRY' | 'USD' | 'EUR';

export type IncomeType = 'active' | 'passive';

export type IncomeCategory =
  | 'salary'
  | 'freelance'
  | 'side_hustle'
  | 'rental'
  | 'dividend'
  | 'interest'
  | 'royalty'
  | 'other';

export type ExpenseCategory =
  | 'food_drink'
  | 'housing'
  | 'bills'
  | 'transport'
  | 'health'
  | 'entertainment'
  | 'shopping'
  | 'education'
  | 'other';

export type Frequency = 'monthly' | 'one_time';

export interface UserProfile {
  name: string;
  jobTitle: string;
  currentCash: number;
  currency: CurrencyCode;
  targetSavingsRate: number; // 0.05 - 0.60 (default 0.20)
  onboardingCompleted: boolean;
}

export interface IncomeItem {
  id: string;
  title: string;
  amount: number;
  type: IncomeType;
  category: IncomeCategory;
  frequency: Frequency;
  createdAt: string;
}

export interface ExpenseItem {
  id: string;
  title: string;
  amount: number;
  category: ExpenseCategory;
  isEssential: boolean;
  frequency: Frequency;
  createdAt: string;
}

export interface DebtItem {
  id: string;
  title: string;
  totalAmount: number;
  remainingAmount: number;
  monthlyPayment: number;
  interestRate?: number;
  dueDay?: number;
  createdAt: string;
}

export interface FinanceState {
  profile: UserProfile;
  incomes: IncomeItem[];
  expenses: ExpenseItem[];
  debts: DebtItem[];
}

export type InsightSeverity = 'positive' | 'info' | 'warning' | 'danger';

export interface FinanceInsight {
  id: string;
  title: string;
  description: string;
  severity: InsightSeverity;
}

export interface FinanceSummary {
  currentCash: number;
  totalActiveIncome: number;
  totalPassiveIncome: number;
  totalMonthlyIncome: number;
  passiveIncomeRatio: number; // 0 - 1

  totalEssentialExpenses: number;
  totalOptionalExpenses: number;
  totalFoodDrinkExpenses: number;
  totalMonthlyExpenses: number;

  totalRemainingDebt: number;
  totalMonthlyDebtPayments: number;
  debtToIncomeRatio: number; // 0 - 1+

  netWorth: number;
  monthlyNetCashFlow: number;
  disposableIncome: number; // income - essential - debtPayments

  recommendedMonthlySavings: number;
  recommendedMonthlyFoodBudget: number;
  recommendedDailyFoodBudget: number;
  safeDailyDiscretionarySpend: number;

  emergencyFundTarget: number; // 3 months of essential + debt
  emergencyFundMonthsCovered: number;

  insights: FinanceInsight[];
}
