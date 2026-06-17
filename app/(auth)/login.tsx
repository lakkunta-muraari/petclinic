import React, { useState, useCallback, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert,
  KeyboardAvoidingView, Platform, Dimensions, TextInput,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useTheme, Typography, Spacing, BorderRadius, Shadows } from '../../src/constants/theme';
import { Input } from '../../src/components/ui/Input';
import { Button } from '../../src/components/ui/Button';
import { authService } from '../../src/services/authService';
import { useAuthStore } from '../../src/store';

const { width, height } = Dimensions.get('window');

export default function LoginScreen() {
  const router = useRouter();
  const colors = useTheme();
  const { setUser } = useAuthStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const passwordRef = useRef<TextInput>(null);

  const validate = () => {
    const newErrors: { email?: string; password?: string } = {};
    if (!email || !/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Invalid email address';
    }
    if (!password || password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    return newErrors;
  };

  const onSubmit = async () => {
    const newErrors = validate();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    setErrors({});
    setIsLoading(true);
    try {
      const fbUser = await authService.login(email, password);
      const profile = await authService.getUserProfile(fbUser.uid);
      setUser(profile);
      router.replace('/(tabs)/home');
    } catch (err: any) {
      Alert.alert('Login Failed', err.message || 'Invalid credentials. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // CRITICAL FIX: Do NOT call setErrors inside onChange.
  // Calling setErrors on every keystroke causes a state update → re-render → focus loss.
  // Errors are only cleared on submit.
  const handleEmailChange = useCallback((text: string) => {
    setEmail(text);
  }, []);

  const handlePasswordChange = useCallback((text: string) => {
    setPassword(text);
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      {/* Premium Gradient Header */}
      <View style={styles.gradientHeader}>
        <LinearGradient
          colors={['#4F46E5', '#7C3AED', '#A855F7']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
        <View style={[styles.circle, styles.circle1]} />
        <View style={[styles.circle, styles.circle2]} />
        <View style={[styles.circle, styles.circle3]} />
        
        <SafeAreaView style={styles.header}>
          <View style={styles.logoContainer}>
            <View style={styles.logoCircle}>
              <Text style={styles.logoEmoji}>🐾</Text>
            </View>
          </View>
          <Text style={styles.appName}>PetClinic</Text>
          <Text style={styles.tagline}>Find your stress-relief companion ✨</Text>
        </SafeAreaView>
      </View>

      <View style={styles.flex}>
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="always"
          bounces={false}
        >
          {/* Card */}
          <View style={[styles.card, { backgroundColor: colors.surface }]}>
            <View style={styles.cardHeader}>
              <Text style={[styles.title, { color: colors.textPrimary }]}>Welcome Back 👋</Text>
              <Text style={[styles.subtitle, { color: colors.textTertiary }]}>Sign in to continue</Text>
            </View>

            <Input
              label="Email Address"
              placeholder="hello@petclinic.com"
              value={email}
              onChangeText={handleEmailChange}
              leftIcon="mail-outline"
              keyboardType="email-address"
              autoCapitalize="none"
              error={errors.email}
              autoCorrect={false}
              returnKeyType="next"
              onSubmitEditing={() => passwordRef.current?.focus()}
              blurOnSubmit={false}
            />

            <Input
              ref={passwordRef}
              label="Password"
              placeholder="••••••••"
              value={password}
              onChangeText={handlePasswordChange}
              leftIcon="lock-closed-outline"
              isPassword
              error={errors.password}
              autoCorrect={false}
              returnKeyType="done"
              onSubmitEditing={onSubmit}
            />

            <TouchableOpacity
              onPress={() => router.push('/(auth)/forgot-password')}
              style={styles.forgotBtn}
            >
              <Text style={[styles.forgotText, { color: colors.primary }]}>Forgot Password?</Text>
            </TouchableOpacity>

            <Button
              title="Sign In"
              onPress={onSubmit}
              isLoading={isLoading}
              style={styles.submitBtn}
            />

            <View style={styles.registerRow}>
              <Text style={[styles.registerText, { color: colors.textSecondary }]}>Don't have an account?</Text>
              <TouchableOpacity onPress={() => router.push('/(auth)/register')}>
                <Text style={[styles.registerLink, { color: colors.primary }]}> Create Account</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  flex: { flex: 1 },
  gradientHeader: { 
    height: height * 0.42, 
    justifyContent: 'center',
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
    overflow: 'hidden',
    backgroundColor: '#4F46E5',
    ...Shadows.lg,
  },
  header: { alignItems: 'center', paddingTop: 30 },
  circle: { position: 'absolute', borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.08)' },
  circle1: { width: 240, height: 240, top: -60, right: -60 },
  circle2: { width: 180, height: 180, top: 100, left: -60 },
  circle3: { width: 120, height: 120, top: 40, right: 100 },
  logoContainer: { marginBottom: Spacing.md },
  logoCircle: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: 'rgba(255,255,255,0.4)',
  },
  logoEmoji: { fontSize: 36 },
  appName: { fontSize: 36, fontWeight: '900', color: '#FFFFFF', letterSpacing: -1 },
  tagline: { fontSize: 13, color: 'rgba(255,255,255,0.9)', fontWeight: '600' },
  
  scrollContent: { paddingHorizontal: Spacing.xl, paddingBottom: 60 },
  card: {
    borderRadius: BorderRadius['2xl'],
    padding: Spacing.xl,
    marginTop: -50,
    ...Shadows.lg,
  },
  cardHeader: { marginBottom: Spacing.xl },
  title: { fontSize: Typography.fontSize['2xl'], fontWeight: '900', letterSpacing: -0.5 },
  subtitle: { fontSize: Typography.fontSize.sm, marginTop: 4 },
  forgotBtn: { alignSelf: 'flex-end', marginTop: 0, marginBottom: Spacing.md },
  forgotText: { fontSize: 13, fontWeight: '700' },
  submitBtn: { marginTop: Spacing.sm },
  registerRow: { flexDirection: 'row', justifyContent: 'center', marginTop: Spacing.xl },
  registerText: { fontSize: 14 },
  registerLink: { fontSize: 14, fontWeight: '800' },
});
