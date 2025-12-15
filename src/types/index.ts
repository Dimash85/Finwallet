export type TransactionType = 'deposit' | 'withdraw' | 'transfer';
export type { Category } from './categories';
export type { Account, AccountType } from './accounts';

export interface Transaction {
  id: string;
  amount: number;
  type: TransactionType;
  user: number; // user id (for transfer: counterparty id)
  time: number;
  description?: string;
  category?: import('./categories').Category;
  accountId?: string; // Which account this transaction belongs to
}

export interface WalletUser {
  id: number;
  name: string;
}

export interface WalletState {
  balance: number;
  transactions: Transaction[];
  users: WalletUser[];
  currentUserId: number | null;
  accounts: import('./accounts').Account[];
  currentAccountId: string | null;
}
