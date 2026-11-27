import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { calculateFinanceSummary } from '@/engine/financeEngine';
import {
  DEMO_FINANCE_STATE,
  INITIAL_FINANCE_STATE,
  localFinanceRepository,
} from '@/storage/financeStorage';
import {
  DebtItem,
  ExpenseItem,
  FinanceState,
  FinanceSummary,
  IncomeItem,
  UserProfile,
} from '@/types/finance';
import { createId } from '@/utils/format';

interface FinanceContextValue {
  state: FinanceState;
  summary: FinanceSummary;
  isHydrated: boolean;
  updateProfile: (patch: Partial<UserProfile>) => void;
  completeOnboarding: (payload: {
    name: string;
    jobTitle: string;
    currentCash: number;
    initialActiveIncome?: number;
    initialPassiveIncome?: number;
    initialFixedExpense?: number;
    initialFoodExpense?: number;
    initialDebtRemaining?: number;
    initialDebtMonthly?: number;
  }) => void;
  addIncome: (item: Omit<IncomeItem, 'id' | 'createdAt'>) => void;
  removeIncome: (id: string) => void;
  addExpense: (item: Omit<ExpenseItem, 'id' | 'createdAt'>) => void;
  removeExpense: (id: string) => void;
  addDebt: (item: Omit<DebtItem, 'id' | 'createdAt'>) => void;
  payDebt: (id: string, amount: number) => void;
  removeDebt: (id: string) => void;
  loadDemoData: () => void;
  resetAllData: () => Promise<void>;
}

const FinanceContext = createContext<FinanceContextValue | null>(null);

export function FinanceProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<FinanceState>(INITIAL_FINANCE_STATE);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    let active = true;
    localFinanceRepository.load().then((loaded) => {
      if (active) {
        setState(loaded);
        setIsHydrated(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    localFinanceRepository.save(state).catch(() => {
      // Depolama hatası sessizce yutulur; ileride telemetry eklenebilir
    });
  }, [state, isHydrated]);

  const updateProfile = useCallback((patch: Partial<UserProfile>) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...patch },
    }));
  }, []);

  const completeOnboarding = useCallback(
    (payload: {
      name: string;
      jobTitle: string;
      currentCash: number;
      initialActiveIncome?: number;
      initialPassiveIncome?: number;
      initialFixedExpense?: number;
      initialFoodExpense?: number;
      initialDebtRemaining?: number;
      initialDebtMonthly?: number;
    }) => {
      const now = new Date().toISOString();
      const incomes: IncomeItem[] = [];
      const expenses: ExpenseItem[] = [];
      const debts: DebtItem[] = [];

      if (payload.initialActiveIncome && payload.initialActiveIncome > 0) {
        incomes.push({
          id: createId('inc'),
          title: payload.jobTitle
            ? `${payload.jobTitle} Geliri`
            : 'Ana Aktif Gelir',
          amount: payload.initialActiveIncome,
          type: 'active',
          category: 'salary',
          frequency: 'monthly',
          createdAt: now,
        });
      }

      if (payload.initialPassiveIncome && payload.initialPassiveIncome > 0) {
        incomes.push({
          id: createId('inc'),
          title: 'Pasif Gelir',
          amount: payload.initialPassiveIncome,
          type: 'passive',
          category: 'dividend',
          frequency: 'monthly',
          createdAt: now,
        });
      }

      if (payload.initialFixedExpense && payload.initialFixedExpense > 0) {
        expenses.push({
          id: createId('exp'),
          title: 'Sabit Zorunlu Giderler (Kira / Fatura)',
          amount: payload.initialFixedExpense,
          category: 'housing',
          isEssential: true,
          frequency: 'monthly',
          createdAt: now,
        });
      }

      if (payload.initialFoodExpense && payload.initialFoodExpense > 0) {
        expenses.push({
          id: createId('exp'),
          title: 'Yeme & İçme',
          amount: payload.initialFoodExpense,
          category: 'food_drink',
          isEssential: true,
          frequency: 'monthly',
          createdAt: now,
        });
      }

      if (payload.initialDebtRemaining && payload.initialDebtRemaining > 0) {
        debts.push({
          id: createId('debt'),
          title: 'Mevcut Borçlar',
          totalAmount: payload.initialDebtRemaining,
          remainingAmount: payload.initialDebtRemaining,
          monthlyPayment:
            payload.initialDebtMonthly && payload.initialDebtMonthly > 0
              ? payload.initialDebtMonthly
              : Math.round(payload.initialDebtRemaining / 12),
          createdAt: now,
        });
      }

      setState({
        profile: {
          name: payload.name.trim() || 'Kullanıcı',
          jobTitle: payload.jobTitle.trim() || 'Belirtilmedi',
          currentCash: Math.max(0, payload.currentCash),
          currency: 'TRY',
          targetSavingsRate: 0.2,
          onboardingCompleted: true,
        },
        incomes,
        expenses,
        debts,
      });
    },
    []
  );

  const addIncome = useCallback((item: Omit<IncomeItem, 'id' | 'createdAt'>) => {
    setState((prev) => ({
      ...prev,
      incomes: [
        {
          ...item,
          id: createId('inc'),
          createdAt: new Date().toISOString(),
        },
        ...prev.incomes,
      ],
    }));
  }, []);

  const removeIncome = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      incomes: prev.incomes.filter((i) => i.id !== id),
    }));
  }, []);

  const addExpense = useCallback(
    (item: Omit<ExpenseItem, 'id' | 'createdAt'>) => {
      setState((prev) => ({
        ...prev,
        expenses: [
          {
            ...item,
            id: createId('exp'),
            createdAt: new Date().toISOString(),
          },
          ...prev.expenses,
        ],
      }));
    },
    []
  );

  const removeExpense = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      expenses: prev.expenses.filter((e) => e.id !== id),
    }));
  }, []);

  const addDebt = useCallback((item: Omit<DebtItem, 'id' | 'createdAt'>) => {
    setState((prev) => ({
      ...prev,
      debts: [
        {
          ...item,
          id: createId('debt'),
          createdAt: new Date().toISOString(),
        },
        ...prev.debts,
      ],
    }));
  }, []);

  const payDebt = useCallback((id: string, amount: number) => {
    if (amount <= 0) return;
    setState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        currentCash: Math.max(0, prev.profile.currentCash - amount),
      },
      debts: prev.debts.map((debt) =>
        debt.id === id
          ? {
              ...debt,
              remainingAmount: Math.max(0, debt.remainingAmount - amount),
            }
          : debt
      ),
    }));
  }, []);

  const removeDebt = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      debts: prev.debts.filter((d) => d.id !== id),
    }));
  }, []);

  const loadDemoData = useCallback(() => {
    setState(DEMO_FINANCE_STATE);
  }, []);

  const resetAllData = useCallback(async () => {
    await localFinanceRepository.clear();
    setState(INITIAL_FINANCE_STATE);
  }, []);

  const summary = useMemo(() => calculateFinanceSummary(state), [state]);

  const value = useMemo(
    () => ({
      state,
      summary,
      isHydrated,
      updateProfile,
      completeOnboarding,
      addIncome,
      removeIncome,
      addExpense,
      removeExpense,
      addDebt,
      payDebt,
      removeDebt,
      loadDemoData,
      resetAllData,
    }),
    [
      state,
      summary,
      isHydrated,
      updateProfile,
      completeOnboarding,
      addIncome,
      removeIncome,
      addExpense,
      removeExpense,
      addDebt,
      payDebt,
      removeDebt,
      loadDemoData,
      resetAllData,
    ]
  );

  return (
    <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>
  );
}

export function useFinance(): FinanceContextValue {
  const ctx = useContext(FinanceContext);
  if (!ctx) {
    throw new Error('useFinance must be used inside a FinanceProvider');
  }
  return ctx;
}
