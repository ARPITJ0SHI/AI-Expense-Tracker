import React, { useEffect, useCallback, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  RefreshControl,
  StyleSheet,
  StatusBar,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { Expense } from '../types';
import { useExpenses } from '../hooks/useExpenses';
import { ExpenseInput } from '../components/ExpenseInput';
import { ExpenseItem } from '../components/ExpenseItem';
import { SuccessCard } from '../components/SuccessCard';
import { StatsCard } from '../components/StatsCard';
import { ErrorToast } from '../components/ErrorToast';
import { EmptyState } from '../components/EmptyState';
import { EditModal } from '../components/EditModal';
import { OfflineBanner } from '../components/OfflineBanner';
import { COLORS, SPACING, FONT_SIZE } from '../constants';

export function HomeScreen() {
  const {
    expenses,
    isLoading,
    isRefreshing,
    isAdding,
    isSyncing,
    offlineQueueCount,
    deletingIds,
    editingId,
    lastAdded,
    error,
    fetchExpenses,
    addExpense,
    removeExpense,
    editExpense,
    syncOfflineQueue,
    clearLastAdded,
    clearError,
  } = useExpenses();

  // ─── Edit state ────────────────────────────────────────────────────────────
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [editModalVisible, setEditModalVisible] = useState(false);

  const openEdit = useCallback((expense: Expense) => {
    setEditingExpense(expense);
    setEditModalVisible(true);
  }, []);

  const closeEdit = useCallback(() => {
    setEditModalVisible(false);
    // Delay null-clear so modal close animation doesn't flash
    setTimeout(() => setEditingExpense(null), 300);
  }, []);

  const handleEdit = useCallback(
    async (
      id: number,
      fields: { description?: string; amount?: number; category?: string; merchant?: string | null }
    ) => {
      return editExpense(id, fields);
    },
    [editExpense]
  );

  // ─── Initial load ──────────────────────────────────────────────────────────
  useEffect(() => {
    fetchExpenses();
  }, []);

  const handleRefresh = useCallback(() => {
    fetchExpenses();
  }, [fetchExpenses]);

  // ─── Render item ───────────────────────────────────────────────────────────
  const renderItem = useCallback(
    ({ item }: { item: Expense }) => (
      <ExpenseItem
        expense={item}
        onDelete={removeExpense}
        onEdit={openEdit}
        isDeleting={deletingIds.has(item.id)}
        isEditing={editingId === item.id}
      />
    ),
    [removeExpense, openEdit, deletingIds, editingId]
  );

  const keyExtractor = useCallback((item: Expense) => String(item.id), []);

  // ─── List Header ───────────────────────────────────────────────────────────
  const ListHeader = (
    <>
      {/* App Header */}
      <View style={styles.appHeader}>
        <View>
          <Text style={styles.appTitle}>AI Expense Tracker</Text>
          <Text style={styles.appSubtitle}>Add expenses in plain English</Text>
        </View>
        <Text style={styles.headerEmoji}>🤖</Text>
      </View>

      {/* Offline Banner */}
      {offlineQueueCount > 0 && (
        <OfflineBanner
          queueCount={offlineQueueCount}
          isSyncing={isSyncing}
          onSync={syncOfflineQueue}
        />
      )}

      {/* Error Toast */}
      {error && <ErrorToast message={error} onDismiss={clearError} />}

      {/* Input */}
      <ExpenseInput onAdd={addExpense} isLoading={isAdding} />

      {/* Success Card */}
      {lastAdded && <SuccessCard expense={lastAdded} onDismiss={clearLastAdded} />}

      {/* Stats */}
      {expenses.length > 0 && <StatsCard expenses={expenses} />}

      {/* Section Header */}
      {expenses.length > 0 && (
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Expenses</Text>
          <Text style={styles.sectionCount}>{expenses.length}</Text>
        </View>
      )}
    </>
  );

  // ─── Loading ───────────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.accent} />
          <Text style={styles.loadingText}>Loading your expenses…</Text>
        </View>
      </SafeAreaView>
    );
  }

  // ─── Main ──────────────────────────────────────────────────────────────────
  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.bg} />

      <FlatList
        data={expenses}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        ListHeaderComponent={ListHeader}
        ListEmptyComponent={<EmptyState />}
        contentContainerStyle={styles.listContent}
        style={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor={COLORS.accent}
            colors={[COLORS.accent]}
          />
        }
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        removeClippedSubviews={true}
        maxToRenderPerBatch={15}
        initialNumToRender={10}
        windowSize={10}
      />

      {/* Edit Modal */}
      <EditModal
        expense={editingExpense}
        visible={editModalVisible}
        isLoading={editingId === editingExpense?.id}
        onSave={handleEdit}
        onClose={closeEdit}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  list: {
    flex: 1,
  },
  listContent: {
    flexGrow: 1,
    paddingBottom: 40,
  },
  appHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.xl,
  },
  appTitle: {
    fontSize: FONT_SIZE.xxl,
    fontWeight: '800',
    color: COLORS.textPrimary,
    letterSpacing: -0.5,
  },
  appSubtitle: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  headerEmoji: {
    fontSize: 32,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.sm,
    paddingTop: SPACING.xs,
  },
  sectionTitle: {
    fontSize: FONT_SIZE.md,
    fontWeight: '700',
    color: COLORS.textPrimary,
    letterSpacing: -0.2,
  },
  sectionCount: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textMuted,
    fontWeight: '600',
    backgroundColor: COLORS.borderLight,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: 99,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: SPACING.md,
  },
  loadingText: {
    fontSize: FONT_SIZE.md,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
});
