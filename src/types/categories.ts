import { Ionicons } from '@expo/vector-icons';

export type Category = 'Food' | 'Transport' | 'Entertainment' | 'Transfer' | 'Deposit' | 'Other';

export const DEFAULT_CATEGORIES: Category[] = ['Food', 'Transport', 'Entertainment', 'Transfer', 'Deposit', 'Other'];

export const CATEGORY_META: Record<Category, { label: string; icon: keyof typeof Ionicons.glyphMap; color: string } > = {
  Food: { label: 'Еда', icon: 'fast-food', color: '#F59E0B' },
  Transport: { label: 'Транспорт', icon: 'bus', color: '#22D3EE' },
  Entertainment: { label: 'Развлечения', icon: 'game-controller', color: '#A78BFA' },
  Transfer: { label: 'Перевод', icon: 'swap-horizontal', color: '#6366F1' },
  Deposit: { label: 'Пополнение', icon: 'arrow-down-circle', color: '#10B981' },
  Other: { label: 'Другое', icon: 'ellipse', color: '#94A3B8' }
};
