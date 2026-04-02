import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
} from 'react-native';
import type { Expense } from '../types';
import { getCategoryConfig } from '../types';
import { formatAmount } from '../utils';
import { COLORS, SPACING, RADIUS, FONT_SIZE } from '../constants';

interface SuccessCardProps {
  expense: Expense;
  onDismiss: () => void;
  dismissAfterMs?: number;
}

export function SuccessCard({
  expense,
  onDismiss,
  dismissAfterMs = 4000,
}: SuccessCardProps) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(-12)).current;
  const config = getCategoryConfig(expense.category);

  useEffect(() => {
    // Slide in
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.spring(translateY, {
        toValue: 0,
        tension: 80,
        friction: 10,
        useNativeDriver: true,
      }),
    ]).start();

    // Auto dismiss
    const timer = setTimeout(() => {
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 0,
          duration: 250,
          useNativeDriver: true,
        }),
        Animated.timing(translateY, {
          toValue: -8,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start(onDismiss);
    }, dismissAfterMs);

    return () => clearTimeout(timer);
  }, []);

  return (
    <Animated.View
      style={[styles.container, { opacity, transform: [{ translateY }] }]}
    >
      <View style={styles.header}>
        <View style={styles.checkCircle}>
          <Text style={styles.checkIcon}>✓</Text>
        </View>
        <Text style={styles.headerText}>Added Successfully!</Text>
      </View>

      <View style={styles.divider} />

      <View style={styles.row}>
        <Text style={styles.label}>Amount</Text>
        <Text style={styles.amount}>
          {formatAmount(expense.amount, expense.currency)}
        </Text>
      </View>

      <View style={styles.row}>
        <Text style={styles.label}>Category</Text>
        <View style={[styles.categoryBadge, { backgroundColor: config.bg }]}>
          <Text style={styles.categoryText}>
            {config.emoji} {expense.category}
          </Text>
        </View>
      </View>

      <View style={styles.row}>
        <Text style={styles.label}>Description</Text>
        <Text style={styles.value} numberOfLines={1}>
          {expense.description}
        </Text>
      </View>

      {expense.merchant && (
        <View style={styles.row}>
          <Text style={styles.label}>Merchant</Text>
          <Text style={styles.value}>{expense.merchant}</Text>
        </View>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.successLight,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.md,
    borderWidth: 1.5,
    borderColor: '#6EE7B7',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  checkCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: COLORS.success,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkIcon: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '800',
  },
  headerText: {
    fontSize: FONT_SIZE.md,
    fontWeight: '700',
    color: '#065F46',
  },
  divider: {
    height: 1,
    backgroundColor: '#6EE7B7',
    marginBottom: SPACING.md,
    opacity: 0.5,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  label: {
    fontSize: FONT_SIZE.sm,
    color: '#065F46',
    opacity: 0.7,
    fontWeight: '500',
    flex: 1,
  },
  amount: {
    fontSize: FONT_SIZE.lg,
    fontWeight: '800',
    color: '#065F46',
  },
  value: {
    fontSize: FONT_SIZE.sm,
    color: '#065F46',
    fontWeight: '600',
    flex: 2,
    textAlign: 'right',
  },
  categoryBadge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
  },
  categoryText: {
    fontSize: FONT_SIZE.sm,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
});
