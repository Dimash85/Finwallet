import { useEffect, useSyncExternalStore, useMemo } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type ThemeName = 'dark' | 'light';

const THEME_KEY = 'wallet.theme';

interface Theme {
  name: ThemeName;
  colors: {
    background: string;
    card: string;
    cardAlt: string;
    surface: string;
    textPrimary: string;
    textSecondary: string;
    accent: string;
    border: string;
  };
}

const dark: Theme = {
  name: 'dark',
  colors: {
    background: '#0F172A',
    surface: '#0B1220',
    card: '#1E293B',
    cardAlt: '#111827',
    textPrimary: '#F1F5F9',
    textSecondary: '#94A3B8',
    accent: '#22D3EE',
    border: '#1F2937'
  }
};

const light: Theme = {
  name: 'light',
  colors: {
    background: '#F1F5F9',
    surface: '#FFFFFF',
    card: '#FFFFFF',
    cardAlt: '#E2E8F0',
    textPrimary: '#0F172A',
    textSecondary: '#475569',
    accent: '#0EA5E9',
    border: '#CBD5E1'
  }
};

function getTheme(name: ThemeName): Theme {
  return name === 'light' ? light : dark;
}

type Listener = () => void;
let themeName: ThemeName = 'dark';
const listeners = new Set<Listener>();
let loaded = false;

function emit() { for (const l of listeners) l(); }

async function load() {
  if (loaded) return;
  loaded = true;
  try {
    const saved = await AsyncStorage.getItem(THEME_KEY);
    if (saved === 'light' || saved === 'dark') themeName = saved;
  } catch {}
  emit();
}

async function persist() {
  try { await AsyncStorage.setItem(THEME_KEY, themeName); } catch {}
}

export const themeStore = {
  subscribe(cb: Listener) { listeners.add(cb); return () => listeners.delete(cb); },
  getSnapshot() { return themeName; },
  async setTheme(next: ThemeName) { themeName = next; emit(); await persist(); },
  async toggle() { themeName = themeName === 'dark' ? 'light' : 'dark'; emit(); await persist(); }
};

export function useTheme() {
  useEffect(() => { load(); }, []);
  const name = useSyncExternalStore(themeStore.subscribe, themeStore.getSnapshot, themeStore.getSnapshot);
  return useMemo(() => ({ theme: getTheme(name), setTheme: themeStore.setTheme, toggleTheme: themeStore.toggle }), [name]);
}
