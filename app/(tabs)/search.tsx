import React, { useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity, Dimensions,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, Typography, Spacing, BorderRadius, Shadows } from '../../src/constants/theme';
import { usePets, useFavorites } from '../../src/hooks/useData';
import { PetCard } from '../../src/components/PetCard';
import { PetCardSkeleton } from '../../src/components/ui/Skeleton';
import { PET_CATEGORIES } from '../../src/constants';

const { width } = Dimensions.get('window');

const SORT_OPTIONS = [
  { id: 'rating', label: 'Top Rated', icon: 'star' },
  { id: 'price_low', label: 'Price: Low', icon: 'arrow-down' },
  { id: 'price_high', label: 'Price: High', icon: 'arrow-up' },
  { id: 'newest', label: 'Newest', icon: 'time' },
];

export default function SearchScreen() {
  const router = useRouter();
  const colors = useTheme();
  const params = useLocalSearchParams<{ category?: string }>();
  const { data: pets = [], isLoading } = usePets();
  const { favoriteIds, toggleFavorite } = useFavorites();

  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(params.category ?? 'all');
  const [selectedSort, setSelectedSort] = useState('rating');
  const [showFilters, setShowFilters] = useState(false);

  let results = pets;
  if (query.trim()) {
    const q = query.toLowerCase();
    results = results.filter(p => p.name.toLowerCase().includes(q) || p.breed.toLowerCase().includes(q));
  }
  if (selectedCategory !== 'all') {
    results = results.filter(p => p.category === selectedCategory);
  }
  if (selectedSort === 'rating') results.sort((a, b) => b.rating - a.rating);
  else if (selectedSort === 'price_low') results.sort((a, b) => a.price - b.price);
  else if (selectedSort === 'price_high') results.sort((a, b) => b.price - a.price);

  const dyn = React.useMemo(() => StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    title: { fontSize: Typography.fontSize['2xl'], fontWeight: '900', color: colors.textPrimary, letterSpacing: -0.5 },
    subtitle: { fontSize: Typography.fontSize.sm, color: colors.textTertiary, fontWeight: '600', marginTop: 2 },
    searchBar: {
      flex: 1, flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
      backgroundColor: colors.surfaceSecondary, borderRadius: BorderRadius.xl,
      paddingHorizontal: Spacing.md, height: 50,
      borderWidth: 2, borderColor: 'transparent',
    },
    searchInput: { flex: 1, fontSize: Typography.fontSize.sm, color: colors.textPrimary, fontWeight: '500' },
    filterToggle: {
      width: 50, height: 50, borderRadius: BorderRadius.lg,
      backgroundColor: colors.primary + '15', alignItems: 'center', justifyContent: 'center',
      borderWidth: 2, borderColor: colors.primary + '30',
    },
    catChip: {
      width: 64, height: 64,
      backgroundColor: colors.surface, borderRadius: BorderRadius.xl,
      borderWidth: 1.5, borderColor: colors.border,
      alignItems: 'center', justifyContent: 'center', gap: 2,
    },
    catChipText: { fontSize: Typography.fontSize.xs, fontWeight: '700', color: colors.textSecondary },
    sortLabel: { fontSize: Typography.fontSize.xs, fontWeight: '700', color: colors.textTertiary, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 },
    sortChip: {
      flexDirection: 'row', alignItems: 'center', gap: 4,
      paddingHorizontal: Spacing.md, paddingVertical: 6,
      borderRadius: BorderRadius.full, backgroundColor: colors.surface,
      borderWidth: 1.5, borderColor: colors.border,
    },
    sortChipText: { fontSize: Typography.fontSize.xs, fontWeight: '700', color: colors.textSecondary },
    emptyTitle: { fontSize: Typography.fontSize.lg, fontWeight: '800', color: colors.textPrimary, marginTop: Spacing.md },
    emptySub: { fontSize: Typography.fontSize.sm, color: colors.textTertiary, marginTop: 4 },
  }), [colors]);

  return (
    <SafeAreaView style={dyn.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={dyn.title}>Explore Pets 🔍</Text>
        <Text style={dyn.subtitle}>{results.length} pets available</Text>
      </View>

      {/* Search Bar */}
      <View style={styles.searchRow}>
        <View style={dyn.searchBar}>
          <Ionicons name="search" size={18} color={colors.textTertiary} />
          <TextInput
            style={dyn.searchInput}
            placeholder="Search by name or breed..."
            placeholderTextColor={colors.textTertiary}
            value={query}
            onChangeText={setQuery}
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery('')}>
              <Ionicons name="close-circle" size={18} color={colors.textTertiary} />
            </TouchableOpacity>
          )}
        </View>
        <TouchableOpacity
          style={[dyn.filterToggle, showFilters && { backgroundColor: colors.primary, borderColor: colors.primary }]}
          onPress={() => setShowFilters(!showFilters)}
        >
          <Ionicons name="options" size={20} color={showFilters ? '#fff' : colors.primary} />
        </TouchableOpacity>
      </View>

      {/* Categories */}
      <FlatList
        data={[{ id: 'all', label: 'All', emoji: '🌟', color: colors.surfaceSecondary }, ...PET_CATEGORIES]}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.catList}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[dyn.catChip, selectedCategory === item.id && { backgroundColor: colors.primary, borderColor: colors.primary }]}
            onPress={() => setSelectedCategory(item.id)}
          >
            <Text style={styles.catChipEmoji}>{item.emoji}</Text>
            <Text style={[dyn.catChipText, selectedCategory === item.id && { color: '#fff' }]}>{item.label}</Text>
          </TouchableOpacity>
        )}
      />

      {/* Sort Row */}
      {showFilters && (
        <View style={styles.sortSection}>
          <Text style={dyn.sortLabel}>Sort by</Text>
          <FlatList
            data={SORT_OPTIONS}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.sortList}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[dyn.sortChip, selectedSort === item.id && { backgroundColor: colors.primary, borderColor: colors.primary }]}
                onPress={() => setSelectedSort(item.id)}
              >
                <Ionicons name={item.icon as any} size={14} color={selectedSort === item.id ? '#fff' : colors.textSecondary} />
                <Text style={[dyn.sortChipText, selectedSort === item.id && { color: '#fff' }]}>{item.label}</Text>
              </TouchableOpacity>
            )}
          />
        </View>
      )}

      {/* Results */}
      {isLoading ? (
        <View style={styles.gridPad}>
          {[1, 2, 3, 4].map(i => (
            <View key={i} style={{ width: (width - Spacing.base * 2 - Spacing.md) / 2 }}>
              <PetCardSkeleton />
            </View>
          ))}
        </View>
      ) : results.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={{ fontSize: 56 }}>🔍</Text>
          <Text style={dyn.emptyTitle}>No pets found</Text>
          <Text style={dyn.emptySub}>Try adjusting your search or filters</Text>
        </View>
      ) : (
        <FlatList
          data={results}
          keyExtractor={(item) => item.petId}
          numColumns={2}
          columnWrapperStyle={styles.gridRow}
          contentContainerStyle={styles.gridContent}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <PetCard
              pet={item}
              variant="grid"
              isFavorite={favoriteIds.includes(item.petId)}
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
  header: { paddingHorizontal: Spacing.base, paddingTop: Spacing.md },
  searchRow: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
    paddingHorizontal: Spacing.base, marginTop: Spacing.md,
  },
  catList: { paddingHorizontal: Spacing.base, paddingVertical: Spacing.md, gap: Spacing.sm },
  catChipEmoji: { fontSize: 20 },
  sortSection: { paddingHorizontal: Spacing.base, marginBottom: Spacing.sm },
  sortList: { gap: Spacing.sm },
  gridContent: { paddingHorizontal: Spacing.base },
  gridRow: { justifyContent: 'space-between' },
  gridPad: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', paddingHorizontal: Spacing.base, gap: Spacing.md },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: Spacing['3xl'] },
});
