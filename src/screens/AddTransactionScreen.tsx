import React, { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet } from 'react-native';
import { useTransactions } from '@context/TransactionsContext';

export const AddTransactionScreen = () => {
  const { addTransaction } = useTransactions();
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<'income' | 'expense'>('income');

  const submit = () => {
    const num = parseFloat(amount);
    if (!description || isNaN(num)) return;
    addTransaction({ description, amount: num, type });
    setDescription('');
    setAmount('');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Добавить транзакцию</Text>
      <TextInput
        style={styles.input}
        placeholder="Описание"
        placeholderTextColor="#94A3B8"
        value={description}
        onChangeText={setDescription}
      />
      <TextInput
        style={styles.input}
        placeholder="Amount"
        placeholderTextColor="#94A3B8"
        keyboardType="decimal-pad"
        value={amount}
        onChangeText={setAmount}
      />
      <View style={styles.toggleRow}>
        <Button title={type === 'income' ? 'Income ✅' : 'Income'} onPress={() => setType('income')} />
        <Button title={type === 'expense' ? 'Expense ✅' : 'Expense'} onPress={() => setType('expense')} />
      </View>
      <Button title="Add" onPress={submit} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A', padding: 16, gap: 12 },
  title: { fontSize: 24, fontWeight: '600', color: '#F8FAFC' },
  input: { backgroundColor: '#1E293B', color: '#F1F5F9', padding: 12, borderRadius: 8 },
  toggleRow: { flexDirection: 'row', justifyContent: 'space-between' }
});

export default AddTransactionScreen;
