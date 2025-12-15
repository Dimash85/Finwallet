import React from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import { useTransactions } from '@context/TransactionsContext';
import { CURRENCY_SYMBOL } from '../constants/currency';

export const HomeScreen = () => {
  const { transactions } = useTransactions();
  const balance = transactions.reduce((acc, t) => acc + (t.type === 'income' ? t.amount : -t.amount), 0);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Финкощелек</Text>
      <Text style={styles.balanceLabel}>Баланс</Text>
      <Text style={styles.balance}>{balance.toFixed(2)} {CURRENCY_SYMBOL}</Text>
      <FlatList
        data={transactions}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.item}>
            <Text style={styles.itemDesc}>{item.description}</Text>
            <Text style={[styles.amount, item.type === 'income' ? styles.income : styles.expense]}>
              {item.type === 'income' ? '+' : '-'}{item.amount.toFixed(2)} {CURRENCY_SYMBOL}
            </Text>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.empty}>No transactions yet</Text>}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A', padding: 16 },
  title: { fontSize: 28, fontWeight: '600', color: '#F8FAFC', marginBottom: 8 },
  balanceLabel: { color: '#94A3B8', fontSize: 14 },
  balance: { color: '#38BDF8', fontSize: 32, fontWeight: '700', marginBottom: 16 },
  item: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12, borderBottomColor: '#1E293B', borderBottomWidth: 1 },
  itemDesc: { color: '#F1F5F9', fontSize: 16 },
  amount: { fontSize: 16, fontWeight: '600' },
  income: { color: '#10B981' },
  expense: { color: '#EF4444' },
  empty: { color: '#64748B', marginTop: 24, textAlign: 'center' }
});

export default HomeScreen;
