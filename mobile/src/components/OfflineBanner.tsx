import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Animated,
} from 'react-native';
import { COLORS, SPACING, RADIUS, FONT_SIZE } from '../constants';

interface OfflineBannerProps {
  queueCount: number;
  isSyncing: boolean;
  onSync: () => void;
}

export function OfflineBanner({ queueCount, isSyncing, onSync }: OfflineBannerProps) {
  const slideAnim = useRef(new Animated.Value(-60)).current;

  useEffect(() => {
    Animated.spring(slideAnim, {
      toValue: 0,
      tension: 80,
      friction: 10,
      useNativeDriver: true,
    }).start();
  }, []);

  if (queueCount === 0) return null;

  return (
    <Animated.View style={[styles.container, { transform: [{ translateY: slideAnim }] }]}>
      <View style={styles.left}>
        <Text style={styles.icon}>📡</Text>
        <View>
          <Text style={styles.title}>
            {queueCount} expense{queueCount !== 1 ? 's' : ''} queued offline
          </Text>
          <Text style={styles.subtitle}>Tap to sync when connected</Text>
        </View>
      </View>

      <TouchableOpacity
        style={[styles.syncBtn, isSyncing && styles.syncBtnDisabled]}
        onPress={onSync}
        disabled={isSyncing}
        activeOpacity={0.8}
      >
        {isSyncing ? (
          <ActivityIndicator size="small" color={COLORS.warning} />
        ) : (
          <Text style={styles.syncText}>Sync</Text>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.warningLight,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.md,
    borderWidth: 1.5,
    borderColor: '#FCD34D',
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    flex: 1,
  },
  icon: { fontSize: 20 },
  title: {
    fontSize: FONT_SIZE.sm,
    fontWeight: '700',
    color: '#92400E',
  },
  subtitle: {
    fontSize: FONT_SIZE.xs,
    color: '#B45309',
    marginTop: 1,
  },
  syncBtn: {
    backgroundColor: '#FEF3C7',
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderWidth: 1,
    borderColor: '#FCD34D',
    minWidth: 56,
    alignItems: 'center',
  },
  syncBtnDisabled: {
    opacity: 0.6,
  },
  syncText: {
    fontSize: FONT_SIZE.sm,
    fontWeight: '700',
    color: '#92400E',
  },
});
