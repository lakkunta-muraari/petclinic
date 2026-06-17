import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, Colors, Typography, Spacing, BorderRadius } from '../../constants/theme';

// ─── Animated Skeleton ─────────────────────────────────
interface SkeletonProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: any;
}

export const Skeleton: React.FC<SkeletonProps> = ({
  width = '100%',
  height = 20,
  borderRadius = BorderRadius.md,
  style,
}) => {
  const colors = useTheme();
  const pulse = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 800, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0.3, duration: 800, useNativeDriver: true }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, []);

  return (
    <Animated.View
      style={[
        {
          width: width as any,
          height,
          borderRadius,
          backgroundColor: colors.surfaceSecondary,
          opacity: pulse,
        },
        style,
      ]}
    />
  );
};

// ─── Avatar ────────────────────────────────────────────
interface AvatarProps {
  uri?: string | null;
  name?: string;
  size?: number;
}

export const Avatar: React.FC<AvatarProps> = ({ uri, name, size = 44 }) => {
  const initials = name
    ? name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
    : '?';

  const colorPalette = ['#6366F1', '#EC4899', '#14B8A6', '#F59E0B', '#8B5CF6', '#EF4444'];
  const colorIndex = (name ?? '').length % colorPalette.length;

  if (uri) {
    return (
      <View style={[styles.avatarBorder, { width: size + 4, height: size + 4, borderRadius: (size + 4) / 2 }]}>
        <Animated.Image
          source={{ uri }}
          style={{ width: size, height: size, borderRadius: size / 2 }}
        />
      </View>
    );
  }

  return (
    <View style={[styles.avatarBorder, { width: size + 4, height: size + 4, borderRadius: (size + 4) / 2 }]}>
      <View
        style={[
          styles.avatarFallback,
          { width: size, height: size, borderRadius: size / 2, backgroundColor: colorPalette[colorIndex] },
        ]}
      >
        <Text style={[styles.avatarText, { fontSize: size * 0.38 }]}>{initials}</Text>
      </View>
    </View>
  );
};

// ─── Rating Stars (Interactive + Display) ──────────────
interface RatingStarsProps {
  rating: number;
  size?: number;
  showCount?: boolean;
  count?: number;
  interactive?: boolean;
  onRate?: (val: number) => void;
}

export const RatingStars: React.FC<RatingStarsProps> = ({
  rating, size = 16, showCount, count, interactive, onRate,
}) => {
  const colors = useTheme();
  return (
    <View style={styles.starsRow}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Ionicons
          key={i}
          name={i <= Math.floor(rating) ? 'star' : i - 0.5 <= rating ? 'star-half' : 'star-outline'}
          size={size}
          color="#F59E0B"
          onPress={interactive && onRate ? () => onRate(i) : undefined}
          style={interactive ? { padding: 4 } : undefined}
        />
      ))}
      {showCount && count !== undefined && (
        <Text style={[styles.starCount, { fontSize: size * 0.75, color: colors.textTertiary }]}>({count})</Text>
      )}
    </View>
  );
};

// ─── Badge ─────────────────────────────────────────────
interface BadgeProps {
  label: string;
  color?: string;
  bgColor?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  size?: 'sm' | 'md';
}

export const Badge: React.FC<BadgeProps> = ({
  label,
  color,
  bgColor,
  icon,
  size = 'sm',
}) => {
  const colors = useTheme();
  const themeColor = color || colors.primary;
  const themeBgColor = bgColor || colors.primary + '15';

  return (
    <View style={[styles.badge, { backgroundColor: themeBgColor, paddingHorizontal: size === 'md' ? 14 : 10, paddingVertical: size === 'md' ? 6 : 4 }]}>
      {icon && <Ionicons name={icon} size={size === 'md' ? 14 : 12} color={themeColor} />}
      <Text style={[styles.badgeText, { color: themeColor, fontSize: size === 'md' ? 13 : 11 }]}>{label}</Text>
    </View>
  );
};

// ─── Glass Card ────────────────────────────────────────
interface GlassCardProps {
  children: React.ReactNode;
  style?: any;
}

export const GlassCard: React.FC<GlassCardProps> = ({ children, style }) => {
  return (
    <View style={[styles.glassCard, style]}>
      {children}
    </View>
  );
};

// ─── Section Header ────────────────────────────────────
interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  action?: string;
  onAction?: () => void;
  emoji?: string;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  title, subtitle, action, onAction, emoji,
}) => {
  const colors = useTheme();
  return (
    <View style={styles.sectionHeader}>
      <View style={{ flex: 1 }}>
        <View style={styles.sectionTitleRow}>
          {emoji && <Text style={{ fontSize: 20 }}>{emoji}</Text>}
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>{title}</Text>
        </View>
        {subtitle && <Text style={[styles.sectionSub, { color: colors.textTertiary }]}>{subtitle}</Text>}
      </View>
      {action && onAction && (
        <Text style={[styles.sectionAction, { color: colors.primary }]} onPress={onAction}>{action} →</Text>
      )}
    </View>
  );
};

// ─── Stat Card ─────────────────────────────────────────
interface StatCardProps {
  value: string | number;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  color?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  value, label, icon, color = '#6366F1',
}) => {
  const colors = useTheme();
  return (
    <View style={[styles.statCard, { backgroundColor: colors.surface }]}>
      <View style={[styles.statIconBox, { backgroundColor: color + '15' }]}>
        <Ionicons name={icon} size={20} color={color} />
      </View>
      <Text style={[styles.statValue, { color: colors.textPrimary }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: colors.textTertiary }]}>{label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  // Avatar
  avatarBorder: {
    borderWidth: 2,
    borderColor: 'rgba(99, 102, 241, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarFallback: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontWeight: '800',
    letterSpacing: 0.5,
  },

  // Stars
  starsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  starCount: {
    marginLeft: 4,
    fontWeight: '600',
  },

  // Badge
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: BorderRadius.full,
  },
  badgeText: {
    fontWeight: '700',
    letterSpacing: 0.2,
  },

  // Glass Card
  glassCard: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: BorderRadius.xl,
    padding: Spacing.base,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.5)',
  },

  // Section Header
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
    marginTop: Spacing.lg,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  sectionSub: {
    fontSize: Typography.fontSize.sm,
    marginTop: 2,
  },
  sectionAction: {
    fontSize: Typography.fontSize.sm,
    fontWeight: '700',
    marginTop: 4,
  },

  // Stat Card
  statCard: {
    flex: 1,
    borderRadius: BorderRadius.xl,
    padding: Spacing.md,
    alignItems: 'center',
    gap: 6,
  },
  statIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statValue: {
    fontSize: Typography.fontSize.xl,
    fontWeight: '800',
  },
  statLabel: {
    fontSize: Typography.fontSize.xs,
    fontWeight: '600',
  },
});
