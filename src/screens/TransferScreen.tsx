import React, { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet } from 'react-native';
import { useTransactions } from '@context/TransactionsContext';
import { useNavigation } from '@react-navigation/native';

export default function TransferScreen() {
  const { transfer } = useTransactions();
  const nav = useNavigation();
  const [to, setTo] = useState('');
  const [amount, setAmount] = useState('');
  const [desc, setDesc] = useState('');

  const submit = () => {
    const num = parseFloat(amount);
    if (!to || isNaN(num) || num <= 0) return;
    transfer(to, num, desc);
    nav.goBack();
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Transfer</Text>
      <TextInput
        style={styles.input}
        placeholder="Recipient"
        placeholderTextColor="#94A3B8"
        value={to}
        onChangeText={setTo}
      />
      <TextInput
        style={styles.input}
        placeholder="Amount"
        placeholderTextColor="#94A3B8"
        keyboardType="decimal-pad"
        value={amount}
        onChangeText={setAmount}
      />
      <TextInput
        style={styles.input}
        placeholder="Description (optional)"
        placeholderTextColor="#94A3B8"
        value={desc}
        onChangeText={setDesc}
      />
      <Button title="Send" onPress={submit} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A', padding: 16, gap: 12 },
  title: { fontSize: 24, fontWeight: '600', color: '#F8FAFC' },
  input: { backgroundColor: '#1E293B', color: '#F1F5F9', padding: 12, borderRadius: 8 }
});
