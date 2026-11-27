import AsyncStorage from '@react-native-async-storage/async-storage';
import { FinanceState } from '@/types/finance';

const STORAGE_KEY = '@fikir_finans/state_v1';

export const INITIAL_FINANCE_STATE: FinanceState = {
  profile: {
    name: '',
    jobTitle: '',
    currentCash: 0,
    currency: 'TRY',
    targetSavingsRate: 0.2,
    onboardingCompleted: false,
  },
  incomes: [],
  expenses: [],
  debts: [],
};

export const DEMO_FINANCE_STATE: FinanceState = {
  profile: {
    name: 'Kadir',
    jobTitle: 'Yazılım Geliştirici',
    currentCash: 45000,
    currency: 'TRY',
    targetSavingsRate: 0.2,
    onboardingCompleted: true,
  },
  incomes: [
    {
      id: 'inc_demo_1',
      title: 'Aylık Maaş',
      amount: 58000,
      type: 'active',
      category: 'salary',
      frequency: 'monthly',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'inc_demo_2',
      title: 'Freelance Mobil Uygulama',
      amount: 12000,
      type: 'active',
      category: 'freelance',
      frequency: 'monthly',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'inc_demo_3',
      title: 'Temettü & Para Piyasası Fonu',
      amount: 6500,
      type: 'passive',
      category: 'dividend',
      frequency: 'monthly',
      createdAt: new Date().toISOString(),
    },
  ],
  expenses: [
    {
      id: 'exp_demo_1',
      title: 'Ev Kirası',
      amount: 18000,
      category: 'housing',
      isEssential: true,
      frequency: 'monthly',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'exp_demo_2',
      title: 'Market & Dışarıda Yeme-İçme',
      amount: 11500,
      category: 'food_drink',
      isEssential: true,
      frequency: 'monthly',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'exp_demo_3',
      title: 'Elektrik, Su, İnternet',
      amount: 3200,
      category: 'bills',
      isEssential: true,
      frequency: 'monthly',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'exp_demo_4',
      title: 'Ulaşım & Yakıt',
      amount: 3500,
      category: 'transport',
      isEssential: true,
      frequency: 'monthly',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'exp_demo_5',
      title: 'Kahve, Sinema & Sosyal',
      amount: 4000,
      category: 'entertainment',
      isEssential: false,
      frequency: 'monthly',
      createdAt: new Date().toISOString(),
    },
  ],
  debts: [
    {
      id: 'debt_demo_1',
      title: 'Kredi Kartı Taksitleri',
      totalAmount: 36000,
      remainingAmount: 24000,
      monthlyPayment: 6000,
      interestRate: 4.25,
      dueDay: 15,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'debt_demo_2',
      title: 'İhtiyaç Kredisi',
      totalAmount: 120000,
      remainingAmount: 78000,
      monthlyPayment: 6500,
      interestRate: 3.49,
      dueDay: 22,
      createdAt: new Date().toISOString(),
    },
  ],
};

/**
 * Repository arayüzü: İleride backend (Supabase / Firebase / REST API) eklendiğinde
 * yalnızca bu adaptör değiştirilerek tüm uygulama buluta taşınabilir.
 */
export interface FinanceRepository {
  load(): Promise<FinanceState>;
  save(state: FinanceState): Promise<void>;
  clear(): Promise<void>;
}

export const localFinanceRepository: FinanceRepository = {
  async load(): Promise<FinanceState> {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (!raw) return INITIAL_FINANCE_STATE;
      const parsed = JSON.parse(raw) as Partial<FinanceState>;
      return {
        profile: {
          ...INITIAL_FINANCE_STATE.profile,
          ...(parsed.profile ?? {}),
        },
        incomes: Array.isArray(parsed.incomes) ? parsed.incomes : [],
        expenses: Array.isArray(parsed.expenses) ? parsed.expenses : [],
        debts: Array.isArray(parsed.debts) ? parsed.debts : [],
      };
    } catch {
      return INITIAL_FINANCE_STATE;
    }
  },

  async save(state: FinanceState): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  },

  async clear(): Promise<void> {
    await AsyncStorage.removeItem(STORAGE_KEY);
  },
};
