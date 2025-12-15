import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { CURRENCY_SYMBOL } from '../constants/currency';
interface Props {
  totalBalance?: number; // new API
  balance?: number;      // backward compatibility
  activeBalance?: number;
  activeLabel?: string;
  currency?: string;
}

export default function BalanceCard({ totalBalance, balance, activeBalance, activeLabel = 'Текущий счёт', currency = CURRENCY_SYMBOL }: Props) {
  const effectiveTotal = typeof totalBalance === 'number' ? totalBalance : (balance ?? 0);
  const anim = useRef(new Animated.Value(0)).current;
  const displayValue = useRef(new Animated.Value(effectiveTotal)).current;
  const [displayed, setDisplayed] = useState(effectiveTotal);

  useEffect(() => {
    // Animate card entrance on mount
    Animated.spring(anim, { toValue: 1, useNativeDriver: true, friction: 8, tension: 60 }).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    // Smoothly animate number change when balance updates
    const listenerId = displayValue.addListener(({ value }) => setDisplayed(value));
    Animated.timing(displayValue, {
      toValue: effectiveTotal,
      duration: 500,
      useNativeDriver: false
    }).start(() => {
      displayValue.removeListener(listenerId);
      setDisplayed(effectiveTotal);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [effectiveTotal]);

  const animatedStyles = useMemo(
    () => ({
      transform: [
        { translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) },
        { scale: anim.interpolate({ inputRange: [0, 1], outputRange: [0.98, 1] }) }
      ],
      opacity: anim
    }),
    [anim]
  );

  return (
    <Animated.View style={[styles.shadowWrap, animatedStyles]}>
      <LinearGradient
        colors={["#22D3EE", "#6366F1"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.card}
      >
        <View style={styles.cardHeader}>
          <Text style={styles.label}>Общий баланс</Text>
          <Ionicons name="wallet-outline" size={22} color="#E0F2FE" />
        </View>
        <Text style={styles.value}>{displayed.toFixed(2)} {currency}</Text>
        {typeof activeBalance === 'number' && (
          <View style={styles.subRow}>
            <Ionicons name="ellipse" size={8} color="#E0F2FE" style={{ marginRight: 6 }} />
            <Text style={styles.subText}>{activeLabel}: {activeBalance.toFixed(2)} {currency}</Text>
          </View>
        )}
      </LinearGradient>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  shadowWrap: {
    borderRadius: 24,
    marginBottom: 20,
    shadowColor: '#000000',
    shadowOpacity: 0.25,
    shadowOffset: { width: 0, height: 12 },
    shadowRadius: 20,
    elevation: 12
  },
  card: {
    borderRadius: 24,
    padding: 24
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  label: { color: '#E0F2FE', fontSize: 16, fontWeight: '600', letterSpacing: 0.3 },
  value: { color: '#FFFFFF', fontSize: 40, fontWeight: '800', marginTop: 8 },
  subRow: { flexDirection: 'row', alignItems: 'center', marginTop: 10 },
  subText: { color: '#E0F2FE', fontSize: 13, fontWeight: '600' }
});
