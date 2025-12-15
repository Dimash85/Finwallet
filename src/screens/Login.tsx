import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, StyleSheet, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import PrimaryButton from '@components/PrimaryButton';
import { useWallet } from '@storage/wallet';
import { useTheme } from '@theme';

export default function Login({ navigation }: any) {
  const { users, currentUserId, addUser, setCurrentUser } = useWallet();
  const { theme } = useTheme();
  const [name, setName] = useState('');

  useEffect(() => {
    if (currentUserId) {
      // После выбора пользователя навигация переключится автоматически
    }
  }, [currentUserId]);

  const submit = async () => {
    const nm = name.trim();
    if (!nm) return;
    const id = await addUser(nm);
    await setCurrentUser(id);
    // Навигатор сам переключится после установки currentUserId
  };

  return (
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={[styles.container, { backgroundColor: theme.colors.background }]}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        >
          <Text style={[styles.title, { color: theme.colors.textPrimary }]}>Welcome to Финкошелек</Text>
      <TextInput
        style={styles.input}
        placeholder="Введите ваше имя"
        placeholderTextColor="#94A3B8"
        value={name}
        onChangeText={setName}
        keyboardType="default"
        inputMode="text"
        autoCapitalize="words"
        textContentType="name"
      />
      <PrimaryButton title="Продолжить" onPress={submit} />
      <View style={{ height: 16 }} />
      <Text style={{ color: theme.colors.textSecondary, marginBottom: 8 }}>Или выберите существующего пользователя:</Text>
      {users.map(u => (
        <View key={u.id} style={{ marginBottom: 10 }}>
          <PrimaryButton title={`Войти как ${u.name}`} onPress={async () => { await setCurrentUser(u.id); }} colors={['#0EA5E9','#0284C7']} />
        </View>
      ))}
        </ScrollView>
      </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A', justifyContent: 'center', padding: 24 },
  title: { color: '#F8FAFC', fontSize: 22, fontWeight: '700', marginBottom: 16 },
  input: { backgroundColor: '#1E293B', color: '#F1F5F9', padding: 12, borderRadius: 8, marginBottom: 12 }
});
