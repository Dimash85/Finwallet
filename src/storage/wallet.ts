import { useEffect, useSyncExternalStore, useMemo } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Transaction, WalletState, WalletUser } from '@types';
import type { Category } from '../types/categories';
import { DEFAULT_ACCOUNTS, Account } from '../types/accounts';

const BAL_KEY = 'wallet.balance';
const TX_KEY = 'wallet.transactions';
const USERS_KEY = 'wallet.users';
const CURRENT_USER_KEY = 'wallet.currentUserId';
const ACCOUNTS_KEY = 'wallet.accounts';
const CURRENT_ACCOUNT_KEY = 'wallet.currentAccountId';

type Listener = () => void;
let state: WalletState = { 
  balance: 0, 
  transactions: [], 
  users: [], 
  currentUserId: null,
  accounts: [],
  currentAccountId: null
};
const listeners = new Set<Listener>();
let hasInitialized = false;

function emit() {
  for (const l of Array.from(listeners)) l();
}

function ensureDefaults() {
  if (state.users.length === 0) {
    state.users = [
      { id: 1, name: 'Alice' },
      { id: 2, name: 'Bob' }
    ];
  }
  if (state.currentUserId == null) state.currentUserId = state.users[0]?.id ?? null;
  if (state.accounts.length === 0) {
    state.accounts = DEFAULT_ACCOUNTS.map(a => ({ ...a }));
  }
  if (state.currentAccountId == null) state.currentAccountId = state.accounts[0]?.id ?? null;
}

async function loadOnce() {
  if (hasInitialized) return;
  hasInitialized = true;
  try {
    const [rawBal, rawTx, rawUsers, rawCurrent, rawAccounts, rawCurrentAccount] = await Promise.all([
      AsyncStorage.getItem(BAL_KEY),
      AsyncStorage.getItem(TX_KEY),
      AsyncStorage.getItem(USERS_KEY),
      AsyncStorage.getItem(CURRENT_USER_KEY),
      AsyncStorage.getItem(ACCOUNTS_KEY),
      AsyncStorage.getItem(CURRENT_ACCOUNT_KEY)
    ]);
    state.balance = rawBal ? parseFloat(rawBal) : 0;
    state.transactions = rawTx ? JSON.parse(rawTx) : [];
    state.users = rawUsers ? JSON.parse(rawUsers) : [];
    state.currentUserId = rawCurrent ? Number(rawCurrent) : null;
    state.accounts = rawAccounts ? JSON.parse(rawAccounts) : [];
    state.currentAccountId = rawCurrentAccount || null;
  } catch {}
  ensureDefaults();
  emit();
}

async function persist(keys?: Array<'balance' | 'transactions' | 'users' | 'current' | 'accounts' | 'currentAccount'>) {
  try {
    const toSet: [string, string][] = [];
    const setAll = !keys;
    if (setAll || keys?.includes('transactions')) toSet.push([TX_KEY, JSON.stringify(state.transactions)]);
    if (setAll || keys?.includes('balance')) toSet.push([BAL_KEY, String(state.balance)]);
    if (setAll || keys?.includes('users')) toSet.push([USERS_KEY, JSON.stringify(state.users)]);
    if (setAll || keys?.includes('current')) toSet.push([CURRENT_USER_KEY, String(state.currentUserId ?? '')]);
    if (setAll || keys?.includes('accounts')) toSet.push([ACCOUNTS_KEY, JSON.stringify(state.accounts)]);
    if (setAll || keys?.includes('currentAccount')) toSet.push([CURRENT_ACCOUNT_KEY, String(state.currentAccountId ?? '')]);
    if (toSet.length) await AsyncStorage.multiSet(toSet);
  } catch {}
}

function nextId(collection: { id: number }[]): number {
  return collection.reduce((max, item) => Math.max(max, item.id), 0) + 1;
}

export const walletStore = {
  subscribe(cb: Listener) {
    listeners.add(cb);
    return () => listeners.delete(cb);
  },
  getSnapshot() {
    return state;
  },
  async deposit(amount: number, description?: string, category?: Category) {
    ensureDefaults();
    if (!state.currentUserId || !state.currentAccountId) return;
    const tx: Transaction = {
      id: Math.random().toString(36).slice(2),
      amount,
      type: 'deposit',
      user: state.currentUserId,
      time: Date.now(),
      description,
      category: category || 'Deposit',
      accountId: state.currentAccountId
    };
    const updatedAccounts = state.accounts.map(acc =>
      acc.id === state.currentAccountId ? { ...acc, balance: acc.balance + amount } : acc
    );
    state = { ...state, balance: state.balance + amount, accounts: updatedAccounts, transactions: [tx, ...state.transactions] };
    emit();
    await persist();
  },
  async withdraw(amount: number, description?: string, category?: Category) {
    ensureDefaults();
    if (!state.currentUserId || !state.currentAccountId) return;
    const tx: Transaction = {
      id: Math.random().toString(36).slice(2),
      amount,
      type: 'withdraw',
      user: state.currentUserId,
      time: Date.now(),
      description,
      category: category || 'Other',
      accountId: state.currentAccountId
    };
    const updatedAccounts = state.accounts.map(acc =>
      acc.id === state.currentAccountId ? { ...acc, balance: acc.balance - amount } : acc
    );
    state = { ...state, balance: state.balance - amount, accounts: updatedAccounts, transactions: [tx, ...state.transactions] };
    emit();
    await persist();
  },
  async transfer(toUserId: number, amount: number, description?: string, category?: Category) {
    ensureDefaults();
    if (!state.currentUserId || !state.currentAccountId) return;
    const tx: Transaction = {
      id: Math.random().toString(36).slice(2),
      amount,
      type: 'transfer',
      user: toUserId,
      time: Date.now(),
      description,
      category: category || 'Transfer',
      accountId: state.currentAccountId
    };
    const updatedAccounts = state.accounts.map(acc =>
      acc.id === state.currentAccountId ? { ...acc, balance: acc.balance - amount } : acc
    );
    state = { ...state, balance: state.balance - amount, accounts: updatedAccounts, transactions: [tx, ...state.transactions] };
    emit();
    await persist();
  },
  async addUser(name: string): Promise<number> {
    const newId = nextId(state.users);
    const user: WalletUser = { id: newId, name };
    state = { ...state, users: [...state.users, user] };
    emit();
    await persist(['users']);
    return newId;
  },
  async setCurrentUser(id: number) {
    state = { ...state, currentUserId: id };
    emit();
    await persist(['current']);
  },
  getUserName(id?: number | null) {
    if (!id && id !== 0) return '';
    return state.users.find(u => u.id === id)?.name || '';
  },
  async remove(id: string) {
    const tx = state.transactions.find(t => t.id === id);
    if (!tx) return;
    let bal = state.balance;
    if (tx.type === 'deposit') bal -= tx.amount;
    else if (tx.type === 'withdraw' || tx.type === 'transfer') bal += tx.amount;
    state = { ...state, balance: bal, transactions: state.transactions.filter(t => t.id !== id) };
    emit();
    await persist();
  },
  async reset() {
    state = { balance: 0, transactions: [], users: [], currentUserId: null, accounts: [], currentAccountId: null };
    ensureDefaults();
    emit();
    await persist();
  },
  async setCurrentAccount(accountId: string) {
    state = { ...state, currentAccountId: accountId };
    emit();
    await persist(['currentAccount']);
  },
  async addVirtualCard(name: string): Promise<string> {
    const id = 'card_' + Math.random().toString(36).slice(2);
    const last4 = String(Math.floor(1000 + Math.random() * 9000));
    const card: Account = {
      id,
      name,
      type: 'card',
      balance: 0,
      cardNumber: `•••• ${last4}`,
      color: '#8B5CF6',
      icon: 'card-outline'
    };
    state = { ...state, accounts: [...state.accounts, card] };
    emit();
    await persist(['accounts']);
    return id;
  },
  getAccount(id?: string | null) {
    if (!id) return null;
    return state.accounts.find(a => a.id === id) || null;
  }
};

export function useWallet() {
  useEffect(() => {
    loadOnce();
  }, []);
  const snapshot = useSyncExternalStore(walletStore.subscribe, walletStore.getSnapshot, walletStore.getSnapshot);
  return useMemo(() => ({
    ...snapshot,
    deposit: walletStore.deposit,
    withdraw: walletStore.withdraw,
    transfer: walletStore.transfer,
    remove: walletStore.remove,
    addUser: walletStore.addUser,
    setCurrentUser: walletStore.setCurrentUser,
    getUserName: walletStore.getUserName,
    reset: walletStore.reset,
    setCurrentAccount: walletStore.setCurrentAccount,
    addVirtualCard: walletStore.addVirtualCard,
    getAccount: walletStore.getAccount
  }), [snapshot]);
}
