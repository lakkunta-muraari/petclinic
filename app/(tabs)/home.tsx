import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, FlatList,
  Dimensions, TextInput, ActivityIndicator, RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, Typography, Spacing, BorderRadius, Shadows } from '../../src/constants/theme';
import { usePets, useFavorites } from '../../src/hooks/useData';
import { useAuthStore } from '../../src/store';
import { PetCard } from '../../src/components/PetCard';
import { SectionHeader } from '../../src/components/ui/Common';
import Animated, { FadeInDown, FadeInRight } from 'react-native-reanimated';
import { PetCardSkeleton } from '../../src/components/ui/Skeleton';
import { PET_CATEGORIES } from '../../src/constants';

const { width } = Dimensions.get('window');

export default function HomeScreen() {
  const router = useRouter();
  const colors = useTheme();
  const { user } = useAuthStore();
  const { data: pets = [], isLoading, refetch } = usePets();
  const { favoriteIds, toggleFavorite } = useFavorites();
  const [refreshing, setRefreshing] = useState(false);

  const featuredPets = pets.filter(p => p.rating >= 4 && p.ownerId !== user?.uid);
  const recentPets = pets.filter(p => p.ownerId !== user?.uid).slice(0, 6);
  const firstName = user?.name?.split(' ')[0] || 'there';

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  const dynamicStyles = React.useMemo(() => StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    searchBar: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.surface,
      borderRadius: BorderRadius.xl,
      paddingHorizontal: Spacing.sm,
      height: 52,
      marginBottom: Spacing.xl,
      ...Shadows.md,
    },
    searchIcon: {
      width: 36, height: 36, borderRadius: 10,
      backgroundColor: colors.primary + '15',
      alignItems: 'center', justifyContent: 'center',
      marginRight: Spacing.sm,
    },
    searchPlaceholder: { flex: 1, fontSize: Typography.fontSize.sm, color: colors.textTertiary, fontWeight: '500' },
    filterBtn: {
      width: 36, height: 36, borderRadius: 10,
      backgroundColor: colors.primary + '15',
      alignItems: 'center', justifyContent: 'center',
    },
    simpleCatCard: {
      width: 64,
      height: 64,
      backgroundColor: colors.surface,
      borderRadius: BorderRadius.xl,
      marginRight: Spacing.sm,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 2,
      ...Shadows.sm
    },
    simpleCatEmoji: { fontSize: 20 },
    simpleCatLabel: { fontSize: 11, fontWeight: '700', color: colors.textSecondary },
    emptyState: { alignItems: 'center', paddingVertical: Spacing['3xl'] },
    emptyTitle: { fontSize: Typography.fontSize.lg, fontWeight: '800', color: colors.textPrimary, marginTop: Spacing.md },
    emptySub: { fontSize: Typography.fontSize.sm, color: colors.textTertiary, marginTop: 4 },
  }), [colors]);

  return (
    <SafeAreaView style={dynamicStyles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
      >
        {/* ─── HERO HEADER ──────────────────────────────── */}
        <LinearGradient
          colors={['#6366F1', '#8B5CF6', '#A855F7']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.hero}
        >
          {/* Decorative */}
          <View style={[styles.heroCircle, { width: 200, height: 200, top: -60, right: -30 }]} />
          <View style={[styles.heroCircle, { width: 140, height: 140, bottom: -20, left: -40 }]} />

          <View style={styles.heroTop}>
            <View>
              <Text style={styles.greeting}>{getGreeting()} ☀️</Text>
              <Text style={styles.heroName}>{firstName}!</Text>
            </View>
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <TouchableOpacity style={styles.navBtn} onPress={() => router.push('/(tabs)/search')}>
                <Ionicons name="compass" size={22} color="#fff" />
              </TouchableOpacity>
              <TouchableOpacity style={styles.navBtn} onPress={() => router.push('/(tabs)/bookings')}>
                <Ionicons name="calendar" size={22} color="#fff" />
              </TouchableOpacity>
              <TouchableOpacity style={styles.navBtn} onPress={() => router.push('/notifications')}>
                <Ionicons name="notifications" size={22} color="#fff" />
                <View style={styles.notifDot} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Search Bar */}
          <TouchableOpacity
            style={dynamicStyles.searchBar}
            activeOpacity={0.9}
            onPress={() => router.push('/(tabs)/search')}
          >
            <View style={dynamicStyles.searchIcon}>
              <Ionicons name="search" size={18} color={colors.primary} />
            </View>
            <Text style={dynamicStyles.searchPlaceholder}>Search pets near you...</Text>
            <View style={dynamicStyles.filterBtn}>
              <Ionicons name="options-outline" size={18} color={colors.primary} />
            </View>
          </TouchableOpacity>

          {/* Quick Stats */}
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statNum}>{pets.length}</Text>
              <Text style={styles.statLabel}>Pets</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statNum}>{favoriteIds.length}</Text>
              <Text style={styles.statLabel}>Favorites</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statNum}>{featuredPets.length}</Text>
              <Text style={styles.statLabel}>Top Rated</Text>
            </View>
          </View>
        </LinearGradient>

        <View style={styles.content}>
          {/* ─── CATEGORIES ──────────────────────────────── */}
          <SectionHeader title="Categories" emoji="🐕" />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catScroll}>
            {PET_CATEGORIES.map((cat, index) => (
              <Animated.View key={cat.id} entering={FadeInRight.delay(index * 100).duration(500)}>
                <TouchableOpacity
                  style={dynamicStyles.simpleCatCard}
                  activeOpacity={0.85}
                  onPress={() => router.push({ pathname: '/(tabs)/search', params: { category: cat.id } })}
                >
                  <Text style={dynamicStyles.simpleCatEmoji}>{cat.emoji}</Text>
                  <Text style={dynamicStyles.simpleCatLabel}>{cat.label}</Text>
                </TouchableOpacity>
              </Animated.View>
            ))}
          </ScrollView>

          {/* ─── FEATURED PETS ───────────────────────────── */}
          {featuredPets.length > 0 && (
            <>
              <SectionHeader
                title="Featured Pets"
                subtitle="Top rated companions"
                emoji="⭐"
                action="See all"
                onAction={() => router.push('/(tabs)/search')}
              />
              <FlatList
                data={featuredPets.slice(0, 5)}
                horizontal
                showsHorizontalScrollIndicator={false}
                keyExtractor={(item) => item.petId}
                contentContainerStyle={styles.featuredList}
                renderItem={({ item }) => (
                  <PetCard
                    pet={item}
                    variant="featured"
                    isFavorite={favoriteIds.includes(item.petId)}
                    onFavorite={() => toggleFavorite(item.petId)}
                    onPress={() => router.push({ pathname: '/pet-details', params: { petId: item.petId } })}
                  />
                )}
              />
            </>
          )}

          {/* ─── NEARBY PETS ─────────────────────────────── */}
          <SectionHeader
            title="Explore Pets"
            subtitle="Discover pets around you"
            emoji="🗺️"
            action="View all"
            onAction={() => router.push('/(tabs)/search')}
          />

          {isLoading ? (
            <View style={styles.skeletonGrid}>
              {[1, 2, 3, 4].map((i) => (
                <View key={i} style={{ width: (width - Spacing.base * 2 - Spacing.md) / 2 }}>
                  <PetCardSkeleton />
                </View>
              ))}
            </View>
          ) : recentPets.length === 0 ? (
            <View style={dynamicStyles.emptyState}>
              <Text style={{ fontSize: 56 }}>🐾</Text>
              <Text style={dynamicStyles.emptyTitle}>No pets available</Text>
              <Text style={dynamicStyles.emptySub}>Check back later or try a different location.</Text>
            </View>
          ) : (
            <View style={styles.petGrid}>
              {recentPets.map((pet, index) => (
                <Animated.View 
                  key={pet.petId} 
                  entering={FadeInDown.delay(index * 150).duration(600)}
                  style={{ width: (width - Spacing.base * 2 - Spacing.md) / 2 }}
                >
                  <PetCard
                    pet={pet}
                    variant="grid"
                    isFavorite={favoriteIds.includes(pet.petId)}
                    onFavorite={() => toggleFavorite(pet.petId)}
                    onPress={() => router.push({ pathname: '/pet-details', params: { petId: pet.petId } })}
                  />
                </Animated.View>
              ))}
            </View>
          )}

          {/* ─── CTA BANNER ──────────────────────────────── */}
          {user?.role === 'owner' && (
            <TouchableOpacity activeOpacity={0.9} onPress={() => router.push('/create-pet')}>
              <LinearGradient
                colors={['#EC4899', '#F472B6']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.ctaBanner}
              >
                <View style={styles.ctaContent}>
                  <Text style={styles.ctaTitle}>Have a pet? 🐱</Text>
                  <Text style={styles.ctaSub}>List your pet and earn from interaction sessions</Text>
                </View>
                <View style={styles.ctaArrow}>
                  <Ionicons name="arrow-forward" size={22} color="#fff" />
                </View>
              </LinearGradient>
            </TouchableOpacity>
          )}

          <View style={{ height: 40 }} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  hero: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing['2xl'],
    borderBottomLeftRadius: BorderRadius['2xl'],
    borderBottomRightRadius: BorderRadius['2xl'],
    overflow: 'hidden',
    position: 'relative',
  },
  heroCircle: {
    position: 'absolute',
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  heroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.xl,
  },
  greeting: { fontSize: Typography.fontSize.sm, color: 'rgba(255,255,255,0.85)', fontWeight: '600' },
  heroName: { fontSize: Typography.fontSize['2xl'], fontWeight: '900', color: '#fff', letterSpacing: -0.5 },
  navBtn: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center', justifyContent: 'center',
    position: 'relative',
  },
  notifDot: {
    position: 'absolute', top: 10, right: 12,
    width: 8, height: 8, borderRadius: 4,
    backgroundColor: '#EF4444',
    borderWidth: 1.5, borderColor: '#7C3AED',
  },
  statsRow: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: BorderRadius.xl,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  statItem: { flex: 1, alignItems: 'center' },
  statNum: { fontSize: Typography.fontSize.xl, fontWeight: '900', color: '#fff' },
  statLabel: { fontSize: Typography.fontSize.xs, color: 'rgba(255,255,255,0.75)', fontWeight: '600', marginTop: 2 },
  statDivider: { width: 1, backgroundColor: 'rgba(255,255,255,0.2)' },
  content: { paddingHorizontal: Spacing.base },
  catScroll: { marginBottom: Spacing.md },
  featuredList: { paddingBottom: Spacing.sm },
  petGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  skeletonGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  ctaBanner: {
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Spacing.xl,
    ...Shadows.lg,
  },
  ctaContent: { flex: 1 },
  ctaTitle: { fontSize: Typography.fontSize.lg, fontWeight: '900', color: '#fff', marginBottom: 4 },
  ctaSub: { fontSize: Typography.fontSize.sm, color: 'rgba(255,255,255,0.85)', lineHeight: 20 },
  ctaArrow: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center', justifyContent: 'center',
  },
});
