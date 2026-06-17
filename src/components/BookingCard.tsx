import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import Animated, { FadeInRight } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, BorderRadius, Spacing, Typography, Shadows } from '../constants/theme';
import { Booking } from '../types';
import { BOOKING_STATUS_LABELS, BOOKING_STATUS_COLORS } from '../constants';

interface BookingCardProps {
  booking: Booking;
  isOwnerView?: boolean;
  onPress?: () => void;
}

export const BookingCard: React.FC<BookingCardProps> = ({ booking, isOwnerView, onPress }) => {
  const colors = useTheme();
  const statusColor = BOOKING_STATUS_COLORS[booking.status] ?? colors.textTertiary;
  const statusLabel = BOOKING_STATUS_LABELS[booking.status] ?? booking.status;

  const statusIcons: Record<string, string> = {
    pending: 'time-outline',
    accepted: 'checkmark-circle-outline',
    completed: 'trophy-outline',
    cancelled: 'close-circle-outline',
    rejected: 'ban-outline',
  };

  return (
    <Animated.View entering={FadeInRight.delay(100).duration(600)}>
      <TouchableOpacity
        style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border + '80' }]}
        onPress={onPress}
        activeOpacity={0.88}
      >
        {/* Top Row */}
        <View style={styles.topRow}>
          <Image
            source={booking.petImage ? { uri: booking.petImage } : { uri: 'https://via.placeholder.com/60' }}
            style={[styles.petImage, { backgroundColor: colors.surfaceSecondary }]}
          />
          <View style={styles.info}>
            <Text style={[styles.petName, { color: colors.textPrimary }]}>{booking.petName}</Text>
            <Text style={[styles.ownerName, { color: colors.textSecondary }]}>
              {isOwnerView ? `By ${booking.userName}` : `Owner: ${booking.ownerName}`}
            </Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: statusColor + '15', borderColor: statusColor + '30' }]}>
            <Ionicons name={statusIcons[booking.status] as any ?? 'help-outline'} size={12} color={statusColor} />
            <Text style={[styles.statusText, { color: statusColor }]}>{statusLabel}</Text>
          </View>
        </View>

        {/* Divider */}
        <View style={[styles.divider, { backgroundColor: colors.border }]} />

        {/* Details Row */}
        <View style={styles.detailsRow}>
          <View style={styles.detailItem}>
            <View style={[styles.detailIcon, { backgroundColor: '#6366F1' + '15' }]}>
              <Ionicons name="calendar-outline" size={14} color="#6366F1" />
            </View>
            <View>
              <Text style={[styles.detailLabel, { color: colors.textTertiary }]}>Date</Text>
              <Text style={[styles.detailValue, { color: colors.textPrimary }]}>{booking.date}</Text>
            </View>
          </View>

          <View style={styles.detailItem}>
            <View style={[styles.detailIcon, { backgroundColor: '#EC4899' + '15' }]}>
              <Ionicons name="time-outline" size={14} color="#EC4899" />
            </View>
            <View>
              <Text style={[styles.detailLabel, { color: colors.textTertiary }]}>Time</Text>
              <Text style={[styles.detailValue, { color: colors.textPrimary }]}>{booking.time}</Text>
            </View>
          </View>

          <View style={styles.detailItem}>
            <View style={[styles.detailIcon, { backgroundColor: '#14B8A6' + '15' }]}>
              <Ionicons name="wallet-outline" size={14} color="#14B8A6" />
            </View>
            <View>
              <Text style={[styles.detailLabel, { color: colors.textTertiary }]}>Amount</Text>
              <Text style={[styles.detailValue, { color: colors.primary, fontWeight: '800' }]}>₹{booking.amount}</Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: BorderRadius.xl,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    ...Shadows.md,
    borderWidth: 1,
  },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  petImage: { width: 50, height: 50, borderRadius: BorderRadius.md },
  info: { flex: 1 },
  petName: { fontSize: Typography.fontSize.base, fontWeight: '800', letterSpacing: -0.2 },
  ownerName: { fontSize: Typography.fontSize.xs, fontWeight: '500', marginTop: 2 },
  statusBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 10, paddingVertical: 5,
    borderRadius: BorderRadius.full, borderWidth: 1,
  },
  statusText: { fontSize: 11, fontWeight: '800', letterSpacing: 0.3 },
  divider: { height: 1, marginVertical: Spacing.md },
  detailsRow: { flexDirection: 'row', justifyContent: 'space-between' },
  detailItem: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  detailIcon: { width: 30, height: 30, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  detailLabel: { fontSize: 10, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5 },
  detailValue: { fontSize: Typography.fontSize.sm, fontWeight: '700', marginTop: 1 },
});
