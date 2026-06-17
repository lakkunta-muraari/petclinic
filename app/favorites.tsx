import React from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, Typography, Spacing, BorderRadius } from '../src/constants/theme';
import { useFavorites, usePets } from '../src/hooks/useData';
import { PetCard } from '../src/components/PetCard';

export default function FavoritesScreen() {
  const router = useRouter();
  const colors = useTheme();
  const { favoriteIds, toggleFavorite } = useFavorites();
  const { data: allPets, isLoading } = usePets();

  const favoritePets = allPets?.filter(p => favoriteIds.includes(p.petId)) ?? [];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.textPrimary }]}>Saved Pets ❤️</Text>
        <View style={{ width: 24 }} />
      </View>

      {isLoading ? (
        <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 40 }} />
      ) : favoritePets.length === 0 ? (
        <View style={styles.empty}>
          <Text style={{ fontSize: 64 }}>❤️</Text>
          <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>No saved pets</Text>
          <Text style={[styles.emptySub, { color: colors.textTertiary }]}>Pets you favorite will appear here.</Text>
          <TouchableOpacity style={[styles.exploreBtn, { backgroundColor: colors.primary }]} onPress={() => router.push('/(tabs)/search')}>
            <Text style={styles.exploreBtnText}>Explore Pets</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={favoritePets}
          keyExtractor={(item) => item.petId}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <PetCard
              pet={item}
              variant="list"
              isFavorite={true}
              onFavorite={() => toggleFavorite(item.petId)}
              onPress={() => router.push({ pathname: '/pet-details', params: { petId: item.petId } })}
            />
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: Spacing.base, paddingBottom: Spacing.md },
  backBtn: { padding: 4 },
  title: { fontSize: Typography.fontSize.xl, fontWeight: '800' },
  list: { padding: Spacing.base },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.xl },
  emptyTitle: { fontSize: Typography.fontSize.lg, fontWeight: '700', marginTop: Spacing.lg },
  emptySub: { fontSize: Typography.fontSize.sm, textAlign: 'center', marginTop: Spacing.sm },
  exploreBtn: { marginTop: Spacing.xl, paddingHorizontal: Spacing.xl, paddingVertical: Spacing.md, borderRadius: BorderRadius.xl },
  exploreBtnText: { color: '#fff', fontSize: Typography.fontSize.base, fontWeight: '700' },
});
