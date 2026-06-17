import React, { useState, useMemo, useCallback } from 'react';
import {
  View, TextInput, Text, StyleSheet, TouchableOpacity, TextInputProps, ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, BorderRadius, Spacing, Typography, Shadows } from '../../constants/theme';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  leftIcon?: keyof typeof Ionicons.glyphMap;
  rightIcon?: keyof typeof Ionicons.glyphMap;
  onRightIconPress?: () => void;
  containerStyle?: ViewStyle;
  isPassword?: boolean;
}

const InputComponent = React.forwardRef<TextInput, InputProps>(({
  label,
  error,
  leftIcon,
  rightIcon,
  onRightIconPress,
  containerStyle,
  isPassword,
  style: inputStyleProp,
  onFocus,
  onBlur,
  ...props
}, ref) => {
  const colors = useTheme();
  const [showPassword, setShowPassword] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  // MEMOIZED CALLED FOR STABILITY
  const handleFocus = useCallback((e: any) => {
    onFocus?.(e);
  }, [onFocus]);

  const handleBlur = useCallback((e: any) => {
    onBlur?.(e);
  }, [onBlur]);

  // ULTRA STABLE STATIC STYLES
  // We remove the 'isFocused' state from styles to prevent any layout shifts
  // on Android which can trigger keyboard dismissal.
  const flatContainerStyle = useMemo(() => {
    return StyleSheet.flatten([
      styles.container,
      { backgroundColor: colors.surfaceSecondary, borderColor: colors.border },
      error && { borderColor: colors.error, backgroundColor: colors.errorLight },
      props.multiline && styles.multilineContainer,
      containerStyle,
    ]);
  }, [colors, error, props.multiline, containerStyle]);

  const flatInputStyle = useMemo(() => {
    return StyleSheet.flatten([
      styles.input,
      { color: colors.textPrimary },
      inputStyleProp,
      props.multiline && styles.multilineInput,
    ]);
  }, [colors.textPrimary, inputStyleProp, props.multiline]);

  return (
    <View style={styles.wrapper}>
      {label && <Text style={[styles.label, { color: colors.textPrimary }]}>{label}</Text>}
      <View style={flatContainerStyle as any}>
        {leftIcon && (
          <View style={[styles.iconWrap, { backgroundColor: colors.surface }]}>
            <Ionicons name={leftIcon} size={20} color={colors.textTertiary} />
          </View>
        )}
        <TextInput
          ref={ref}
          {...props}
          value={props.value ?? ''}
          style={flatInputStyle as any}
          onFocus={handleFocus}
          onBlur={handleBlur}
          placeholderTextColor={colors.textTertiary}
          autoCorrect={false}
          secureTextEntry={isPassword && !showPassword}
          blurOnSubmit={props.multiline ? false : props.blurOnSubmit}
          underlineColorAndroid="transparent"
          selectionColor={colors.primary}
        />
        {isPassword && (
          <TouchableOpacity 
            onPress={() => setShowPassword(!showPassword)} 
            style={styles.rightIcon} 
            activeOpacity={0.7}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons
              name={showPassword ? 'eye-off-outline' : 'eye-outline'}
              size={20}
              color={colors.textTertiary}
            />
          </TouchableOpacity>
        )}
      </View>
      {error && (
        <View style={styles.errorRow}>
          <Ionicons name="alert-circle" size={13} color={colors.error} />
          <Text style={[styles.error, { color: colors.error }]}>{error}</Text>
        </View>
      )}
    </View>
  );
});

export const Input = React.memo(InputComponent);

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: Spacing.base,
  },
  label: {
    fontSize: Typography.fontSize.sm,
    fontWeight: '700',
    marginBottom: 6,
    letterSpacing: 0.2,
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: BorderRadius.lg,
    borderWidth: 2,
    borderColor: 'transparent',
    paddingHorizontal: Spacing.md,
    height: 56,
  },
  multilineContainer: { 
    height: undefined, 
    minHeight: 100, 
    paddingTop: Spacing.sm, 
    paddingBottom: Spacing.sm,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.sm,
  },
  rightIcon: {
    padding: Spacing.xs,
  },
  input: {
    flex: 1,
    fontSize: Typography.fontSize.base,
    paddingVertical: 0,
    fontWeight: '500',
  },
  multilineInput: { 
    textAlignVertical: 'top',
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 6,
    marginLeft: 4,
  },
  error: {
    fontSize: Typography.fontSize.xs,
    fontWeight: '500',
  },
});
