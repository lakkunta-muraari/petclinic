import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, ActivityIndicator, Image,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, Typography, Spacing, BorderRadius, Shadows } from '../src/constants/theme';
import { bookingService } from '../src/services/bookingService';
import { chatService } from '../src/services/chatService';
import { useUpdateBookingStatus } from '../src/hooks/useData';
import { useAuthStore } from '../src/store';
import { BookingStatus } from '../src/types';
import { BOOKING_STATUS_LABELS, BOOKING_STATUS_COLORS } from '../src/constants';
import { Avatar } from '../src/components/ui/Common';
import { Button } from '../src/components/ui/Button';

export default function BookingDetailsScreen() {
  const { bookingId } = useLocalSearchParams<{ bookingId: string }>();
  const router = useRouter();
  const colors = useTheme();
  const { user } = useAuthStore();
  const [booking, setBooking] = React.useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { mutate: updateStatus, isPending } = useUpdateBookingStatus();

  React.useEffect(() => {
    loadBooking();
  }, [bookingId]);

  const loadBooking = async () => {
    try {
      const data = await bookingService.getBooking(bookingId);
      setBooking(data);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = (status: BookingStatus) => {
    Alert.alert('Confirm', `Are you sure you want to mark this as ${status}?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Confirm', onPress: () => {
          updateStatus({ bookingId, status }, {
            onSuccess: () => {
              setBooking({ ...booking, status });
            }
          });
        }
      }
    ]);
  };

  if (loading) {
    return <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 40 }} />;
  }

  if (!booking) return <View style={{ flex: 1, backgroundColor: colors.background }}><Text style={{ color: colors.textPrimary }}>Booking not found</Text></View>;

  const currentUserId = user?.uid;
  const ownerId = booking.ownerId;
  const isOwner = currentUserId && ownerId && String(currentUserId) === String(ownerId);
  
  const statusColor = BOOKING_STATUS_COLORS[booking.status];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.textPrimary }]}>Booking Details</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        
        {/* Top Banner */}
        <View style={[styles.statusBanner, { backgroundColor: statusColor + '10', borderColor: statusColor + '40' }]}>
          <Ionicons name="information-circle" size={24} color={statusColor} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.statusTitle, { color: statusColor }]}>
              {BOOKING_STATUS_LABELS[booking.status]}
            </Text>
            <Text style={[styles.statusDesc, { color: colors.textSecondary }]}>
              {booking.status === 'pending' ? 'Awaiting confirmation.'
               : booking.status === 'accepted' ? 'Session confirmed.'
               : 'This session is closed.'}
            </Text>
          </View>
        </View>

        {/* Pet Info */}
        <View style={[styles.card, { backgroundColor: colors.surface }]}>
          <View style={styles.petRow}>
            <Image source={{ uri: booking.petImage }} style={[styles.petImg, { backgroundColor: colors.surfaceSecondary }]} />
            <View style={styles.petInfo}>
              <Text style={[styles.petName, { color: colors.textPrimary }]}>{booking.petName}</Text>
              <Text style={[styles.petOwner, { color: colors.textSecondary }]}>Owner: {booking.ownerName}</Text>
            </View>
          </View>
        </View>

        {/* Detail Info */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Session Details</Text>
          <View style={[styles.card, { backgroundColor: colors.surface }]}>
            <View style={styles.row}>
              <View style={[styles.iconBox, { backgroundColor: colors.primary + '15' }]}><Ionicons name="calendar-outline" size={20} color={colors.primary} /></View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.label, { color: colors.textSecondary }]}>Date</Text>
                <Text style={[styles.value, { color: colors.textPrimary }]}>{booking.date}</Text>
              </View>
            </View>
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <View style={styles.row}>
              <View style={[styles.iconBox, { backgroundColor: '#EC4899' + '15' }]}><Ionicons name="time-outline" size={20} color="#EC4899" /></View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.label, { color: colors.textSecondary }]}>Time</Text>
                <Text style={[styles.value, { color: colors.textPrimary }]}>{booking.time} ({booking.duration} mins)</Text>
              </View>
            </View>
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <View style={styles.row}>
              <View style={[styles.iconBox, { backgroundColor: '#14B8A6' + '15' }]}><Ionicons name="wallet-outline" size={20} color="#14B8A6" /></View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.label, { color: colors.textSecondary }]}>Total Amount</Text>
                <Text style={[styles.amountValue, { color: colors.primary }]}>₹{booking.amount}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* User / Owner Info */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>{isOwner ? 'User Details' : 'Owner Details'}</Text>
          <View style={[styles.card, { backgroundColor: colors.surface, flexDirection: 'row', alignItems: 'center' }]}>
            <Avatar size={48} name={isOwner ? booking.userName : booking.ownerName} uri={isOwner ? booking.userPhoto : null} />
            <View style={{ flex: 1, marginLeft: Spacing.md }}>
              <Text style={[styles.personName, { color: colors.textPrimary }]}>{isOwner ? booking.userName : booking.ownerName}</Text>
            </View>
            <TouchableOpacity
              style={[styles.chatBtn, { backgroundColor: colors.primary + '15' }]}
              onPress={() => {
                const partnerId = isOwner ? booking.userId : booking.ownerId;
                const partnerName = isOwner ? booking.userName : booking.ownerName;
                const chatId = chatService.getChatId(user!.uid, partnerId);
                router.push({ pathname: '/chat-room', params: { chatId, recipientId: partnerId, recipientName: partnerName } });
              }}
            >
              <Ionicons name="chatbubble-ellipses-outline" size={24} color={colors.primary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Notes */}
        {booking.notes ? (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Notes</Text>
            <View style={[styles.card, { backgroundColor: colors.surface }]}>
              <Text style={[styles.notesText, { color: colors.textSecondary }]}>{booking.notes}</Text>
            </View>
          </View>
        ) : null}

        {/* Actions */}
        {isOwner && booking.status === 'pending' && (
          <View style={styles.actionRow}>
            <Button title="Reject" variant="outline" onPress={() => handleStatusUpdate('rejected')} style={{ flex: 1 }} />
            <Button title="Accept" onPress={() => handleStatusUpdate('accepted')} style={{ flex: 1 }} />
          </View>
        )}
        
        {isOwner && booking.status === 'accepted' && (
          <Button title="Mark as Completed" onPress={() => handleStatusUpdate('completed')} />
        )}

        {!isOwner && ['pending', 'accepted'].includes(booking.status) && (
          <Button title="Cancel Booking" variant="outline" onPress={() => handleStatusUpdate('cancelled')} />
        )}

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: Spacing.base, borderBottomWidth: 1 },
  backBtn: { padding: 4 },
  title: { fontSize: Typography.fontSize.lg, fontWeight: '700' },
  content: { padding: Spacing.base, paddingBottom: 80 },
  statusBanner: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, padding: Spacing.md, borderRadius: BorderRadius.lg, borderWidth: 1, marginBottom: Spacing.xl },
  statusTitle: { fontSize: Typography.fontSize.base, fontWeight: '700' },
  statusDesc: { fontSize: Typography.fontSize.xs, marginTop: 2 },
  card: { borderRadius: BorderRadius.xl, padding: Spacing.md, ...Shadows.sm },
  petRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  petImg: { width: 60, height: 60, borderRadius: BorderRadius.md },
  petInfo: { flex: 1 },
  petName: { fontSize: Typography.fontSize.lg, fontWeight: '700' },
  petOwner: { fontSize: Typography.fontSize.sm },
  section: { marginTop: Spacing.xl },
  sectionTitle: { fontSize: Typography.fontSize.sm, fontWeight: '700', marginBottom: Spacing.sm, paddingLeft: 4, textTransform: 'uppercase' },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, paddingVertical: 4 },
  iconBox: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: Typography.fontSize.xs },
  value: { fontSize: Typography.fontSize.base, fontWeight: '600', marginTop: 2 },
  amountValue: { fontSize: Typography.fontSize.lg, fontWeight: '700', marginTop: 2 },
  divider: { height: 1, marginVertical: Spacing.sm },
  personName: { fontSize: Typography.fontSize.base, fontWeight: '700' },
  notesText: { fontSize: Typography.fontSize.sm, lineHeight: 20 },
  actionRow: { flexDirection: 'row', gap: Spacing.md, marginTop: Spacing.xl },
  chatBtn: {
    width: 44, height: 44, borderRadius: 22,
    alignItems: 'center', justifyContent: 'center',
  },
});
