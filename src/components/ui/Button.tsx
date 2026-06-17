import React from 'react';
import {
  TouchableOpacity, Text, StyleSheet, ActivityIndicator, ViewStyle, TextStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../../constants/theme';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  disabled?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  style?: ViewStyle;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'lg',
  isLoading = false,
  disabled = false,
  leftIcon,
  rightIcon,
  style,
}) => {
  const isDisabled = disabled || isLoading;

  const heights = { sm: 40, md: 48, lg: 56 };
  const fontSizes = { sm: 13, md: 14, lg: 16 };

  if (variant === 'primary') {
    return (
      <TouchableOpacity
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          onPress();
        }}
        disabled={isDisabled}
        activeOpacity={0.85}
        style={[{ borderRadius: BorderRadius.xl, overflow: 'hidden', opacity: isDisabled ? 0.6 : 1 }, Shadows.glow, style]}
      >
        <LinearGradient
          colors={['#6366F1', '#8B5CF6', '#A855F7']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.base, { height: heights[size] }]}
        >
          {isLoading ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <>
              {leftIcon}
              <Text style={[styles.primaryText, { fontSize: fontSizes[size] }]}>{title}</Text>
              {rightIcon}
            </>
          )}
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  if (variant === 'secondary') {
    return (
      <TouchableOpacity
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          onPress();
        }}
        disabled={isDisabled}
        activeOpacity={0.85}
        style={[{ borderRadius: BorderRadius.xl, overflow: 'hidden', opacity: isDisabled ? 0.6 : 1 }, style]}
      >
        <LinearGradient
          colors={['#EC4899', '#F472B6']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.base, { height: heights[size] }]}
        >
          {isLoading ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <>
              {leftIcon}
              <Text style={[styles.primaryText, { fontSize: fontSizes[size] }]}>{title}</Text>
              {rightIcon}
            </>
          )}
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  if (variant === 'danger') {
    return (
      <TouchableOpacity
        onPress={() => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          onPress();
        }}
        disabled={isDisabled}
        activeOpacity={0.85}
        style={[styles.base, styles.dangerBtn, { height: heights[size], opacity: isDisabled ? 0.6 : 1 }, style]}
      >
        {isLoading ? <ActivityIndicator color={Colors.error} /> : (
          <>
            {leftIcon}
            <Text style={[styles.dangerText, { fontSize: fontSizes[size] }]}>{title}</Text>
            {rightIcon}
          </>
        )}
      </TouchableOpacity>
    );
  }

  if (variant === 'ghost') {
    return (
      <TouchableOpacity
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          onPress();
        }}
        disabled={isDisabled}
        activeOpacity={0.7}
        style={[styles.base, styles.ghostBtn, { height: heights[size], opacity: isDisabled ? 0.6 : 1 }, style]}
      >
        {isLoading ? <ActivityIndicator color={Colors.primary} /> : (
          <>
            {leftIcon}
            <Text style={[styles.ghostText, { fontSize: fontSizes[size] }]}>{title}</Text>
            {rightIcon}
          </>
        )}
      </TouchableOpacity>
    );
  }

  // Outline
  return (
    <TouchableOpacity
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onPress();
      }}
      disabled={isDisabled}
      activeOpacity={0.8}
      style={[styles.base, styles.outlineBtn, { height: heights[size], opacity: isDisabled ? 0.6 : 1 }, style]}
    >
      {isLoading ? <ActivityIndicator color={Colors.primary} /> : (
        <>
          {leftIcon}
          <Text style={[styles.outlineText, { fontSize: fontSizes[size] }]}>{title}</Text>
          {rightIcon}
        </>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    borderRadius: BorderRadius.xl,
    paddingHorizontal: Spacing.xl,
  },
  primaryText: {
    color: '#FFFFFF',
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  outlineBtn: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: Colors.primary,
  },
  outlineText: {
    color: Colors.primary,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  ghostBtn: {
    backgroundColor: Colors.primary + '12',
  },
  ghostText: {
    color: Colors.primary,
    fontWeight: '700',
  },
  dangerBtn: {
    backgroundColor: Colors.errorLight,
    borderWidth: 1.5,
    borderColor: Colors.error + '30',
  },
  dangerText: {
    color: Colors.error,
    fontWeight: '700',
  },
});
