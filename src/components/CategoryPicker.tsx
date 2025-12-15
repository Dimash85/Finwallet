import React from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { CATEGORY_META, DEFAULT_CATEGORIES, Category } from '../types/categories';
import { Ionicons } from '@expo/vector-icons';

interface Props {
  value?: Category;
  onChange: (cat: Category) => void;
  categories?: Category[];
}

export default function CategoryPicker({ value, onChange, categories = DEFAULT_CATEGORIES }: Props) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.list}>
      {categories.map((c) => {
        const meta = CATEGORY_META[c];
        const selected = value === c;
        return (
          <Pressable key={c} onPress={() => onChange(c)} style={[styles.chip, { borderColor: selected ? meta.color : 'transparent', backgroundColor: 'rgba(255,255,255,0.04)' }]}>
            <Ionicons name={meta.icon} size={16} color={meta.color} style={{ marginRight: 6 }} />
            <Text style={[styles.label, { color: '#E5E7EB' }]}>{meta.label}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  list: { paddingVertical: 4 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginRight: 10,
    borderWidth: 1
  },
  label: { fontWeight: '600', fontSize: 13 }
});
