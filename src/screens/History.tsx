import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, SectionList, TextInput, Pressable, ScrollView } from 'react-native';
import { useWallet } from '@storage/wallet';
import TransactionItem from '@components/TransactionItem';
import { useTheme } from '@theme';
import type { Category } from '../types';
import CategoryPicker from '@components/CategoryPicker';
import AsyncStorage from '@react-native-async-storage/async-storage';

function sectionLabel(date: Date, now: Date): string {
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfYesterday = new Date(startOfToday.getTime() - 86400000);
  const oneWeekAgo = new Date(startOfToday.getTime() - 6 * 86400000);
  if (date >= startOfToday) return 'Сегодня';
  if (date >= startOfYesterday && date < startOfToday) return 'Вчера';
  if (date >= oneWeekAgo) return 'На этой неделе';
  return date.toLocaleDateString();
}

export default function History() {
  const { transactions, accounts, currentAccountId } = useWallet();
  const { theme } = useTheme();

  const [category, setCategory] = useState<Category | 'all'>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | 'income' | 'expense'>('all');
  const [amountMin, setAmountMin] = useState('');
  const [amountMax, setAmountMax] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [sortBy, setSortBy] = useState<'date' | 'amount' | 'type'>('date');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [accountFilter, setAccountFilter] = useState<string | 'all'>('all');

  const isIncome = (t: any) => t.type === 'deposit';

  const filteredSorted = useMemo(() => {
    let list = transactions.slice();
    if (category !== 'all') list = list.filter(t => t.category === category);
    if (typeFilter === 'income') list = list.filter(isIncome);
    if (typeFilter === 'expense') list = list.filter(t => !isIncome(t));
    const min = amountMin ? parseFloat(amountMin) : null;
    const max = amountMax ? parseFloat(amountMax) : null;
    if (min !== null && !Number.isNaN(min)) list = list.filter(t => t.amount >= min);
    if (max !== null && !Number.isNaN(max)) list = list.filter(t => t.amount <= max);
    const fromTs = dateFrom ? Date.parse(dateFrom) : null;
    const toTs = dateTo ? Date.parse(dateTo) + 86400000 - 1 : null;
    if (fromTs) list = list.filter(t => t.time >= fromTs);
    if (toTs) list = list.filter(t => t.time <= toTs);
    list.sort((a,b) => {
      let res = 0;
      if (sortBy === 'date') res = a.time - b.time;
      else if (sortBy === 'amount') res = a.amount - b.amount;
      else if (sortBy === 'type') {
        const av = isIncome(a) ? 0 : 1;
        const bv = isIncome(b) ? 0 : 1;
        res = av - bv || a.amount - b.amount;
      }
      return sortDir === 'asc' ? res : -res;
    });
    return list;
  }, [transactions, category, typeFilter, amountMin, amountMax, dateFrom, dateTo, sortBy, sortDir, accountFilter]);

  // Persist filters to AsyncStorage
  const FILTERS_KEY = 'history.filters.v2';
  React.useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(FILTERS_KEY);
        if (!raw) return;
        const saved = JSON.parse(raw);
        if (saved.category) setCategory(saved.category);
        if (saved.typeFilter) setTypeFilter(saved.typeFilter);
        if (typeof saved.amountMin === 'string') setAmountMin(saved.amountMin);
        if (typeof saved.amountMax === 'string') setAmountMax(saved.amountMax);
        if (typeof saved.dateFrom === 'string') setDateFrom(saved.dateFrom);
        if (typeof saved.dateTo === 'string') setDateTo(saved.dateTo);
        if (saved.sortBy) setSortBy(saved.sortBy);
        if (saved.sortDir) setSortDir(saved.sortDir);
        if (saved.accountFilter) setAccountFilter(saved.accountFilter);
      } catch {}
    })();
  }, []);

  React.useEffect(() => {
    const toSave = {
      category,
      typeFilter,
      amountMin,
      amountMax,
      dateFrom,
      dateTo,
      sortBy,
      sortDir,
      accountFilter
    };
    AsyncStorage.setItem(FILTERS_KEY, JSON.stringify(toSave)).catch(() => {});
  }, [category, typeFilter, amountMin, amountMax, dateFrom, dateTo, sortBy, sortDir, accountFilter]);

  const sections = useMemo(() => {
    if (sortBy !== 'date') return [{ title: 'Результаты', data: filteredSorted }];
    const now = new Date();
    const grouped: Record<string, any[]> = {};
    for (const t of filteredSorted) {
      const d = new Date(t.time);
      const label = sectionLabel(d, now);
      if (!grouped[label]) grouped[label] = [];
      grouped[label].push(t);
    }
    const orderPriority = ['Сегодня', 'Вчера', 'На этой неделе'];
    const otherKeys = Object.keys(grouped).filter(k => !orderPriority.includes(k));
    otherKeys.sort((a,b) => {
      const ad = new Date(a.split('.').reverse().join('-'));
      const bd = new Date(b.split('.').reverse().join('-'));
      return bd.getTime() - ad.getTime();
    });
    const orderedKeys = [...orderPriority.filter(k => grouped[k]), ...otherKeys];
    return orderedKeys.map(k => ({ title: k, data: grouped[k] }));
  }, [filteredSorted, sortBy]);

  const toggleSortDir = () => setSortDir(d => d === 'asc' ? 'desc' : 'asc');

  const sortButton = (id: 'date'|'amount'|'type', label: string) => (
    <Pressable key={id} onPress={() => setSortBy(id)} style={[styles.chip, { backgroundColor: sortBy === id ? theme.colors.primary : '#334155' }]}>
      <Text style={{ color: '#F1F5F9', fontSize: 12 }}>{label}</Text>
    </Pressable>
  );

  const typeButton = (id: 'all'|'income'|'expense', label: string) => (
    <Pressable key={id} onPress={() => setTypeFilter(id)} style={[styles.chip, { backgroundColor: typeFilter === id ? theme.colors.secondary : '#334155' }]}>
      <Text style={{ color: '#F1F5F9', fontSize: 12 }}>{label}</Text>
    </Pressable>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}> 
      <Text style={[styles.title, { color: theme.colors.textPrimary }]}>История</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 10 }}> 
        <View style={{ flexDirection: 'row', alignItems: 'center' }}> 
          {sortButton('date','Дата')}
          {sortButton('amount','Сумма')}
          {sortButton('type','Тип')}
          <Pressable onPress={toggleSortDir} style={[styles.chip, { backgroundColor: '#475569' }]}> 
            <Text style={{ color: '#F1F5F9', fontSize: 12 }}>{sortDir === 'asc' ? '▲' : '▼'}</Text> 
          </Pressable>
          {typeButton('all','Все')}
          {typeButton('income','Доход')}
          {typeButton('expense','Расход')}
          <Pressable
            onPress={() => {
              setCategory('all');
              setTypeFilter('all');
              setAmountMin('');
              setAmountMax('');
              setDateFrom('');
              setDateTo('');
              setSortBy('date');
              setSortDir('desc');
              setAccountFilter('all');
            }}
            style={[styles.chip, { backgroundColor: '#475569' }]}
          >
            <Text style={{ color: '#F1F5F9', fontSize: 12 }}>Сброс</Text>
          </Pressable>
        </View> 
      </ScrollView>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Pressable
            onPress={() => setAccountFilter('all')}
            style={[styles.chip, { backgroundColor: accountFilter === 'all' ? '#0EA5E9' : '#334155' }]}
          >
            <Text style={{ color: '#F1F5F9', fontSize: 12 }}>Все счета</Text>
          </Pressable>
          {accounts.map(acc => (
            <Pressable
              key={acc.id}
              onPress={() => setAccountFilter(acc.id)}
              style={[styles.chip, { backgroundColor: accountFilter === acc.id ? acc.color : '#334155' }]}
            >
              <Text style={{ color: '#F1F5F9', fontSize: 12 }}>{acc.name}</Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>
      <View style={{ flexDirection: 'row', marginBottom: 10 }}> 
        <TextInput placeholder="Мин" placeholderTextColor="#94A3B8" value={amountMin} onChangeText={setAmountMin} keyboardType="numeric" style={[styles.smallInput]} /> 
        <TextInput placeholder="Макс" placeholderTextColor="#94A3B8" value={amountMax} onChangeText={setAmountMax} keyboardType="numeric" style={[styles.smallInput]} /> 
        <TextInput placeholder="От (YYYY-MM-DD)" placeholderTextColor="#94A3B8" value={dateFrom} onChangeText={setDateFrom} style={[styles.longInput]} /> 
        <TextInput placeholder="До (YYYY-MM-DD)" placeholderTextColor="#94A3B8" value={dateTo} onChangeText={setDateTo} style={[styles.longInput]} /> 
      </View>
      <View style={{ marginBottom: 10 }}>
        <View style={{ flexDirection: 'row', marginBottom: 6 }}>
          <Pressable
            onPress={() => setCategory('all')}
            style={[styles.chip, { backgroundColor: category === 'all' ? theme.colors.secondary : '#334155' }]}
          >
            <Text style={{ color: '#F1F5F9', fontSize: 12 }}>Все категории</Text>
          </Pressable>
        </View>
        <CategoryPicker
          value={category === 'all' ? undefined : category}
          onChange={(c: Category) => setCategory(c)}
        />
      </View>
      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <TransactionItem tx={item} />}
        renderSectionHeader={({ section }) => (<Text style={styles.sectionHeader}>{section.title}</Text>)}
        stickySectionHeadersEnabled={false}
        contentContainerStyle={{ paddingBottom: 40 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  title: { fontSize: 24, fontWeight: '600', marginBottom: 12 },
  sectionHeader: { color: '#94A3B8', fontSize: 13, fontWeight: '600', marginTop: 4, marginBottom: 6 },
  chip: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 14, marginRight: 8 },
  smallInput: { flex: 1, backgroundColor: '#1E293B', color: '#F1F5F9', padding: 8, borderRadius: 8, marginRight: 8 },
  longInput: { flex: 1.4, backgroundColor: '#1E293B', color: '#F1F5F9', padding: 8, borderRadius: 8, marginRight: 8 }
});
