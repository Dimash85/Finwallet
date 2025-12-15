import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import PrimaryButton from '@components/PrimaryButton';
import { useWallet } from '@storage/wallet';
import { useTheme } from '@theme';
import CategoryPicker from '@components/CategoryPicker';
import type { Category } from '../types/categories';

export default function Transfer({ navigation }: any) {
  const { users, currentUserId, addUser, transfer, getUserName, getAccount, currentAccountId } = useWallet();
  const { theme } = useTheme();
  const [toName, setToName] = useState('');
  const [amount, setAmount] = useState('');
  const [desc, setDesc] = useState('');
  const [category, setCategory] = useState<Category>('Transfer');

  const currentAccount = getAccount(currentAccountId);

  const resolveUserId = async (name: string): Promise<number | null> => {
    const nm = name.trim();
    if (!nm) return null;
    const found = users.find(u => u.name.toLowerCase() === nm.toLowerCase());
    if (found) return found.id;
    // create a new user if not current user
    const id = await addUser(nm);
    return id;
  };

  const submit = async () => {
    const num = parseFloat(amount);
    if (isNaN(num) || num <= 0) return;
    const toId = await resolveUserId(toName);
    if (!toId || toId === currentUserId) return;
    await transfer(toId, num, desc || `Перевод: ${getUserName(toId) || toName}`, category);
    navigation.goBack();
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        contentContainerStyle={[styles.container, { backgroundColor: theme.colors.background }]}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        <Text style={[styles.title, { color: theme.colors.textPrimary }]}>Перевод</Text>
        {currentAccount && (
          <View style={[styles.accountBadge, { backgroundColor: theme.colors.surface }]}>
            <Text style={{ color: theme.colors.textSecondary, fontSize: 12 }}>Счёт:</Text>
            <Text style={{ color: theme.colors.textPrimary, fontSize: 14, fontWeight: '600' }}>{currentAccount.name}</Text>
          </View>
        )}
        <TextInput
          style={styles.input}
          placeholder="Имя получателя"
          placeholderTextColor="#94A3B8"
          value={toName}
          onChangeText={setToName}
          keyboardType="default"
          inputMode="text"
          autoCapitalize="words"
          textContentType="name"
        />
        <TextInput style={styles.input} placeholder="Сумма" placeholderTextColor="#94A3B8" keyboardType="decimal-pad" value={amount} onChangeText={setAmount} />
        <CategoryPicker value={category} onChange={setCategory} />
        <TextInput style={styles.input} placeholder="Описание (необязательно)" placeholderTextColor="#94A3B8" value={desc} onChangeText={setDesc} />
        <PrimaryButton title="Отправить" onPress={submit} colors={["#60A5FA","#3B82F6"]} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 12 },
  title: { fontSize: 24, fontWeight: '600' },
  input: { backgroundColor: '#1E293B', color: '#F1F5F9', padding: 12, borderRadius: 8 },
  accountBadge: { padding: 12, borderRadius: 8, gap: 4 }
});
