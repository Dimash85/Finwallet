import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Account } from '../types/accounts';
import * as Haptics from 'expo-haptics';
import { CURRENCY_SYMBOL } from '../constants/currency';

interface Props {
  account: Account;
  isSelected?: boolean;
  onPress?: () => void;
}

export default function AccountCard({ account, isSelected, onPress }: Props) {
  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress?.();
  };

  const gradients: Record<string, string[]> = {
    '#3B82F6': ['#3B82F6', '#1D4ED8'],
    '#10B981': ['#10B981', '#059669'],
    '#8B5CF6': ['#8B5CF6', '#7C3AED'],
    '#F59E0B': ['#F59E0B', '#D97706'],
    '#EF4444': ['#EF4444', '#DC2626']
  };

  const colors = gradients[account.color] || [account.color, account.color];

  return (
    <Pressable onPress={handlePress} style={[styles.container, isSelected && styles.selected]}>
      <LinearGradient colors={colors} style={styles.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
        <View style={styles.header}>
          <Ionicons name={account.icon as any} size={24} color="#FFF" />
          <Text style={styles.type}>{account.type === 'main' ? 'Основной' : account.type === 'savings' ? 'Накопительный' : 'Карта'}</Text>
        </View>
        <Text style={styles.name}>{account.name}</Text>
        {account.cardNumber && <Text style={styles.cardNumber}>{account.cardNumber}</Text>}
        <Text style={styles.balance}>{account.balance.toFixed(2)} {CURRENCY_SYMBOL}</Text>
      </LinearGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 280,
    height: 160,
    borderRadius: 16,
    marginRight: 16,
    overflow: 'hidden'
  },
  selected: {
    borderWidth: 3,
    borderColor: '#FFF'
  },
  gradient: {
    flex: 1,
    padding: 16,
    justifyContent: 'space-between'
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  type: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5
  },
  name: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600'
  },
  cardNumber: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 18,
    fontWeight: '500',
    letterSpacing: 2
  },
  balance: {
    color: '#FFF',
    fontSize: 28,
    fontWeight: '700'
  }
});
