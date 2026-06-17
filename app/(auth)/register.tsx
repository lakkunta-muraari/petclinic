import React, { useState, useCallback, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert,
  KeyboardAvoidingView, Platform, Dimensions, TextInput,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, Typography, Spacing, BorderRadius, Shadows } from '../../src/constants/theme';
import { Input } from '../../src/components/ui/Input';
import { Button } from '../../src/components/ui/Button';
import { authService } from '../../src/services/authService';
import { useAuthStore } from '../../src/store';
import { UserRole } from '../../src/types';

const { width, height } = Dimensions.get('window');

export default function RegisterScreen() {
  const router = useRouter();
  const colors = useTheme();
  const { setUser } = useAuthStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedRole, setSelectedRole] = useState<UserRole>('user');
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Refs for chaining focus
  const emailRef = useRef<TextInput>(null);
  const phoneRef = useRef<TextInput>(null);
  const passwordRef = useRef<TextInput>(null);
  const confirmRef = useRef<TextInput>(null);

  const onSubmit = async () => {
    const newErrors: Record<string, string> = {};
    if (name.length < 2) newErrors.name = 'Name must be at least 2 characters';
    if (!/\S+@\S+\.\S+/.test(email)) newErrors.email = 'Invalid email address';
    if (phone.length < 10) newErrors.phone = 'Enter a valid phone number';
    if (password.length < 8) newErrors.password = 'Password must be at least 8 characters';
    if (password !== confirmPassword) newErrors.confirmPassword = "Passwords don't match";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    setIsLoading(true);
    try {
      const user = await authService.register({
        name, email, phone, password, confirmPassword, role: selectedRole
      });
      setUser(user);
      router.replace('/(tabs)/home');
    } catch (err: any) {
      Alert.alert('Registration Failed', err.message || 'Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleNameChange = useCallback((t: string) => setName(t), []);
  const handleEmailChange = useCallback((t: string) => setEmail(t), []);
  const handlePhoneChange = useCallback((t: string) => setPhone(t), []);
  const handlePasswordChange = useCallback((t: string) => setPassword(t), []);
  const handleConfirmPasswordChange = useCallback((t: string) => setConfirmPassword(t), []);

  const dyn = {
    card: [styles.card, { backgroundColor: colors.surface }],
    roleBtn: (role: UserRole) => [
      styles.roleBtn,
      { backgroundColor: colors.surface, borderColor: colors.border },
      selectedRole === role && { borderColor: colors.primary, backgroundColor: colors.primary + '10' }
    ],
    roleText: (role: UserRole) => [
      styles.roleText,
      { color: colors.textSecondary },
      selectedRole === role && { color: colors.primary }
    ]
  };

  return (
    <View style={styles.outerContainer}>
      <StatusBar style="light" />
      {/* Premium Gradient Header for Consistency */}
      <View style={styles.gradientHeader}>
        <LinearGradient
          colors={['#4F46E5', '#7C3AED', '#A855F7']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
        <View style={[styles.circle, styles.circle1]} />
        <View style={[styles.circle, styles.circle2]} />
        
        <SafeAreaView style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.appName}>Create Account</Text>
          <Text style={styles.tagline}>Join the PetClinic family 🐾</Text>
        </SafeAreaView>
      </View>

      <View style={styles.flex}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="always"
          bounces={false}
        >
          {/* Role Selector */}
          <View style={styles.roleContainer}>
            <Text style={[styles.roleLabel, { color: colors.textPrimary }]}>Choose your role</Text>
            <View style={styles.roleRow}>
              <TouchableOpacity
                style={dyn.roleBtn('user')}
                onPress={() => setSelectedRole('user')}
                activeOpacity={0.7}
              >
                <Text style={styles.roleEmoji}>🙋‍♂️</Text>
                <Text style={dyn.roleText('user')}>Find Pets</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={dyn.roleBtn('owner')}
                onPress={() => setSelectedRole('owner')}
                activeOpacity={0.7}
              >
                <Text style={styles.roleEmoji}>🐾</Text>
                <Text style={dyn.roleText('owner')}>List Pet</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Form Card */}
          <View style={[styles.card, { backgroundColor: colors.surface }]}>
            <Input label="Full Name" placeholder="John Doe" value={name} onChangeText={handleNameChange} leftIcon="person-outline" error={errors.name} autoCorrect={false} />
            <Input ref={emailRef} label="Email Address" placeholder="you@example.com" value={email} onChangeText={handleEmailChange} leftIcon="mail-outline" keyboardType="email-address" autoCapitalize="none" error={errors.email} autoCorrect={false} />
            <Input ref={phoneRef} label="Mobile" placeholder="+91 98765 43210" value={phone} onChangeText={handlePhoneChange} leftIcon="call-outline" keyboardType="phone-pad" error={errors.phone} autoCorrect={false} />
            <Input ref={passwordRef} label="Password" placeholder="••••••••" value={password} onChangeText={handlePasswordChange} leftIcon="lock-closed-outline" isPassword error={errors.password} autoCorrect={false} />
            <Input ref={confirmRef} label="Confirm Password" placeholder="••••••••" value={confirmPassword} onChangeText={handleConfirmPasswordChange} leftIcon="lock-closed-outline" isPassword error={errors.confirmPassword} autoCorrect={false} />

            <Button title="Create Account" onPress={onSubmit} isLoading={isLoading} style={styles.submitBtn} />

            <View style={styles.loginRow}>
              <Text style={[styles.loginText, { color: colors.textSecondary }]}>Already a member?</Text>
              <TouchableOpacity onPress={() => router.push('/(auth)/login')}>
                <Text style={[styles.loginLink, { color: colors.primary }]}> Sign In</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outerContainer: { flex: 1, backgroundColor: '#F8FAFC' },
  flex: { flex: 1 },
  gradientHeader: { 
    height: height * 0.32, 
    justifyContent: 'center',
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
    overflow: 'hidden',
    backgroundColor: '#4F46E5',
    ...Shadows.lg,
  },
  header: { alignItems: 'center', paddingTop: 20 },
  backBtn: { position: 'absolute', left: 20, top: 45, padding: 8, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 12 },
  appName: { fontSize: 28, fontWeight: '900', color: '#FFFFFF', letterSpacing: -0.5 },
  tagline: { fontSize: 13, color: 'rgba(255,255,255,0.85)', fontWeight: '600' },
  circle: { position: 'absolute', borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.08)' },
  circle1: { width: 180, height: 180, top: -40, right: -40 },
  circle2: { width: 120, height: 120, bottom: -20, left: -20 },
  
  scrollContent: { paddingHorizontal: Spacing.xl, paddingBottom: 60 },
  roleContainer: { marginTop: Spacing.xl, marginBottom: Spacing.lg },
  roleLabel: { fontSize: 14, fontWeight: '700', marginBottom: Spacing.md, marginLeft: 4 },
  roleRow: { flexDirection: 'row', gap: Spacing.md },
  roleBtn: {
    flex: 1, alignItems: 'center', padding: Spacing.md,
    borderRadius: BorderRadius.xl,
    borderWidth: 2, gap: 4,
    ...Shadows.sm,
  },
  roleEmoji: { fontSize: 24 },
  roleText: { fontSize: 13, fontWeight: '700' },
  
  card: { borderRadius: BorderRadius['2xl'], padding: Spacing.xl, ...Shadows.lg },
  submitBtn: { marginTop: Spacing.md },
  loginRow: { flexDirection: 'row', justifyContent: 'center', marginTop: Spacing.xl },
  loginText: { fontSize: 14 },
  loginLink: { fontSize: 14, fontWeight: '800' },
});
