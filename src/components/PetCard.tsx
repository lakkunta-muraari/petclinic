import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTheme, Colors, BorderRadius, Spacing, Typography, Shadows } from '../constants/theme';
import { Pet } from '../types';
import { useAuthStore } from '../store';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - Spacing.base * 2 - Spacing.md) / 2;

const PLACEHOLDER = { uri: 'https://via.placeholder.com/300x200/E2E8F0/94A3B8?text=🐾' };

interface PetCardProps {
  pet: Pet;
  onPress: () => void;
  onFavorite?: () => void;
  isFavorite?: boolean;
  distance?: number;
  variant?: 'grid' | 'list' | 'featured';
}

export const PetCard: React.FC<PetCardProps> = ({
  pet, onPress, onFavorite, isFavorite, distance, variant = 'grid',
}) => {
  const { user } = useAuthStore();
  const colors = useTheme();
  const isOwner = user?.uid === pet.ownerId;
  const isValidUrl = pet.images && pet.images[0] && pet.images[0].trim().startsWith('http');
  const imgSource = isValidUrl ? { uri: pet.images[0].trim() } : PLACEHOLDER;

  // ─── LIST VARIANT ─────────────────────────────────────
  if (variant === 'list') {
    return (
      <TouchableOpacity
        style={[styles.listCard, { backgroundColor: colors.surface }]}
        onPress={onPress}
        activeOpacity={0.88}
      >
        <Image source={imgSource} style={[styles.listImage, { backgroundColor: colors.surfaceSecondary }]} />
        <View style={styles.listInfo}>
          <View style={styles.listTop}>
            <Text style={[styles.listName, { color: colors.textPrimary }]} numberOfLines={1}>{pet.name}</Text>
            {pet.vaccinated && (
              <View style={[styles.verifiedDot, { backgroundColor: colors.success }]}>
                <Ionicons name="shield-checkmark" size={10} color="#fff" />
              </View>
            )}
          </View>
          <Text style={[styles.listBreed, { color: colors.textSecondary }]} numberOfLines={1}>{pet.breed} • {pet.gender === 'male' ? '♂' : '♀'}</Text>
          <View style={styles.listMeta}>
            <View style={styles.ratingChip}>
              <Ionicons name="star" size={11} color="#fff" />
              <Text style={styles.ratingChipText}>{pet.rating.toFixed(1)}</Text>
            </View>
            {distance !== undefined && (
              <View style={[styles.distanceChip, { backgroundColor: colors.primary + '15' }]}>
                <Ionicons name="navigate" size={10} color={colors.primary} />
                <Text style={[styles.distanceText, { color: colors.primary }]}>{distance.toFixed(1)} km</Text>
              </View>
            )}
          </View>
          <Text style={[styles.listPrice, { color: colors.primary }]}>₹{pet.price}<Text style={[styles.perHr, { color: colors.textTertiary }]}>/hr</Text></Text>
        </View>
        {onFavorite && (
          <TouchableOpacity style={styles.listFav} onPress={onFavorite}>
            <Ionicons name={isFavorite ? 'heart' : 'heart-outline'} size={20} color={isFavorite ? colors.error : colors.textTertiary} />
          </TouchableOpacity>
        )}
      </TouchableOpacity>
    );
  }

  // ─── FEATURED VARIANT ─────────────────────────────────
  if (variant === 'featured') {
    return (
      <TouchableOpacity style={styles.featuredCard} onPress={onPress} activeOpacity={0.88}>
        <Image source={imgSource} style={[styles.featuredImage, { backgroundColor: colors.surfaceSecondary }]} />
        <LinearGradient colors={['transparent', 'rgba(0,0,0,0.85)']} style={styles.featuredGradient}>
          <View style={styles.featuredBadges}>
            {pet.vaccinated && (
              <View style={[styles.featuredVaccBadge, { backgroundColor: colors.success }]}>
                <Ionicons name="shield-checkmark" size={10} color="#fff" />
                <Text style={styles.featuredVaccText}>Verified</Text>
              </View>
            )}
          </View>
          <Text style={styles.featuredName}>{pet.name}</Text>
          <Text style={styles.featuredBreed}>{pet.breed}</Text>
          <View style={styles.featuredBottom}>
            <View style={styles.ratingChip}>
              <Ionicons name="star" size={11} color="#fff" />
              <Text style={styles.ratingChipText}>{pet.rating.toFixed(1)}</Text>
            </View>
            <Text style={styles.featuredPrice}>₹{pet.price}/hr</Text>
          </View>
        </LinearGradient>
        {onFavorite && (
          <TouchableOpacity style={styles.featuredFav} onPress={onFavorite}>
            <Ionicons name={isFavorite ? 'heart' : 'heart-outline'} size={18} color={isFavorite ? Colors.error : '#fff'} />
          </TouchableOpacity>
        )}
      </TouchableOpacity>
    );
  }

  // ─── GRID VARIANT (DEFAULT) ───────────────────────────
  return (
    <Animated.View entering={FadeInUp.delay(100).duration(600)}>
      <TouchableOpacity
        style={[styles.gridCard, { width: CARD_WIDTH, backgroundColor: colors.surface }]}
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          onPress();
        }}
        activeOpacity={0.88}
      >
        <View style={styles.imageWrapper}>
          <Image source={imgSource} style={[styles.gridImage, { backgroundColor: colors.surfaceSecondary }]} />
          {onFavorite && (
            <TouchableOpacity
              style={styles.gridFav}
              onPress={() => {
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                onFavorite();
              }}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons name={isFavorite ? 'heart' : 'heart-outline'} size={16} color={isFavorite ? Colors.error : '#fff'} />
            </TouchableOpacity>
          )}
          {pet.vaccinated && (
            <View style={[styles.gridVaccBadge, { backgroundColor: colors.success }]}>
              <Ionicons name="shield-checkmark" size={10} color="#fff" />
            </View>
          )}
          {isOwner && (
            <View style={[styles.ownerBadge, pet.vaccinated && { left: 36 }, { backgroundColor: colors.primary }]}>
              <Text style={styles.ownerBadgeText}>Your Pet</Text>
            </View>
          )}
          <View style={[styles.priceTag, { backgroundColor: colors.primary }]}>
            <Text style={styles.priceTagText}>₹{pet.price}/hr</Text>
          </View>
        </View>
        <View style={styles.gridInfo}>
          <Text style={[styles.gridName, { color: colors.textPrimary }]} numberOfLines={1}>{pet.name}</Text>
          <Text style={[styles.gridBreed, { color: colors.textSecondary }]} numberOfLines={1}>{pet.breed}</Text>
          <View style={styles.gridMeta}>
            <View style={styles.ratingSmall}>
              <Ionicons name="star" size={10} color={Colors.star} />
              <Text style={[styles.ratingSmallText, { color: colors.textSecondary }]}>{pet.rating.toFixed(1)}</Text>
            </View>
            {distance !== undefined && (
              <View style={styles.ratingSmall}>
                <Ionicons name="navigate" size={10} color={colors.textTertiary} />
                <Text style={[styles.ratingSmallText, { color: colors.textTertiary }]}>{distance.toFixed(1)} km</Text>
              </View>
            )}
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  // ─── GRID ──────────────────────────────────────────
  gridCard: {
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    marginBottom: Spacing.md,
    ...Shadows.md,
  },
  imageWrapper: { position: 'relative' },
  gridImage: { width: '100%', height: 140 },
  gridFav: {
    position: 'absolute', top: 10, right: 10,
    backgroundColor: 'rgba(0,0,0,0.4)', borderRadius: 16,
    width: 32, height: 32, alignItems: 'center', justifyContent: 'center',
  },
  gridVaccBadge: {
    position: 'absolute', top: 10, left: 10,
    borderRadius: 10,
    width: 20, height: 20, alignItems: 'center', justifyContent: 'center',
  },
  priceTag: {
    position: 'absolute', bottom: 10, left: 10,
    borderRadius: 8,
    paddingHorizontal: 8, paddingVertical: 3,
  },
  priceTagText: { color: '#fff', fontSize: 11, fontWeight: '800' },
  gridInfo: { padding: Spacing.sm },
  gridName: { fontSize: Typography.fontSize.sm, fontWeight: '800', marginBottom: 2 },
  gridBreed: { fontSize: Typography.fontSize.xs, marginBottom: 6 },
  gridMeta: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  ratingSmall: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  ratingSmallText: { fontSize: 11, fontWeight: '700' },

  // ─── LIST ──────────────────────────────────────────
  listCard: {
    flexDirection: 'row',
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    marginBottom: Spacing.md,
    ...Shadows.md,
    padding: Spacing.sm,
    gap: Spacing.md,
    alignItems: 'center',
  },
  listImage: { width: 90, height: 90, borderRadius: BorderRadius.lg },
  listInfo: { flex: 1 },
  listTop: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  listName: { fontSize: Typography.fontSize.base, fontWeight: '800' },
  verifiedDot: { width: 16, height: 16, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  listBreed: { fontSize: Typography.fontSize.xs, marginTop: 2, marginBottom: 6 },
  listMeta: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  ratingChip: {
    flexDirection: 'row', alignItems: 'center', gap: 3,
    backgroundColor: Colors.star, borderRadius: 6,
    paddingHorizontal: 6, paddingVertical: 2,
  },
  ratingChipText: { color: '#fff', fontSize: 11, fontWeight: '800' },
  distanceChip: {
    flexDirection: 'row', alignItems: 'center', gap: 3,
    borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2,
  },
  distanceText: { fontSize: 11, fontWeight: '700' },
  listPrice: { fontSize: Typography.fontSize.md, fontWeight: '800' },
  perHr: { fontSize: Typography.fontSize.xs, fontWeight: '400' },
  listFav: { padding: Spacing.sm },

  // ─── FEATURED ──────────────────────────────────────
  featuredCard: {
    width: 220, height: 200,
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    marginRight: Spacing.md,
    ...Shadows.lg,
  },
  featuredImage: { width: 220, height: 200 },
  featuredGradient: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: Spacing.md, paddingTop: 40 },
  featuredBadges: { flexDirection: 'row', marginBottom: 6 },
  featuredVaccBadge: { flexDirection: 'row', alignItems: 'center', gap: 3, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
  featuredVaccText: { color: '#fff', fontSize: 10, fontWeight: '700' },
  featuredFav: {
    position: 'absolute', top: 10, right: 10,
    backgroundColor: 'rgba(0,0,0,0.4)', borderRadius: 16,
    width: 32, height: 32, alignItems: 'center', justifyContent: 'center',
  },
  featuredName: { color: '#fff', fontSize: Typography.fontSize.md, fontWeight: '800', letterSpacing: -0.3 },
  featuredBreed: { color: 'rgba(255,255,255,0.75)', fontSize: Typography.fontSize.xs, marginBottom: 6 },
  featuredBottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  featuredPrice: { color: '#fff', fontSize: Typography.fontSize.sm, fontWeight: '800' },
  ownerBadge: {
    position: 'absolute', top: 10, left: 10,
    borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2,
    borderWidth: 1.5, borderColor: '#fff',
  },
  ownerBadgeText: { color: '#fff', fontSize: 9, fontWeight: '900', textTransform: 'uppercase' },
});
