import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import type { Expense } from '../types';
import { getCategoryConfig } from '../types';
import { formatAmount } from '../utils';
import { COLORS, SPACING, RADIUS, FONT_SIZE } from '../constants';

interface StatsCardProps {
  expenses: Expense[];
}

export function StatsCard({ expenses }: StatsCardProps) {
  if (expenses.length === 0) return null;

  const total = expenses.reduce((sum, e) => sum + e.amount, 0);

  // Group by category
  const byCategory = expenses.reduce<Record<string, number>>((acc, e) => {
    acc[e.category] = (acc[e.category] ?? 0) + e.amount;
    return acc;
  }, {});

  const topCategories = Object.entries(byCategory)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 4);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.totalLabel}>Total Spent</Text>
          <Text style={styles.totalAmount}>{formatAmount(total)}</Text>
        </View>
        <View style={styles.countBadge}>
          <Text style={styles.countText}>{expenses.length} expenses</Text>
        </View>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoriesRow}
        contentContainerStyle={{ gap: SPACING.sm }}
      >
        {topCategories.map(([category, amount]) => {
          const config = getCategoryConfig(category);
          const pct = Math.round((amount / total) * 100);
          return (
            <View
              key={category}
              style={[styles.categoryChip, { backgroundColor: config.bg }]}
            >
              <Text style={styles.chipEmoji}>{config.emoji}</Text>
              <View>
                <Text style={[styles.chipCategory, { color: config.color }]}>
                  {category.split(' ')[0]}
                </Text>
                <Text style={styles.chipAmount}>{formatAmount(amount)}</Text>
              </View>
              <Text style={[styles.chipPct, { color: config.color }]}>
                {pct}%
              </Text>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: SPACING.md,
  },
  totalLabel: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textSecondary,
    fontWeight: '500',
    marginBottom: 2,
  },
  totalAmount: {
    fontSize: FONT_SIZE.xxl,
    fontWeight: '800',
    color: COLORS.textPrimary,
    letterSpacing: -0.5,
  },
  countBadge: {
    backgroundColor: COLORS.accentLight,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  countText: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.accent,
    fontWeight: '600',
  },
  categoriesRow: {
    marginTop: 2,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.lg,
  },
  chipEmoji: { fontSize: 18 },
  chipCategory: {
    fontSize: FONT_SIZE.xs,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  chipAmount: {
    fontSize: FONT_SIZE.sm,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  chipPct: {
    fontSize: FONT_SIZE.xs,
    fontWeight: '700',
    marginLeft: 2,
  },
});
