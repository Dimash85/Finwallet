import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useWallet } from '@storage/wallet';
import { Ionicons } from '@expo/vector-icons';
import { Animated, Pressable } from 'react-native';
import { useTheme } from '@theme';

import Login from '@screens/Login';
import Dashboard from '@screens/Dashboard';
import Deposit from '@screens/Deposit';
import Transfer from '@screens/Transfer';
import History from '@screens/History';
import Profile from '@screens/Profile';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function MainTabs() {
  const { theme } = useTheme();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerStyle: { backgroundColor: theme.colors.background },
        headerTintColor: theme.colors.textPrimary,
        tabBarStyle: { backgroundColor: theme.colors.surface },
        tabBarActiveTintColor: theme.colors.accent,
        tabBarInactiveTintColor: theme.colors.textSecondary,
        tabBarButton: (props) => {
          const scale = new Animated.Value(1);
          return (
            <Pressable
              onPressIn={() => Animated.spring(scale, { toValue: 0.9, useNativeDriver: true }).start()}
              onPressOut={() => Animated.spring(scale, { toValue: 1, useNativeDriver: true }).start()}
              onPress={props.onPress}
              style={{ flex: 1 }}
            >
              <Animated.View style={{ flex: 1, transform: [{ scale }] }}>
                {props.children}
              </Animated.View>
            </Pressable>
          );
        },
        tabBarIcon: ({ color, size, focused }) => {
          let name: keyof typeof Ionicons.glyphMap = 'home-outline';
          if (route.name === 'Dashboard') name = focused ? 'home' : 'home-outline';
          else if (route.name === 'History') name = focused ? 'time' : 'time-outline';
          else if (route.name === 'Profile') name = focused ? 'person-circle' : 'person-circle-outline';
          return <Ionicons name={name} size={size} color={color} />;
        }
      })}
    >
      <Tab.Screen name="Dashboard" component={Dashboard} options={{ title: 'Главная', tabBarLabel: 'Главная' }} />
      <Tab.Screen name="History" component={History} options={{ title: 'История', tabBarLabel: 'История' }} />
      <Tab.Screen name="Profile" component={Profile} options={{ title: 'Профиль', tabBarLabel: 'Профиль' }} />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const { currentUserId } = useWallet();
  const loggedIn = !!currentUserId;
  const { theme } = useTheme();

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: theme.colors.background },
          headerTintColor: theme.colors.textPrimary,
          contentStyle: { backgroundColor: theme.colors.background },
          animation: 'slide_from_right'
        }}
      >
        {!loggedIn ? (
          <Stack.Screen name="Login" component={Login} options={{ headerShown: false }} />
        ) : (
          <>
            <Stack.Screen name="Main" component={MainTabs} options={{ headerShown: false }} />
            <Stack.Screen name="Deposit" component={Deposit} options={{ title: 'Пополнение' }} />
            <Stack.Screen name="Transfer" component={Transfer} options={{ title: 'Перевод' }} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
