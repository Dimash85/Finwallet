import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@theme';
import { CATEGORY_META } from '../types/categories';
import { Transaction } from '@types';
import { useWallet } from '@storage/wallet';

export default function TransactionItem({ tx }: { tx: Transaction }) {
  const { getUserName } = useWallet();
  const { theme } = useTheme();
  const date = new Date(tx.time);
  const isIncome = tx.type === 'deposit';
  const sign = isIncome ? '+' : '-';
  const colorStyle = isIncome ? styles.income : styles.expense;
  const counterparty = tx.type === 'transfer' ? getUserName(tx.user) : undefined;
  const desc = tx.description || (tx.type === 'deposit' ? 'Пополнение' : tx.type === 'withdraw' ? 'Снятие' : counterparty ? `Перевод: ${counterparty}` : 'Перевод');
  const iconName: keyof typeof Ionicons.glyphMap = tx.type === 'deposit' ? 'arrow-down-circle' : tx.type === 'withdraw' ? 'arrow-up-circle' : 'swap-horizontal';
  const iconColor = tx.type === 'deposit' ? '#10B981' : tx.type === 'withdraw' ? '#EF4444' : '#6366F1';
  const cat = tx.category && CATEGORY_META[tx.category];
  return (
    <View style={[styles.card, { backgroundColor: theme.colors.card }] }>
      <View style={styles.iconWrap}>
        <Ionicons name={iconName} size={28} color={iconColor} />
      </View>
      <View style={styles.middle}>
        <Text style={[styles.desc, { color: theme.colors.textPrimary }]} numberOfLines={1}>{desc}</Text>
        <Text style={[styles.date, { color: theme.colors.textSecondary }]}>{date.toLocaleDateString()} {date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Text>
        {!!cat && (
          <View style={[styles.badge, { backgroundColor: cat.color + '20' }]}> 
            <Ionicons name={cat.icon} size={12} color={cat.color} />
            <Text style={[styles.badgeText, { color: cat.color }]}>{cat.label}</Text>
          </View>
        )}
      </View>
      <Text style={[styles.amount, colorStyle]}>{sign}{tx.amount.toFixed(2)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 16,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 10,
    elevation: 6
  },
  iconWrap: {
    width: 40,
    alignItems: 'center'
  },
  middle: { flex: 1, paddingRight: 8 },
  desc: { fontSize: 15, fontWeight: '600' },
  date: { fontSize: 11, marginTop: 2 },
  amount: { fontSize: 16, fontWeight: '700' },
  income: { color: '#10B981' },
  expense: { color: '#EF4444' },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 999, marginTop: 6 },
  badgeText: { fontSize: 10, fontWeight: '700' }
});
