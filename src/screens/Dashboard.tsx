import React from 'react';
import { View, Text, StyleSheet, FlatList, Alert, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import BalanceCard from '@components/BalanceCard';
import TransactionItem from '@components/TransactionItem';
import AccountCard from '@components/AccountCard';
import { useWallet } from '@storage/wallet';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import QuickAction from '@components/QuickAction';
import { useTheme } from '@theme';
import BalanceHistoryChart from '@components/BalanceHistoryChart';

export default function Dashboard({ navigation }: any) {
  const { balance, transactions, accounts, currentAccountId, setCurrentAccount, addVirtualCard } = useWallet();
  const { theme } = useTheme();

  const handleAddCard = async () => {
    const name = `Карта ${accounts.filter(a => a.type === 'card').length + 1}`;
    await addVirtualCard(name);
    Alert.alert('Успешно', `${name} добавлена`);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }] }>
      <LinearGradient colors={[theme.colors.surface, theme.colors.background]} style={StyleSheet.absoluteFillObject} />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.title, { color: theme.colors.textPrimary }]}>Главная</Text>
      
        <Text style={[styles.sectionTitle, { color: theme.colors.textSecondary }]}>Мои счета</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.accountList}>
          {accounts.map(acc => (
            <AccountCard
              key={acc.id}
              account={acc}
              isSelected={acc.id === currentAccountId}
              onPress={() => setCurrentAccount(acc.id)}
            />
          ))}
          <QuickAction 
            label="Добавить карту" 
            icon="add" 
            colors={["#6B7280", "#4B5563"]} 
            onPress={handleAddCard}
            style={{ width: 140, height: 160 }}
          />
        </ScrollView>

        <BalanceCard
          totalBalance={balance}
          activeBalance={accounts.find(a => a.id === currentAccountId)?.balance}
          activeLabel={accounts.find(a => a.id === currentAccountId)?.name || 'Счёт'}
        />
        <BalanceHistoryChart />
        <Text style={[styles.quickTitle, { color: theme.colors.textSecondary }]}>Быстрые действия</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.quickList}>
          <QuickAction label="Пополнение" icon="add-circle" colors={["#34D399", "#10B981"]} onPress={() => navigation.navigate('Deposit')} />
          <QuickAction label="Перевод" icon="swap-horizontal" colors={["#60A5FA", "#3B82F6"]} onPress={() => navigation.navigate('Transfer')} />
          <QuickAction label="История" icon="time" colors={["#F59E0B", "#F97316"]} onPress={() => navigation.navigate('History')} />
          <QuickAction label="QR" icon="qr-code" colors={["#A78BFA", "#8B5CF6"]} onPress={() => Alert.alert('QR', 'Скоро доступно')} />
          <QuickAction label="Карта" icon="card" colors={["#F472B6", "#EC4899"]} onPress={() => Alert.alert('Карта', 'Скоро доступно')} />
        </ScrollView>
        <FlatList
          data={transactions.slice(0, 5)}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <TransactionItem tx={item} />}
          ListHeaderComponent={<Text style={styles.subtitle}>Последние операции</Text>}
          contentContainerStyle={{ paddingBottom: 32 }}
          scrollEnabled={false}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  content: { width: '100%', maxWidth: 980, alignSelf: 'center', paddingBottom: 24 },
  title: { fontSize: 28, fontWeight: '700', marginBottom: 14 },
  sectionTitle: { fontSize: 14, fontWeight: '600', marginBottom: 10, textTransform: 'uppercase', letterSpacing: 0.5 },
  accountList: { paddingRight: 16, marginBottom: 16 },
  subtitle: { color: '#94A3B8', marginVertical: 12, fontWeight: '600' },
  quickTitle: { color: '#94A3B8', marginTop: 2, marginBottom: 10, fontWeight: '600' },
  quickList: { paddingRight: 8, paddingBottom: 6 }
});
