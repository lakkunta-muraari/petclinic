import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTheme, Typography, Spacing, BorderRadius } from '../src/constants/theme';
import { Input } from '../src/components/ui/Input';
import { Button } from '../src/components/ui/Button';
import { useAuthStore } from '../src/store';
import { authService } from '../src/services/authService';

const schema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  phone: z.string().min(10, 'Enter a valid phone number'),
  bio: z.string().optional(),
});
type Form = z.infer<typeof schema>;

export default function EditProfileScreen() {
  const router = useRouter();
  const colors = useTheme();
  const { user, setUser } = useAuthStore();
  const [isLoading, setIsLoading] = useState(false);

  const { control, handleSubmit, formState: { errors } } = useForm<Form>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: user?.name ?? '',
      phone: user?.phone ?? '',
      bio: user?.bio ?? '',
    },
  });

  const onSubmit = async (data: Form) => {
    if (!user) return;
    setIsLoading(true);
    try {
      await authService.updateProfile(user.uid, data);
      setUser({ ...user, ...data });
      Alert.alert('Success', 'Profile updated successfully!', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to update profile.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.textPrimary }]}>Edit Profile</Text>
        <View style={{ width: 24 }} />
      </View>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Personal Information</Text>

          <Controller control={control} name="name" render={({ field: { onChange, value } }) => (
            <Input label="Full Name" value={value} onChangeText={onChange} leftIcon="person-outline" error={errors.name?.message} />
          )} />
          <Controller control={control} name="phone" render={({ field: { onChange, value } }) => (
            <Input label="Mobile Number" value={value} onChangeText={onChange} leftIcon="call-outline" keyboardType="phone-pad" error={errors.phone?.message} />
          )} />

          <Text style={[styles.sectionTitle, { color: colors.textPrimary, marginTop: Spacing.xl }]}>About Me</Text>
          <Controller control={control} name="bio" render={({ field: { onChange, value } }) => (
            <Input
              label="Bio"
              placeholder="Tell others a bit about yourself..."
              value={value}
              onChangeText={onChange}
              multiline
              numberOfLines={4}
              style={{ height: 100, textAlignVertical: 'top' }}
              error={errors.bio?.message}
            />
          )} />

          <Button title="Save Changes" onPress={handleSubmit(onSubmit)} isLoading={isLoading} style={{ marginTop: Spacing.xl }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: Spacing.base, borderBottomWidth: 1 },
  backBtn: { padding: 4 },
  title: { fontSize: Typography.fontSize.lg, fontWeight: '700' },
  content: { padding: Spacing.base },
  sectionTitle: { fontSize: Typography.fontSize.base, fontWeight: '700', marginBottom: Spacing.md },
});
