import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme, Typography, Spacing, BorderRadius, Shadows } from '../../src/constants/theme';
import { useBookings } from '../../src/hooks/useData';
import { useAuthStore } from '../../src/store';
import { BookingCard } from '../../src/components/BookingCard';
import { useRouter } from 'expo-router';

export default function BookingsScreen() {
  const colors = useTheme();
  const router = useRouter();
  const { user } = useAuthStore();
  const { data: bookings = [], isLoading, refetch } = useBookings();
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'upcoming' | 'past'>('upcoming');

  const dyn = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    title: { fontSize: Typography.fontSize['2xl'], fontWeight: '900', color: colors.textPrimary, letterSpacing: -0.5 },
    subtitle: { fontSize: Typography.fontSize.sm, color: colors.textTertiary, fontWeight: '600', marginTop: 2 },
    tabsRow: {
      flexDirection: 'row', marginHorizontal: Spacing.base,
      backgroundColor: colors.surfaceSecondary, borderRadius: BorderRadius.xl,
      padding: 4, marginBottom: Spacing.md,
    },
    tabActive: { backgroundColor: colors.surface, ...Shadows.sm },
    tabText: { fontSize: Typography.fontSize.sm, fontWeight: '600', color: colors.textSecondary },
    emptyTitle: { fontSize: Typography.fontSize.lg, fontWeight: '800', color: colors.textPrimary, marginTop: Spacing.md },
    emptySub: { fontSize: Typography.fontSize.sm, color: colors.textTertiary, marginTop: 4, textAlign: 'center', paddingHorizontal: Spacing.lg },
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const filteredBookings = bookings.filter(b => {
    if (activeTab === 'upcoming') return ['pending', 'accepted'].includes(b.status);
    return ['completed', 'cancelled', 'rejected'].includes(b.status);
  });

  return (
    <SafeAreaView style={dyn.container}>
      <View style={styles.header}>
        <Text style={dyn.title}>Your Sessions 📅</Text>
        <Text style={dyn.subtitle}>Manage your upcoming interaction sessions</Text>
      </View>
      <View style={dyn.tabsRow}>
        <TouchableOpacity style={[styles.tab, activeTab === 'upcoming' && dyn.tabActive]} onPress={() => setActiveTab('upcoming')}>
          <Text style={[dyn.tabText, activeTab === 'upcoming' && { color: colors.primary, fontWeight: '800' }]}>Upcoming</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.tab, activeTab === 'past' && dyn.tabActive]} onPress={() => setActiveTab('past')}>
          <Text style={[dyn.tabText, activeTab === 'past' && { color: colors.primary, fontWeight: '800' }]}>Past History</Text>
        </TouchableOpacity>
      </View>
      <FlatList
        data={filteredBookings}
        keyExtractor={(item) => item.bookingId}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        renderItem={({ item }) => (
          <BookingCard
            booking={item}
            isOwnerView={user?.role === 'owner'}
            onPress={() => router.push({ pathname: '/booking-details', params: { bookingId: item.bookingId } })}
          />
        )}
        ListEmptyComponent={
          !isLoading ? (
            <View style={styles.emptyState}>
              <Text style={{ fontSize: 56 }}>🎫</Text>
              <Text style={dyn.emptyTitle}>No {activeTab} sessions</Text>
              <Text style={dyn.emptySub}>When you book a pet interaction, it will appear here.</Text>
            </View>
          ) : null
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: Spacing.base, paddingTop: Spacing.md, paddingBottom: Spacing.md },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: BorderRadius.lg },
  listContent: { paddingHorizontal: Spacing.base, paddingBottom: Spacing['3xl'] },
  emptyState: { alignItems: 'center', paddingTop: Spacing['3xl'] },
});
