export type AccountType = 'main' | 'savings' | 'card';

export interface Account {
  id: string;
  name: string;
  type: AccountType;
  balance: number;
  cardNumber?: string; // For virtual cards: masked format "•••• 1234"
  color: string; // Gradient/theme color
  icon: string; // Ionicons name
}

export const DEFAULT_ACCOUNTS: Account[] = [
  {
    id: 'main',
    name: 'Основной счёт',
    type: 'main',
    balance: 0,
    color: '#3B82F6',
    icon: 'wallet-outline'
  },
  {
    id: 'savings',
    name: 'Накопительный',
    type: 'savings',
    balance: 0,
    color: '#10B981',
    icon: 'trending-up-outline'
  }
];
