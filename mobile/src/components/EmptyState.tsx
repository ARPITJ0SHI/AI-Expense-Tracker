import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, SPACING, FONT_SIZE } from '../constants';

export function EmptyState() {
  return (
    <View style={styles.container}>
      <Text style={styles.emoji}>💰</Text>
      <Text style={styles.title}>No expenses yet</Text>
      <Text style={styles.subtitle}>
        Type anything like{'\n'}
        <Text style={styles.example}>"Spent 500 on groceries"</Text>
        {'\n'}and AI will handle the rest
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 60,
    paddingHorizontal: SPACING.xxxl,
  },
  emoji: {
    fontSize: 52,
    marginBottom: SPACING.lg,
  },
  title: {
    fontSize: FONT_SIZE.xl,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.sm,
  },
  subtitle: {
    fontSize: FONT_SIZE.md,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
  },
  example: {
    color: COLORS.accent,
    fontWeight: '600',
    fontStyle: 'italic',
  },
});
