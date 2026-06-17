import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Image, FlatList,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTheme, Typography, Spacing, BorderRadius, Shadows } from '../src/constants/theme';
import { Input } from '../src/components/ui/Input';
import { Button } from '../src/components/ui/Button';
import { useAuthStore } from '../src/store';
import { useCreatePet } from '../src/hooks/useData';
import { PET_CATEGORIES, TEMPERAMENT_OPTIONS } from '../src/constants';

const schema = z.object({
  name: z.string().min(1, 'Pet name is required'),
  breed: z.string().min(1, 'Breed is required'),
  ageYears: z.number().min(0).max(30),
  ageMonths: z.number().min(0).max(11),
  gender: z.enum(['male', 'female']),
  category: z.enum(['dog', 'cat', 'rabbit', 'bird', 'exotic']),
  vaccinated: z.boolean(),
  temperament: z.array(z.string()).min(1, 'Select at least one temperament'),
  description: z.string().min(20, 'Description must be at least 20 characters'),
  price: z.number().min(1, 'Price must be greater than 0'),
  color: z.string().min(1, 'Color is required'),
  weight: z.number().min(0.1, 'Weight is required'),
  size: z.enum(['small', 'medium', 'large', 'giant']),
});

type FormData = z.infer<typeof schema>;

export default function CreatePetScreen() {
  const router = useRouter();
  const colors = useTheme();
  const { user } = useAuthStore();
  const [imageUrl, setImageUrl] = useState('');
  const [locationText, setLocationText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedTemperament, setSelectedTemperament] = useState<string[]>([]);
  const { mutateAsync: createPet } = useCreatePet();

  const { control, handleSubmit, setValue, watch, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      gender: 'male',
      category: 'dog',
      vaccinated: false,
      temperament: [],
      ageYears: 1,
      ageMonths: 0,
      price: 200,
      size: 'medium',
      color: '',
      weight: 5,
    },
  });

  const vaccinated = watch('vaccinated');
  const gender = watch('gender');
  const category = watch('category');

  const toggleTemperament = (t: string) => {
    const updated = selectedTemperament.includes(t)
      ? selectedTemperament.filter(x => x !== t)
      : [...selectedTemperament, t];
    setSelectedTemperament(updated);
    setValue('temperament', updated);
  };

  const onSubmit = async (data: FormData) => {
    if (!user) return;
    if (!imageUrl.trim()) {
      Alert.alert('Photo required', 'Please provide an image URL for your pet.');
      return;
    }

    if (!locationText.trim()) {
      Alert.alert('Location required', 'Please provide your city/address.');
      return;
    }

    setIsSubmitting(true);
    try {
      const location = {
        latitude: 0,
        longitude: 0,
        address: locationText.trim(),
      };

      await createPet({
        ownerId: user.uid,
        ownerName: user.name,
        ownerPhoto: user.photoURL,
        form: data,
        imageUrls: [imageUrl.trim()],
        location
      });

      Alert.alert('Pet Listed! 🎉', 'Your pet profile is now live.', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to create pet. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="close" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.textPrimary }]}>List Your Pet 🐾</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {/* Image URL Input */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Pet Photo URL *</Text>
          <Input
            placeholder="https://example.com/pet.jpg"
            value={imageUrl}
            onChangeText={setImageUrl}
            leftIcon="image-outline"
          />
          {imageUrl.trim() ? (
            <Image source={{ uri: imageUrl.trim() }} style={{ width: '100%', height: 200, borderRadius: BorderRadius.lg, marginTop: Spacing.sm }} />
          ) : null}
          <Text style={[styles.hint, { color: colors.textTertiary }]}>Please provide a direct web link to an image of your pet.</Text>
        </View>

        {/* Basic Info */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Basic Information</Text>
          <Controller control={control} name="name" render={({ field: { onChange, value } }) => (
            <Input label="Pet Name" placeholder="e.g. Buddy" value={value} onChangeText={onChange} leftIcon="paw-outline" error={errors.name?.message} />
          )} />
          <Controller control={control} name="breed" render={({ field: { onChange, value } }) => (
            <Input label="Breed" placeholder="e.g. Golden Retriever" value={value} onChangeText={onChange} leftIcon="information-circle-outline" error={errors.breed?.message} />
          )} />
          <Input 
            label="Location (City, State)" 
            placeholder="e.g. Mumbai, Maharashtra" 
            value={locationText} 
            onChangeText={setLocationText} 
            leftIcon="location-outline" 
          />
          <View style={styles.row}>
            <Controller control={control} name="ageYears" render={({ field: { onChange, value } }) => (
              <Input
                label="Age (Years)"
                placeholder="1"
                value={String(value)}
                onChangeText={(v) => onChange(Number(v) || 0)}
                keyboardType="numeric"
                containerStyle={{ flex: 1 }}
                error={errors.ageYears?.message}
              />
            )} />
            <Controller control={control} name="ageMonths" render={({ field: { onChange, value } }) => (
              <Input
                label="Age (Months)"
                placeholder="6"
                value={String(value)}
                onChangeText={(v) => onChange(Number(v) || 0)}
                keyboardType="numeric"
                containerStyle={{ flex: 1 }}
                error={errors.ageMonths?.message}
              />
            )} />
          </View>
          
          <Controller control={control} name="price" render={({ field: { onChange, value } }) => (
            <Input
              label="Price per hr (₹)"
              placeholder="200"
              value={String(value)}
              onChangeText={(v) => onChange(Number(v) || 0)}
              keyboardType="numeric"
              leftIcon="cash-outline"
              error={errors.price?.message}
            />
          )} />
          
          <View style={styles.row}>
            <Controller control={control} name="color" render={({ field: { onChange, value } }) => (
              <Input
                label="Color"
                placeholder="e.g. White"
                value={value}
                onChangeText={onChange}
                containerStyle={{ flex: 1 }}
                error={errors.color?.message}
              />
            )} />
            <Controller control={control} name="weight" render={({ field: { onChange, value } }) => (
              <Input
                label="Weight (kg)"
                placeholder="5"
                value={String(value)}
                onChangeText={(v) => onChange(Number(v) || 0)}
                keyboardType="numeric"
                containerStyle={{ flex: 1 }}
                error={errors.weight?.message}
              />
            )} />
          </View>
        </View>

        {/* Size Selection */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Pet Size</Text>
          <View style={styles.sizeRow}>
            {(['small', 'medium', 'large', 'giant'] as const).map(s => (
              <TouchableOpacity 
                key={s} 
                style={[styles.sizeBtn, { backgroundColor: colors.surface, borderColor: colors.border }, watch('size') === s && { borderColor: colors.primary, backgroundColor: colors.primary + '10' }]} 
                onPress={() => setValue('size', s)}
              >
                <Text style={[styles.sizeText, { color: colors.textTertiary }, watch('size') === s && { color: colors.primary }]}>
                  {s.charAt(0).toUpperCase() + s.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Gender */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Gender</Text>
          <View style={styles.optionRow}>
            {(['male', 'female'] as const).map(g => (
              <TouchableOpacity 
                key={g} 
                style={[styles.optionBtn, { backgroundColor: colors.surface, borderColor: colors.border }, gender === g && { borderColor: colors.primary, backgroundColor: colors.primary + '10' }]} 
                onPress={() => setValue('gender', g)}
              >
                <Text style={{ fontSize: 24, color: colors.textPrimary }}>{g === 'male' ? '♂' : '♀'}</Text>
                <Text style={[styles.optionText, { color: colors.textSecondary }, gender === g && { color: colors.primary }]}>{g === 'male' ? 'Male' : 'Female'}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Category */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Category</Text>
          <FlatList
            data={PET_CATEGORIES}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[styles.catBtn, { backgroundColor: item.color }, category === item.id && { borderColor: colors.primary }]}
                onPress={() => setValue('category', item.id as any)}
              >
                <Text style={{ fontSize: 24 }}>{item.emoji}</Text>
                <Text style={[styles.catText, { color: colors.textSecondary }, category === item.id && { color: colors.primary }]}>{item.label}</Text>
              </TouchableOpacity>
            )}
          />
        </View>

        {/* Temperament */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Temperament</Text>
          {errors.temperament && <Text style={[styles.errText, { color: colors.error }]}>{errors.temperament.message}</Text>}
          <View style={styles.tempGrid}>
            {TEMPERAMENT_OPTIONS.map(t => (
              <TouchableOpacity
                key={t}
                style={[styles.tempChip, { backgroundColor: colors.surface, borderColor: colors.border }, selectedTemperament.includes(t) && { backgroundColor: colors.primary, borderColor: colors.primary }]}
                onPress={() => toggleTemperament(t)}
              >
                <Text style={[styles.tempText, { color: colors.textSecondary }, selectedTemperament.includes(t) && { color: '#fff' }]}>
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Vaccinated */}
        <View style={styles.section}>
          <TouchableOpacity style={styles.checkRow} onPress={() => setValue('vaccinated', !vaccinated)}>
            <View style={[styles.checkbox, { borderColor: colors.border }, vaccinated && { backgroundColor: colors.success, borderColor: colors.success }]}>
              {vaccinated && <Ionicons name="checkmark" size={14} color="#fff" />}
            </View>
            <Text style={[styles.checkLabel, { color: colors.textPrimary }]}>Pet is vaccinated ✅</Text>
          </TouchableOpacity>
        </View>

        {/* Description */}
        <View style={styles.section}>
          <Controller control={control} name="description" render={({ field: { onChange, value } }) => (
            <Input
              label="Description"
              placeholder="Tell users about your pet's personality, what they love, any special needs..."
              value={value}
              onChangeText={onChange}
              multiline
              numberOfLines={4}
              error={errors.description?.message}
            />
          )} />
        </View>

        <Button
          title="List My Pet 🐾"
          onPress={handleSubmit(onSubmit)}
          isLoading={isSubmitting}
          style={{ marginTop: Spacing.md }}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: Spacing.base, borderBottomWidth: 1 },
  title: { fontSize: Typography.fontSize.lg, fontWeight: '700' },
  content: { padding: Spacing.base, paddingBottom: 80 },
  section: { marginBottom: Spacing.xl },
  sectionTitle: { fontSize: Typography.fontSize.base, fontWeight: '700', marginBottom: Spacing.md },
  hint: { fontSize: Typography.fontSize.xs },
  row: { flexDirection: 'row', gap: Spacing.md },
  optionRow: { flexDirection: 'row', gap: Spacing.md },
  optionBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.sm,
    padding: Spacing.md, borderRadius: BorderRadius.xl,
    borderWidth: 1.5,
  },
  optionText: { fontSize: Typography.fontSize.sm, fontWeight: '600' },
  catBtn: { alignItems: 'center', padding: Spacing.md, borderRadius: BorderRadius.xl, marginRight: Spacing.sm, borderWidth: 2, borderColor: 'transparent', minWidth: 80 },
  catText: { fontSize: Typography.fontSize.xs, fontWeight: '600', marginTop: 4 },
  tempGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  tempChip: { paddingHorizontal: Spacing.md, paddingVertical: 8, borderRadius: BorderRadius.full, borderWidth: 1.5 },
  tempText: { fontSize: Typography.fontSize.sm, fontWeight: '600' },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  checkbox: { width: 24, height: 24, borderRadius: 6, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  checkLabel: { fontSize: Typography.fontSize.base, fontWeight: '600' },
  errText: { fontSize: Typography.fontSize.xs, marginBottom: Spacing.sm },
  sizeRow: { flexDirection: 'row', gap: Spacing.sm },
  sizeBtn: { flex: 1, paddingVertical: 10, borderRadius: BorderRadius.lg, borderWidth: 1.5, alignItems: 'center' },
  sizeText: { fontSize: Typography.fontSize.xs, fontWeight: '700' },
});
