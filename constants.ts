import { Category } from './types';
import { 
  Utensils, 
  Bus, 
  BookOpen, 
  Gamepad2, 
  Shirt, 
  MoreHorizontal, 
  Wallet, 
  Gift, 
  Award,
  PiggyBank
} from 'lucide-react';

export const EXPENSE_CATEGORIES: Category[] = [
  { id: 'food', label: 'Jajan & Makan', icon: 'Utensils', color: 'bg-orange-100 text-orange-600', type: 'expense' },
  { id: 'transport', label: 'Transportasi', icon: 'Bus', color: 'bg-blue-100 text-blue-600', type: 'expense' },
  { id: 'school', label: 'Sekolah & Buku', icon: 'BookOpen', color: 'bg-yellow-100 text-yellow-600', type: 'expense' },
  { id: 'entertainment', label: 'Hiburan/Game', icon: 'Gamepad2', color: 'bg-purple-100 text-purple-600', type: 'expense' },
  { id: 'shopping', label: 'Belanja', icon: 'Shirt', color: 'bg-pink-100 text-pink-600', type: 'expense' },
  { id: 'saving', label: 'Tabungan', icon: 'PiggyBank', color: 'bg-emerald-100 text-emerald-600', type: 'expense' },
  { id: 'others_exp', label: 'Lainnya', icon: 'MoreHorizontal', color: 'bg-gray-100 text-gray-600', type: 'expense' },
];

export const INCOME_CATEGORIES: Category[] = [
  { id: 'allowance', label: 'Uang Saku', icon: 'Wallet', color: 'bg-green-100 text-green-600', type: 'income' },
  { id: 'gift', label: 'Hadiah', icon: 'Gift', color: 'bg-teal-100 text-teal-600', type: 'income' },
  { id: 'parttime', label: 'Kerja/Jualan', icon: 'Award', color: 'bg-indigo-100 text-indigo-600', type: 'income' },
  { id: 'others_inc', label: 'Lainnya', icon: 'MoreHorizontal', color: 'bg-gray-100 text-gray-600', type: 'income' },
];

export const ALL_CATEGORIES = [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES];