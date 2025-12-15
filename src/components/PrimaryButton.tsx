import React, { useRef } from 'react';
import { Text, StyleSheet, Pressable, GestureResponderEvent, ViewStyle, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';

interface Props {
  title: string;
  onPress?: (e: GestureResponderEvent) => void;
  colors?: string[];
  style?: ViewStyle;
  disabled?: boolean;
}

export default function PrimaryButton({ title, onPress, colors = ['#6366F1', '#4F46E5'], style, disabled }: Props) {
  const scale = useRef(new Animated.Value(1)).current;
  const opacity = useRef(new Animated.Value(1)).current;

  const animateTo = (s: number, o: number) => {
    Animated.parallel([
      Animated.spring(scale, { toValue: s, useNativeDriver: true, friction: 6, tension: 160 }),
      Animated.timing(opacity, { toValue: o, duration: 120, useNativeDriver: true })
    ]).start();
  };

  return (
    <Animated.View style={[{ transform: [{ scale }], opacity }, style]}> 
      <Pressable
        disabled={disabled}
        onPress={(e) => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
          onPress?.(e);
        }}
        onPressIn={() => animateTo(0.95, 0.85)}
        onPressOut={() => animateTo(1, 1)}
        android_ripple={{ color: 'rgba(255,255,255,0.15)', radius: 200 }}
        style={({ pressed }) => [styles.pressBase, pressed && { opacity: 0.9 }]}
      >
        <LinearGradient colors={colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.gradient}>
          <Text style={styles.title}>{title}</Text>
        </LinearGradient>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  pressBase: { borderRadius: 16, overflow: 'hidden' },
  gradient: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 16,
    alignItems: 'center'
  },
  title: { color: '#FFFFFF', fontWeight: '700', fontSize: 16, letterSpacing: 0.3 }
});
