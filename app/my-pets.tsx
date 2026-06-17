import React from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  ActivityIndicator, Image, Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme, Typography, Spacing, BorderRadius, Shadows } from '../src/constants/theme';
import { useOwnerPets, useDeletePet } from '../src/hooks/useData';
import { useAuthStore } from '../src/store';
import { Pet } from '../src/types';

export default function MyPetsScreen() {
  const router = useRouter();
  const colors = useTheme();
  const { user } = useAuthStore();
  const { data: pets = [], isLoading } = useOwnerPets(user?.uid ?? '');
  const { mutateAsync: deletePet } = useDeletePet();

  const handleDeactivate = (pet: Pet) => {
    Alert.alert(
      'Remove Listing',
      `Remove "${pet.name}" from the app? Clients won't be able to see or book them.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            await deletePet(pet.petId);
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header */}
      <LinearGradient
        colors={['#14B8A6', '#0D9488']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>My Listed Pets 🐾</Text>
          <Text style={styles.headerSub}>{pets.length} pets published</Text>
        </View>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => router.push('/create-pet')}
        >
          <Ionicons name="add" size={22} color="#fff" />
        </TouchableOpacity>
      </LinearGradient>

      {isLoading ? (
        <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 40 }} />
      ) : pets.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={{ fontSize: 64 }}>🐶</Text>
          <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>No pets listed yet</Text>
          <Text style={[styles.emptySub, { color: colors.textTertiary }]}>Tap the + button above to list your first pet.</Text>
          <TouchableOpacity
            style={[styles.listBtn, { backgroundColor: colors.primary }]}
            onPress={() => router.push('/create-pet')}
          >
            <Ionicons name="add-circle" size={20} color="#fff" />
            <Text style={styles.listBtnText}>List a Pet</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={[...pets].sort((a, b) => {
            const aTime = (a.createdAt as any)?.toMillis ? (a.createdAt as any).toMillis() : (Number(a.createdAt) || 0);
            const bTime = (b.createdAt as any)?.toMillis ? (b.createdAt as any).toMillis() : (Number(b.createdAt) || 0);
            return bTime - aTime;
          })}
          keyExtractor={(item) => item.petId}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.card, { backgroundColor: colors.surface }]}
              activeOpacity={0.9}
              onPress={() => router.push({ pathname: '/pet-details', params: { petId: item.petId } })}
            >
              {/* Pet Image */}
              {item.images?.[0]?.trim().startsWith('http') ? (
                <Image source={{ uri: item.images[0].trim() }} style={styles.petImg} />
              ) : (
                <View style={[styles.petImg, styles.placeholderImg, { backgroundColor: colors.surfaceSecondary }]}>
                  <Ionicons name="paw" size={36} color={colors.textTertiary + '60'} />
                </View>
              )}

              {/* Pet Info */}
              <View style={styles.info}>
                <View style={styles.nameRow}>
                  <Text style={[styles.petName, { color: colors.textPrimary }]}>{item.name}</Text>
                  <View style={[styles.statusBadge, { backgroundColor: item.isActive ? colors.success + '20' : colors.error + '20' }]}>
                    <View style={[styles.statusDot, { backgroundColor: item.isActive ? colors.success : colors.error }]} />
                    <Text style={[styles.statusText, { color: item.isActive ? colors.success : colors.error }]}>
                      {item.isActive ? 'Active' : 'Inactive'}
                    </Text>
                  </View>
                </View>
                <Text style={[styles.petBreed, { color: colors.textSecondary }]}>{item.breed} • {item.ageYears}y</Text>
                <View style={styles.metaRow}>
                  <View style={styles.metaItem}>
                    <Ionicons name="star" size={12} color="#F59E0B" />
                    <Text style={[styles.metaText, { color: colors.textSecondary }]}>{item.rating?.toFixed(1) ?? '0.0'} ({item.reviewCount ?? 0})</Text>
                  </View>
                  <View style={styles.metaItem}>
                    <Ionicons name="cash-outline" size={12} color={colors.primary} />
                    <Text style={[styles.metaText, { color: colors.textSecondary }]}>₹{item.price}/hr</Text>
                  </View>
                  {item.location?.address && (
                    <View style={styles.metaItem}>
                      <Ionicons name="location-outline" size={12} color={colors.textTertiary} />
                      <Text style={[styles.metaText, { color: colors.textSecondary }]} numberOfLines={1}>{item.location.address.split(',')[0]}</Text>
                    </View>
                  )}
                </View>
              </View>

              {/* Actions */}
              <View style={styles.actions}>
                <TouchableOpacity
                  style={[styles.actionBtn, { backgroundColor: colors.background }]}
                  onPress={() => router.push('/(tabs)/bookings')}
                >
                  <Ionicons name="calendar-outline" size={20} color={colors.primary} />
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.actionBtn, { backgroundColor: colors.background, marginTop: 8 }]}
                  onPress={() => handleDeactivate(item)}
                >
                  <Ionicons name="trash-outline" size={20} color={colors.error} />
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.base,
    paddingBottom: Spacing.xl,
    gap: Spacing.md,
  },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: Typography.fontSize.lg, fontWeight: '900', color: '#fff' },
  headerSub: { fontSize: Typography.fontSize.xs, color: 'rgba(255,255,255,0.8)', marginTop: 2 },
  addBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.25)', alignItems: 'center', justifyContent: 'center' },

  list: { padding: Spacing.base },
  card: {
    flexDirection: 'row',
    borderRadius: BorderRadius.xl,
    marginBottom: Spacing.md,
    overflow: 'hidden',
    ...Shadows.sm,
  },
  petImg: { width: 90, height: 110 },
  placeholderImg: { alignItems: 'center', justifyContent: 'center' },
  info: { flex: 1, padding: Spacing.md },
  nameRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 },
  petName: { fontSize: Typography.fontSize.base, fontWeight: '800' },
  statusBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 3, borderRadius: BorderRadius.full },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  statusText: { fontSize: 10, fontWeight: '700' },
  petBreed: { fontSize: Typography.fontSize.xs, marginBottom: 8 },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { fontSize: 11, fontWeight: '600' },

  actions: { padding: Spacing.sm, justifyContent: 'center' },
  actionBtn: {
    width: 38, height: 38, borderRadius: 19,
    alignItems: 'center', justifyContent: 'center',
  },

  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.xl },
  emptyTitle: { fontSize: Typography.fontSize.xl, fontWeight: '800', marginTop: Spacing.lg },
  emptySub: { fontSize: Typography.fontSize.sm, textAlign: 'center', marginTop: Spacing.sm, marginBottom: Spacing.xl },
  listBtn: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
    borderRadius: BorderRadius.xl,
    paddingHorizontal: Spacing.xl, paddingVertical: 14,
  },
  listBtnText: { color: '#fff', fontSize: Typography.fontSize.base, fontWeight: '700' },
});
