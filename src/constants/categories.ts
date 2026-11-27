import { ExpenseCategory, IncomeCategory } from '@/types/finance';

export const INCOME_CATEGORIES: {
  value: IncomeCategory;
  label: string;
  defaultType: 'active' | 'passive';
}[] = [
  { value: 'salary', label: 'Maaş', defaultType: 'active' },
  { value: 'freelance', label: 'Freelance / Proje', defaultType: 'active' },
  { value: 'side_hustle', label: 'Ek İş / Ticaret', defaultType: 'active' },
  { value: 'rental', label: 'Kira Geliri', defaultType: 'passive' },
  { value: 'dividend', label: 'Temettü / Hisse', defaultType: 'passive' },
  { value: 'interest', label: 'Faiz / Mevduat', defaultType: 'passive' },
  { value: 'royalty', label: 'Telif / Dijital Ürün', defaultType: 'passive' },
  { value: 'other', label: 'Diğer', defaultType: 'active' },
];

export const EXPENSE_CATEGORIES: {
  value: ExpenseCategory;
  label: string;
  defaultEssential: boolean;
}[] = [
  { value: 'food_drink', label: 'Yeme & İçme', defaultEssential: true },
  { value: 'housing', label: 'Kira / Barınma', defaultEssential: true },
  { value: 'bills', label: 'Faturalar & Abonelik', defaultEssential: true },
  { value: 'transport', label: 'Ulaşım', defaultEssential: true },
  { value: 'health', label: 'Sağlık', defaultEssential: true },
  { value: 'education', label: 'Eğitim', defaultEssential: true },
  { value: 'entertainment', label: 'Eğlence & Sosyal', defaultEssential: false },
  { value: 'shopping', label: 'Alışveriş', defaultEssential: false },
  { value: 'other', label: 'Diğer', defaultEssential: false },
];

export function getIncomeCategoryLabel(category: IncomeCategory): string {
  return INCOME_CATEGORIES.find((c) => c.value === category)?.label ?? 'Diğer';
}

export function getExpenseCategoryLabel(category: ExpenseCategory): string {
  return EXPENSE_CATEGORIES.find((c) => c.value === category)?.label ?? 'Diğer';
}
