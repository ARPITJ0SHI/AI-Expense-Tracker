import React, { useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Animated,
} from 'react-native';
import type { Expense } from '../types';
import { getCategoryConfig } from '../types';
import { timeAgo, formatAmount, truncate } from '../utils';
import { COLORS, SPACING, RADIUS, FONT_SIZE } from '../constants';

interface ExpenseItemProps {
  expense: Expense;
  onDelete: (id: number) => Promise<void>;
  onEdit: (expense: Expense) => void;
  isDeleting: boolean;
  isEditing: boolean;
}

export function ExpenseItem({
  expense,
  onDelete,
  onEdit,
  isDeleting,
  isEditing,
}: ExpenseItemProps) {
  const config = getCategoryConfig(expense.category);
  const fadeAnim = useRef(new Animated.Value(1)).current;

  const handleDelete = () => {
    Alert.alert(
      'Delete Expense',
      `Remove "${truncate(expense.description, 40)}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            Animated.timing(fadeAnim, {
              toValue: 0.4,
              duration: 150,
              useNativeDriver: true,
            }).start();
            await onDelete(expense.id);
          },
        },
      ]
    );
  };

  const isBusy = isDeleting || isEditing;

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
      {/* Category Icon */}
      <View style={[styles.iconBadge, { backgroundColor: config.bg }]}>
        <Text style={styles.emoji}>{config.emoji}</Text>
      </View>

      {/* Content */}
      <View style={styles.content}>
        <View style={styles.topRow}>
          <Text style={[styles.category, { color: config.color }]} numberOfLines={1}>
            {expense.category}
          </Text>
          <Text style={styles.amount}>
            {formatAmount(expense.amount, expense.currency)}
          </Text>
        </View>

        <Text style={styles.description} numberOfLines={1}>
          {expense.description}
          {expense.merchant ? ` · ${expense.merchant}` : ''}
        </Text>

        <Text style={styles.time}>{timeAgo(expense.created_at)}</Text>
      </View>

      {/* Action Buttons */}
      <View style={styles.actions}>
        {/* Edit Button */}
        <TouchableOpacity
          style={styles.actionBtn}
          onPress={() => onEdit(expense)}
          disabled={isBusy}
          hitSlop={{ top: 8, right: 4, bottom: 8, left: 4 }}
        >
          {isEditing ? (
            <ActivityIndicator size="small" color={COLORS.accent} />
          ) : (
            <Text style={styles.editIcon}>✏️</Text>
          )}
        </TouchableOpacity>

        {/* Delete Button */}
        <TouchableOpacity
          style={styles.actionBtn}
          onPress={handleDelete}
          disabled={isBusy}
          hitSlop={{ top: 8, right: 8, bottom: 8, left: 4 }}
        >
          {isDeleting ? (
            <ActivityIndicator size="small" color={COLORS.error} />
          ) : (
            <Text style={styles.deleteIcon}>🗑</Text>
          )}
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
    gap: SPACING.md,
  },
  iconBadge: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.md,
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  emoji: {
    fontSize: 20,
  },
  content: {
    flex: 1,
    gap: 2,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  category: {
    fontSize: FONT_SIZE.sm,
    fontWeight: '600',
    letterSpacing: 0.1,
    flex: 1,
  },
  amount: {
    fontSize: FONT_SIZE.lg,
    fontWeight: '800',
    color: COLORS.textPrimary,
    letterSpacing: -0.3,
  },
  description: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textSecondary,
    fontWeight: '400',
  },
  time: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textMuted,
    marginTop: 1,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    flexShrink: 0,
  },
  actionBtn: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  editIcon: {
    fontSize: 14,
    opacity: 0.5,
  },
  deleteIcon: {
    fontSize: 16,
    opacity: 0.5,
  },
});
