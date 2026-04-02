import React, { useState, useRef } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Text,
  StyleSheet,
  Keyboard,
  Animated,
} from 'react-native';
import { COLORS, SPACING, RADIUS, FONT_SIZE } from '../constants';

interface ExpenseInputProps {
  onAdd: (input: string) => Promise<boolean>;
  isLoading: boolean;
}

const PLACEHOLDER_EXAMPLES = [
  'e.g. Spent 850 on lunch at Taj Hotel',
  'e.g. Uber to airport 450',
  'e.g. Netflix subscription 649',
  'e.g. Grocery shopping 1200 at DMart',
];

export function ExpenseInput({ onAdd, isLoading }: ExpenseInputProps) {
  const [text, setText] = useState('');
  const [placeholderIdx] = useState(() =>
    Math.floor(Math.random() * PLACEHOLDER_EXAMPLES.length)
  );
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handleAdd = async () => {
    if (!text.trim() || isLoading) return;
    Keyboard.dismiss();

    // Button press animation
    Animated.sequence([
      Animated.timing(scaleAnim, { toValue: 0.95, duration: 80, useNativeDriver: true }),
      Animated.timing(scaleAnim, { toValue: 1, duration: 80, useNativeDriver: true }),
    ]).start();

    const success = await onAdd(text.trim());
    if (success) setText('');
  };

  const canSubmit = text.trim().length > 0 && !isLoading;

  return (
    <View style={styles.container}>
      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          value={text}
          onChangeText={setText}
          placeholder={PLACEHOLDER_EXAMPLES[placeholderIdx]}
          placeholderTextColor={COLORS.textMuted}
          multiline={false}
          maxLength={500}
          returnKeyType="send"
          onSubmitEditing={handleAdd}
          editable={!isLoading}
          autoCapitalize="sentences"
          autoCorrect={true}
        />
        <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
          <TouchableOpacity
            style={[styles.addButton, !canSubmit && styles.addButtonDisabled]}
            onPress={handleAdd}
            disabled={!canSubmit}
            activeOpacity={0.8}
          >
            {isLoading ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Text style={styles.addButtonText}>Add</Text>
            )}
          </TouchableOpacity>
        </Animated.View>
      </View>

      {isLoading && (
        <View style={styles.processingRow}>
          <View style={styles.processingDot} />
          <Text style={styles.processingText}>AI is parsing your expense…</Text>
        </View>
      )}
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
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  input: {
    flex: 1,
    fontSize: FONT_SIZE.md,
    color: COLORS.textPrimary,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.md,
    backgroundColor: COLORS.bg,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    minHeight: 48,
  },
  addButton: {
    backgroundColor: COLORS.accent,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.xl,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 72,
  },
  addButtonDisabled: {
    backgroundColor: COLORS.textMuted,
    opacity: 0.6,
  },
  addButtonText: {
    color: '#fff',
    fontSize: FONT_SIZE.md,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  processingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.sm,
    gap: SPACING.xs,
  },
  processingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.accent,
  },
  processingText: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.accent,
    fontWeight: '500',
  },
});
