import React, { useRef } from 'react';
import { Text, StyleSheet, Animated, Pressable, ViewStyle } from 'react-native';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

type Props = {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  colors: string[];
  onPress?: () => void;
  style?: ViewStyle;
};

export default function QuickAction({ label, icon, colors, onPress, style }: Props) {
  const scale = useRef(new Animated.Value(1)).current;

  const handleIn = () => {
    Animated.spring(scale, { toValue: 0.96, useNativeDriver: true, friction: 6, tension: 120 }).start();
  };
  const handleOut = () => {
    Animated.spring(scale, { toValue: 1, useNativeDriver: true, friction: 6, tension: 120 }).start();
  };

  return (
    <Animated.View style={[styles.wrap, { transform: [{ scale }] }, style]}> 
      <Pressable
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
          onPress?.();
        }}
        onPressIn={handleIn}
        onPressOut={handleOut}
        android_ripple={{ color: 'rgba(255,255,255,0.12)' }}
        style={({ pressed }) => [pressed && { opacity: 0.9 }]}
      >
        <LinearGradient colors={colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.card}>
          <Ionicons name={icon} size={24} color="#FFFFFF" />
          <Text style={styles.label}>{label}</Text>
        </LinearGradient>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderRadius: 18,
    overflow: 'hidden',
    marginRight: 12,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 12,
    elevation: 8
  },
  card: {
    width: 120,
    height: 90,
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 14,
    alignItems: 'flex-start',
    justifyContent: 'space-between'
  },
  label: {
    color: '#FFFFFF',
    fontWeight: '700'
  }
});
