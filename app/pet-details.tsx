import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Image, TouchableOpacity,
  Dimensions, ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, Typography, Spacing, BorderRadius, Shadows } from '../src/constants/theme';
import { usePet, useFavorites } from '../src/hooks/useData';
import { chatService } from '../src/services/chatService';
import { Button } from '../src/components/ui/Button';
import { RatingStars, Avatar } from '../src/components/ui/Common';
import { useAuthStore } from '../src/store';

const { width, height } = Dimensions.get('window');

export default function PetDetailsScreen() {
  const { petId } = useLocalSearchParams<{ petId: string }>();
  const router = useRouter();
  const colors = useTheme();
  const { user } = useAuthStore();
  const { data: pet, isLoading } = usePet(petId!);
  const { favoriteIds, toggleFavorite } = useFavorites();

  const [activeImage, setActiveImage] = useState(0);
  const isOwner = user?.uid === pet?.ownerId;

  if (isLoading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!pet) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Text style={{ fontSize: Typography.fontSize.lg, color: colors.textPrimary }}>Pet not found</Text>
        <Button title="Go Back" onPress={() => router.back()} style={{ marginTop: Spacing.md }} />
      </View>
    );
  }

  const isFav = favoriteIds.includes(pet.petId);

  return (
    <View style={{ flex: 1, backgroundColor: colors.surface, position: 'relative' }}>
      <ScrollView bounces={false} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        {/* Immersive Image Header */}
        <View style={styles.imageContainer}>
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onScroll={(e) => {
              const slide = Math.round(e.nativeEvent.contentOffset.x / width);
              if (slide !== activeImage) setActiveImage(slide);
            }}
            scrollEventThrottle={16}
          >
            {pet.images && pet.images.length > 0 && pet.images[0]?.trim().startsWith('http') ? (
              pet.images.map((img: string, idx: number) => (
                <Image key={idx} source={{ uri: img.trim() }} style={styles.headerImage} />
              ))
            ) : (
              <View style={[styles.placeholderImage, { backgroundColor: colors.surfaceSecondary }]}>
                <Ionicons name="paw" size={80} color={colors.textTertiary + '50'} />
              </View>
            )}
          </ScrollView>

          <LinearGradient
            colors={['rgba(0,0,0,0.6)', 'transparent']}
            style={styles.topGradient}
          />

          {pet.images.length > 1 && (
            <View style={styles.dotsRow}>
              {pet.images.map((_: any, i: number) => (
                <View
                  key={i}
                  style={[styles.dot, i === activeImage ? styles.dotActive : styles.dotInactive]}
                />
              ))}
            </View>
          )}
        </View>

        {/* Content Body */}
        <View style={[styles.body, { backgroundColor: colors.surface }]}>
          {/* Main Info */}
          <View style={styles.titleRow}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.petName, { color: colors.textPrimary }]}>{pet.name}</Text>
              <Text style={[styles.breed, { color: colors.textSecondary }]}>{pet.breed} • {pet.ageYears}y {pet.ageMonths}m</Text>
            </View>
            {pet.vaccinated && (
              <View style={[styles.verifiedBadge, { backgroundColor: colors.success }]}>
                <Ionicons name="shield-checkmark" size={14} color="#fff" />
                <Text style={styles.verifiedText}>Verified</Text>
              </View>
            )}
          </View>

          <View style={styles.subInfoRow}>
            <View style={styles.ratingRow}>
              <RatingStars rating={pet.rating} showCount count={pet.reviewCount} />
              <TouchableOpacity onPress={() => router.push({ pathname: '/reviews', params: { petId: pet.petId } })}>
                <Text style={[styles.seeReviews, { color: colors.primary }]}>See all</Text>
              </TouchableOpacity>
            </View>
            {pet.location?.address && (
              <View style={[styles.locationRow, { backgroundColor: colors.primary + '15' }]}>
                <Ionicons name="location" size={14} color={colors.primary} />
                <Text style={[styles.locationText, { color: colors.primary }]}>{pet.location.address.split(',')[0]}</Text>
              </View>
            )}
          </View>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          {/* Owner Info */}
          <TouchableOpacity
            style={[styles.ownerCard, { backgroundColor: colors.surfaceSecondary }]}
            onPress={() => {}}
            activeOpacity={0.9}
          >
            <Avatar uri={null} name={pet.ownerName} size={50} />
            <View style={styles.ownerInfo}>
              <Text style={[styles.ownerTitle, { color: colors.textTertiary }]}>Owner</Text>
              <Text style={[styles.ownerNameText, { color: colors.textPrimary }]}>{pet.ownerName}</Text>
            </View>
            {!user || user.uid !== pet.ownerId ? (
              <TouchableOpacity
                style={[styles.chatBtn, { backgroundColor: colors.primary + '15' }]}
                onPress={() => {
                  if (user) {
                    const chatId = chatService.getChatId(user.uid, pet.ownerId);
                    router.push({ 
                      pathname: '/chat-room', 
                      params: { 
                        chatId, 
                        recipientId: pet.ownerId, 
                        recipientName: pet.ownerName,
                        recipientPhoto: pet.ownerPhoto 
                      } 
                    });
                  }
                }}
              >
                <Ionicons name="chatbubble-ellipses" size={20} color={colors.primary} />
              </TouchableOpacity>
            ) : null}
          </TouchableOpacity>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          {/* About */}
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>About {pet.name}</Text>
          <Text style={[styles.description, { color: colors.textSecondary }]}>{pet.description}</Text>

          {/* Quick Facts Grid */}
          <Text style={[styles.sectionTitle, { color: colors.textPrimary, marginTop: Spacing.xl }]}>Quick Facts</Text>
          <View style={styles.gridContainer}>
            {[
              { icon: 'color-palette-outline', label: 'Color', value: pet.color || 'Mixed' },
              { icon: 'fitness-outline', label: 'Weight', value: `${pet.weight || '5'} kg` },
              { icon: 'resize-outline', label: 'Size', value: pet.size || 'Medium' },
              { icon: 'transgender-outline', label: 'Gender', value: pet.gender === 'male' ? 'Male' : 'Female' },
            ].map((fact) => (
              <View key={fact.label} style={[styles.gridItem, { backgroundColor: colors.surfaceSecondary, borderColor: colors.border }]}>
                <Ionicons name={fact.icon as any} size={20} color={colors.primary} />
                <View>
                  <Text style={[styles.gridLabel, { color: colors.textTertiary }]}>{fact.label}</Text>
                  <Text style={[styles.gridValue, { color: colors.textPrimary }]}>{fact.value}</Text>
                </View>
              </View>
            ))}
          </View>

          {/* Additional Tags */}
          <View style={styles.tagsContainer}>
            <View style={[styles.tag, { backgroundColor: colors.surfaceSecondary, borderColor: colors.border }]}>
              <Text style={styles.tagEmoji}>🐾</Text>
              <Text style={[styles.tagText, { color: colors.textPrimary }]}>{pet.category}</Text>
            </View>
            <View style={[styles.tag, { backgroundColor: colors.surfaceSecondary, borderColor: colors.border }]}>
              <Text style={styles.tagEmoji}>💉</Text>
              <Text style={[styles.tagText, { color: colors.textPrimary }]}>{pet.vaccinated ? 'Vaccinated' : 'Not Vaccinated'}</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Floating Header Actions */}
      <View style={styles.floatingHeader}>
        <TouchableOpacity style={styles.headerBtn} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={24} color="#fff" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.headerBtn} onPress={() => toggleFavorite(pet.petId)}>
          <Ionicons name={isFav ? 'heart' : 'heart-outline'} size={24} color={isFav ? colors.error : '#fff'} />
        </TouchableOpacity>
      </View>

      {/* Sticky Bottom Action Bar */}
      {isOwner ? (
        <View style={[styles.bottomBar, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View>
            <Text style={[styles.priceLabel, { color: colors.textTertiary }]}>Listed at</Text>
            <Text style={[styles.priceValue, { color: colors.primary }]}>₹{pet.price}<Text style={[styles.priceHr, { color: colors.textSecondary }]}> / hour</Text></Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <TouchableOpacity
              style={[styles.manageBtn, { backgroundColor: colors.primary + '15', borderColor: colors.primary + '40' }]}
              onPress={() => router.push('/(tabs)/bookings')}
            >
              <Ionicons name="calendar" size={20} color={colors.primary} />
              <Text style={[styles.manageBtnText, { color: colors.primary }]}>Bookings</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <View style={[styles.bottomBar, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View>
            <Text style={[styles.priceLabel, { color: colors.textTertiary }]}>Price</Text>
            <Text style={[styles.priceValue, { color: colors.primary }]}>₹{pet.price}<Text style={[styles.priceHr, { color: colors.textSecondary }]}> / hour</Text></Text>
          </View>
          <Button
            title="Book Session"
            onPress={() => router.push({ pathname: '/create-booking', params: { petId: pet.petId } })}
            style={{ width: width * 0.5 }}
            leftIcon={<Ionicons name="calendar" size={18} color="#fff" />}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  imageContainer: { width, height: height * 0.45, position: 'relative' },
  headerImage: { width, height: height * 0.45, resizeMode: 'cover' },
  placeholderImage: { width, height: height * 0.45, alignItems: 'center', justifyContent: 'center' },
  topGradient: { position: 'absolute', top: 0, left: 0, right: 0, height: 120 },
  dotsRow: { position: 'absolute', bottom: 30, left: 0, right: 0, flexDirection: 'row', justifyContent: 'center', gap: 6 },
  dot: { height: 8, borderRadius: 4 },
  dotActive: { width: 24, backgroundColor: '#fff' },
  dotInactive: { width: 8, backgroundColor: 'rgba(255,255,255,0.5)' },
  floatingHeader: {
    position: 'absolute', top: 50, left: 0, right: 0,
    flexDirection: 'row', justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg, zIndex: 10,
  },
  headerBtn: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.3)',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)',
  },
  body: {
    marginTop: -24,
    borderTopLeftRadius: BorderRadius['2xl'],
    borderTopRightRadius: BorderRadius['2xl'],
    padding: Spacing.xl,
  },
  titleRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
  petName: { fontSize: Typography.fontSize['3xl'], fontWeight: '900', letterSpacing: -1 },
  breed: { fontSize: Typography.fontSize.base, fontWeight: '500', marginTop: 4 },
  verifiedBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6,
  },
  verifiedText: { color: '#fff', fontSize: 12, fontWeight: '800' },
  subInfoRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: Spacing.md },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  seeReviews: { fontSize: 12, fontWeight: '700' },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
  locationText: { fontSize: 13, fontWeight: '700' },
  divider: { height: 1, marginVertical: Spacing.lg },
  ownerCard: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.md,
    padding: Spacing.md, borderRadius: BorderRadius.xl, ...Shadows.sm,
  },
  ownerInfo: { flex: 1 },
  ownerTitle: { fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1 },
  ownerNameText: { fontSize: Typography.fontSize.md, fontWeight: '800', marginTop: 2 },
  chatBtn: {
    width: 44, height: 44, borderRadius: 22,
    alignItems: 'center', justifyContent: 'center',
  },
  sectionTitle: { fontSize: Typography.fontSize.xl, fontWeight: '900', marginBottom: Spacing.md },
  description: { fontSize: Typography.fontSize.base, lineHeight: 24 },
  gridContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.md, marginTop: Spacing.sm },
  gridItem: {
    width: (width - Spacing.xl * 2 - Spacing.md) / 2,
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
    padding: Spacing.md, borderRadius: BorderRadius.lg, borderWidth: 1,
  },
  gridLabel: { fontSize: 10, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },
  gridValue: { fontSize: 13, fontWeight: '800', marginTop: 1 },
  tagsContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginTop: Spacing.xl },
  tag: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    borderRadius: BorderRadius.md, paddingHorizontal: Spacing.md, paddingVertical: 10,
    borderWidth: 1,
  },
  tagEmoji: { fontSize: 16 },
  tagText: { fontSize: Typography.fontSize.sm, fontWeight: '600' },
  bottomBar: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.xl, paddingTop: Spacing.md, paddingBottom: 34,
    borderTopWidth: 1, ...Shadows.lg,
  },
  priceLabel: { fontSize: Typography.fontSize.xs, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1 },
  priceValue: { fontSize: Typography.fontSize['2xl'], fontWeight: '900' },
  priceHr: { fontSize: Typography.fontSize.sm, fontWeight: '600' },
  manageBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    borderRadius: BorderRadius.xl, paddingHorizontal: Spacing.lg, paddingVertical: 12,
    borderWidth: 1.5,
  },
  manageBtnText: { fontSize: Typography.fontSize.sm, fontWeight: '700' },
});
