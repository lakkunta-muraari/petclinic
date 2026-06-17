import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Platform,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Calendar } from 'react-native-calendars';
import { useTheme, Typography, Spacing, BorderRadius, Shadows } from '../src/constants/theme';
import { usePet, useCreateBooking } from '../src/hooks/useData';
import { useAuthStore } from '../src/store';
import { Button } from '../src/components/ui/Button';
import { format, addDays } from 'date-fns';

const TIME_SLOTS = ['09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00', '17:00'];
const DURATIONS = [30, 60, 90, 120];

export default function CreateBookingScreen() {
  const { petId } = useLocalSearchParams<{ petId: string }>();
  const router = useRouter();
  const colors = useTheme();
  const { user } = useAuthStore();
  const { data: pet } = usePet(petId ?? '');
  const { mutate: createBooking, isPending } = useCreateBooking();

  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [selectedDuration, setSelectedDuration] = useState(60);
  const [notes, setNotes] = useState('');

  const minDate = format(new Date(), 'yyyy-MM-dd');
  const maxDate = format(addDays(new Date(), 30), 'yyyy-MM-dd');

  const totalAmount = pet ? (pet.price * selectedDuration) / 60 : 0;

  const handleConfirm = () => {
    if (!selectedDate || !selectedTime) {
      Alert.alert('Incomplete', 'Please select a date and time slot.');
      return;
    }
    if (!pet || !user) return;

    createBooking(
      {
        userId: user.uid,
        userName: user.name,
        userPhoto: user.photoURL ?? null,
        petId: pet.petId,
        petName: pet.name,
        petImage: pet.images[0] ?? '',
        ownerId: pet.ownerId,
        ownerName: pet.ownerName,
        status: 'pending',
        date: selectedDate,
        time: selectedTime,
        duration: selectedDuration,
        amount: Math.round(totalAmount),
        notes: notes ?? '',
      },
      {
        onSuccess: () => {
          router.replace('/(tabs)/bookings');
        },
        onError: (err: any) => Alert.alert('Error', err.message),
      }
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="close" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.textPrimary }]}>Book a Session</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {/* Pet Summary */}
        {pet && (
          <View style={[styles.petSummary, { backgroundColor: colors.primary + '10' }]}>
            <Text style={[styles.petName, { color: colors.textPrimary }]}>📣 Booking for <Text style={{ color: colors.primary }}>{pet.name}</Text></Text>
            <Text style={[styles.petBreed, { color: colors.textSecondary }]}>{pet.breed} • ₹{pet.price}/hr</Text>
          </View>
        )}

        {/* Calendar */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>📅 Select Date</Text>
          <Calendar
            minDate={minDate}
            maxDate={maxDate}
            onDayPress={(day) => setSelectedDate(day.dateString)}
            markedDates={selectedDate ? { [selectedDate]: { selected: true, selectedColor: colors.primary } } : {}}
            theme={{
              selectedDayBackgroundColor: colors.primary,
              todayTextColor: colors.primary,
              arrowColor: colors.primary,
              textSectionTitleColor: colors.textSecondary,
              calendarBackground: colors.surface,
              dayTextColor: colors.textPrimary,
              monthTextColor: colors.textPrimary,
              textDisabledColor: colors.textTertiary,
            }}
            style={{ borderRadius: BorderRadius.xl, overflow: 'hidden' }}
          />
        </View>

        {/* Time Slots */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>⏰ Select Time</Text>
          <View style={styles.slotGrid}>
            {TIME_SLOTS.map((t) => (
              <TouchableOpacity
                key={t}
                style={[styles.slot, { backgroundColor: colors.surface, borderColor: colors.border }, selectedTime === t && { backgroundColor: colors.primary, borderColor: colors.primary }]}
                onPress={() => setSelectedTime(t)}
              >
                <Text style={[styles.slotText, { color: colors.textSecondary }, selectedTime === t && { color: '#fff' }]}>{t}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Duration */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>⏱ Duration</Text>
          <View style={styles.durationRow}>
            {DURATIONS.map((d) => (
              <TouchableOpacity
                key={d}
                style={[styles.durationBtn, { backgroundColor: colors.surface, borderColor: colors.border }, selectedDuration === d && { backgroundColor: colors.primary, borderColor: colors.primary }]}
                onPress={() => setSelectedDuration(d)}
              >
                <Text style={[styles.durationText, { color: colors.textSecondary }, selectedDuration === d && { color: '#fff' }]}>
                  {d >= 60 ? `${d / 60}hr` : `${d}m`}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Summary */}
        <View style={[styles.summary, { backgroundColor: colors.surface }]}>
          <View style={[styles.summaryRow, { borderBottomColor: colors.border }]}>
            <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Date</Text>
            <Text style={[styles.summaryValue, { color: colors.textPrimary }]}>{selectedDate || '-'}</Text>
          </View>
          <View style={[styles.summaryRow, { borderBottomColor: colors.border }]}>
            <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Time</Text>
            <Text style={[styles.summaryValue, { color: colors.textPrimary }]}>{selectedTime || '-'}</Text>
          </View>
          <View style={[styles.summaryRow, { borderBottomColor: colors.border }]}>
            <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Duration</Text>
            <Text style={[styles.summaryValue, { color: colors.textPrimary }]}>{selectedDuration >= 60 ? `${selectedDuration / 60}hr` : `${selectedDuration}mins`}</Text>
          </View>
          <View style={[styles.summaryRow, styles.totalRow]}>
            <Text style={[styles.totalLabel, { color: colors.textPrimary }]}>Total Amount</Text>
            <Text style={[styles.totalValue, { color: colors.primary }]}>₹{Math.round(totalAmount)}</Text>
          </View>
        </View>

        <Button
          title="Confirm Booking 🐾"
          onPress={handleConfirm}
          isLoading={isPending}
          style={{ marginTop: Spacing.xl }}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: Spacing.base, borderBottomWidth: 1 },
  title: { fontSize: Typography.fontSize.lg, fontWeight: '700' },
  content: { padding: Spacing.base, paddingBottom: Spacing['3xl'] },
  petSummary: { borderRadius: BorderRadius.xl, padding: Spacing.md, marginBottom: Spacing.xl },
  petName: { fontSize: Typography.fontSize.base, fontWeight: '700' },
  petBreed: { fontSize: Typography.fontSize.sm, marginTop: 2 },
  section: { marginBottom: Spacing.xl },
  sectionTitle: { fontSize: Typography.fontSize.base, fontWeight: '700', marginBottom: Spacing.md },
  slotGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  slot: { paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderRadius: BorderRadius.lg, borderWidth: 1.5 },
  slotText: { fontSize: Typography.fontSize.sm, fontWeight: '600' },
  durationRow: { flexDirection: 'row', gap: Spacing.md },
  durationBtn: { flex: 1, paddingVertical: Spacing.md, borderRadius: BorderRadius.xl, alignItems: 'center', borderWidth: 1.5 },
  durationText: { fontSize: Typography.fontSize.sm, fontWeight: '600' },
  summary: { borderRadius: BorderRadius.xl, padding: Spacing.base, ...Shadows.md },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: Spacing.sm, borderBottomWidth: 1 },
  summaryLabel: { fontSize: Typography.fontSize.sm },
  summaryValue: { fontSize: Typography.fontSize.sm, fontWeight: '600' },
  totalRow: { borderBottomWidth: 0, marginTop: Spacing.sm },
  totalLabel: { fontSize: Typography.fontSize.base, fontWeight: '700' },
  totalValue: { fontSize: Typography.fontSize.xl, fontWeight: '800' },
});
