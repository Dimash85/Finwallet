import React, { createContext, useContext, useEffect, useReducer, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Transaction {
  id: string;
  amount: number;
  description: string;
  type: 'income' | 'expense';
  createdAt: number;
}

interface State {
  transactions: Transaction[];
}

const initialState: State = { transactions: [] };

 type Action =
  | { type: 'ADD'; payload: Omit<Transaction, 'id' | 'createdAt'> }
  | { type: 'REMOVE'; payload: { id: string } };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'ADD': {
      const newTx: Transaction = {
        id: Math.random().toString(36).slice(2),
        createdAt: Date.now(),
        ...action.payload
      };
      return { ...state, transactions: [newTx, ...state.transactions] };
    }
    case 'REMOVE': {
      return { ...state, transactions: state.transactions.filter(t => t.id !== action.payload.id) };
    }
    default:
      return state;
  }
}

interface ContextValue extends State {
  addTransaction: (data: Omit<Transaction, 'id' | 'createdAt'>) => void;
  removeTransaction: (id: string) => void;
  topUp: (amount: number, description?: string) => void;
  transfer: (to: string, amount: number, description?: string) => void;
}

const TransactionsContext = createContext<ContextValue | undefined>(undefined);

export const TransactionsProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(reducer, initialState);

  const addTransaction = (data: Omit<Transaction, 'id' | 'createdAt'>) => dispatch({ type: 'ADD', payload: data });
  const removeTransaction = (id: string) => dispatch({ type: 'REMOVE', payload: { id } });

  // Convenience actions
  const topUp = (amount: number, description = 'Top up') =>
    addTransaction({ amount, description, type: 'income' });

  const transfer = (to: string, amount: number, description = '') =>
    addTransaction({ amount, description: description || `Transfer to ${to}` , type: 'expense' });

  // Persistence: load on mount
  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem('finwallet:transactions');
        if (raw) {
          const parsed: Transaction[] = JSON.parse(raw);
          // initialize state by dispatching adds in order
          for (const tx of parsed.sort((a,b)=>a.createdAt-b.createdAt)) {
            dispatch({ type: 'ADD', payload: { amount: tx.amount, description: tx.description, type: tx.type } });
          }
        }
      } catch {}
    })();
  }, []);

  // Save whenever list changes
  useEffect(() => {
    (async () => {
      try {
        await AsyncStorage.setItem('finwallet:transactions', JSON.stringify(state.transactions));
      } catch {}
    })();
  }, [state.transactions]);

  return (
    <TransactionsContext.Provider value={{ ...state, addTransaction, removeTransaction, topUp, transfer }}>
      {children}
    </TransactionsContext.Provider>
  );
};

export function useTransactions() {
  const ctx = useContext(TransactionsContext);
  if (!ctx) throw new Error('useTransactions must be used within TransactionsProvider');
  return ctx;
}
