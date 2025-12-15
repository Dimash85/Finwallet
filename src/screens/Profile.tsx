import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, Alert, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import PrimaryButton from '@components/PrimaryButton';
import { useWallet } from '@storage/wallet';
import { useTheme } from '@theme';

export default function Profile({ navigation }: any) {
  const { users, currentUserId, addUser, setCurrentUser, reset } = useWallet();
  const [name, setName] = useState('');
  const { theme, toggleTheme } = useTheme();

  const add = async () => {
    const nm = name.trim();
    if (!nm) return;
    const id = await addUser(nm);
    await setCurrentUser(id);
    setName('');
    Alert.alert('Добавлено', `Переключено на ${nm}`);
  };

  const switchTo = async (id: number) => {
    await setCurrentUser(id);
    Alert.alert('Переключено', `Активный пользователь изменён`);
  };

  const logout = async () => {
    await reset();
    navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        contentContainerStyle={[styles.container, { backgroundColor: theme.colors.background }]}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        <Text style={[styles.title, { color: theme.colors.textPrimary }]}>Профиль</Text>
        <Text style={{ color: theme.colors.textSecondary, marginBottom: 8 }}>Текущий пользователь: {users.find(u=>u.id===currentUserId)?.name || '—'}</Text>
        <TextInput
          style={styles.input}
          placeholder="Имя нового пользователя"
          placeholderTextColor="#94A3B8"
          value={name}
          onChangeText={setName}
          keyboardType="default"
          inputMode="text"
          autoCapitalize="words"
          textContentType="name"
        />
        <PrimaryButton title="Добавить и переключить" onPress={add} colors={["#8B5CF6","#7C3AED"]} />
        <View style={{ height: 12 }} />
        <Text style={{ color: theme.colors.textSecondary, marginBottom: 8 }}>Переключить пользователя:</Text>
        {users.map(u => (
          <View key={u.id} style={{ marginBottom: 10 }}>
            <PrimaryButton title={u.name + (u.id===currentUserId?' ✅':'')} onPress={() => switchTo(u.id)} colors={["#0EA5E9","#0369A1"]} />
          </View>
        ))}
        <View style={{ height: 12 }} />
        <PrimaryButton title={`Тема: ${theme.name === 'dark' ? 'Темная' : 'Светлая'}`} onPress={() => toggleTheme()} colors={["#F59E0B","#D97706"]} />
        <View style={{ height: 12 }} />
        <PrimaryButton title="Выйти и сбросить" onPress={logout} colors={["#EF4444","#DC2626"]} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  title: { fontSize: 24, fontWeight: '600', marginBottom: 12 },
  input: { backgroundColor: '#1E293B', color: '#F1F5F9', padding: 12, borderRadius: 8, marginBottom: 12 }
});
