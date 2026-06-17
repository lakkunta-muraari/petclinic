import React, { useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, Alert, TextInput, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, Typography, Spacing, BorderRadius, Shadows } from '../src/constants/theme';
import { usePetReviews, useSubmitReview, usePet, useCanReview } from '../src/hooks/useData';
import { useAuthStore } from '../src/store';
import { RatingStars, Avatar } from '../src/components/ui/Common';
import { Button } from '../src/components/ui/Button';

export default function ReviewsScreen() {
  const { petId } = useLocalSearchParams<{ petId: string }>();
  const router = useRouter();
  const colors = useTheme();
  const { user } = useAuthStore();
  const { data: pet } = usePet(petId ?? '');
  const { data: reviews = [], isLoading } = usePetReviews(petId ?? '');
  const { mutate: submitReview, isPending } = useSubmitReview();
  const { data: canReview } = useCanReview(petId ?? '');

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  const handleSubmit = () => {
    if (rating === 0) {
      Alert.alert('Rating Required', 'Please select a star rating.');
      return;
    }
    if (!comment.trim()) {
      Alert.alert('Comment Required', 'Please write a review comment.');
      return;
    }
    if (!user) return;

    submitReview(
      {
        petId: petId!,
        bookingId: '',
        userId: user.uid,
        userName: user.name,
        userPhoto: user.photoURL,
        rating,
        comment: comment.trim(),
      },
      {
        onSuccess: () => {
          setIsAdding(false);
          setRating(0);
          setComment('');
          Alert.alert('Success', 'Your review has been submitted.');
        },
        onError: (err: any) => Alert.alert('Error', err.message),
      }
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.textPrimary }]}>Reviews {pet ? `for ${pet.name}` : ''}</Text>
        <View style={{ width: 24 }} />
      </View>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        {isAdding ? (
          <View style={styles.addReviewContainer}>
            <Text style={[styles.addTitle, { color: colors.textPrimary }]}>Write a Review</Text>
            <View style={styles.starsBox}>
              <RatingStars rating={rating} size={40} interactive onRate={setRating} />
            </View>
            <TextInput
              style={[styles.commentInput, { backgroundColor: colors.surface, color: colors.textPrimary, borderColor: colors.border }]}
              placeholder="Share your experience..."
              placeholderTextColor={colors.textTertiary}
              value={comment}
              onChangeText={setComment}
              multiline
              autoFocus
            />
            <View style={styles.actionRow}>
              <Button title="Cancel" variant="ghost" onPress={() => setIsAdding(false)} style={{ flex: 1 }} />
              <Button title="Submit Review" onPress={handleSubmit} isLoading={isPending} style={{ flex: 2 }} />
            </View>
          </View>
        ) : (
          <>
            <View style={[styles.summaryHdr, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
              <Text style={[styles.summaryTitle, { color: colors.textPrimary }]}>Total Reviews ({reviews.length})</Text>
              {user && user.role === 'user' && (
                <TouchableOpacity 
                  style={[styles.writeBtn, { backgroundColor: colors.primary + '15' }, !canReview && { opacity: 0.5 }]} 
                  onPress={() => {
                    if (!canReview) {
                      Alert.alert('Session Required', 'Only users who have completed a session with this pet can leave a review.');
                    } else {
                      setIsAdding(true);
                    }
                  }}
                >
                  <Ionicons name="pencil" size={16} color={colors.primary} />
                  <Text style={[styles.writeBtnText, { color: colors.primary }]}>Write a review</Text>
                </TouchableOpacity>
              )}
            </View>

            {isLoading ? (
              <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 40 }} />
            ) : reviews.length === 0 ? (
              <View style={styles.empty}>
                <Text style={{ fontSize: 64 }}>⭐</Text>
                <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>No reviews yet</Text>
                <Text style={[styles.emptySub, { color: colors.textTertiary }]}>Be the first to leave a review!</Text>
              </View>
            ) : (
              <FlatList
                data={reviews}
                keyExtractor={(item) => item.reviewId}
                contentContainerStyle={styles.list}
                showsVerticalScrollIndicator={false}
                renderItem={({ item }) => (
                  <View style={[styles.reviewCard, { backgroundColor: colors.surface }]}>
                    <View style={styles.reviewHeader}>
                      <Avatar uri={item.userPhoto} name={item.userName} size={40} />
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.reviewerName, { color: colors.textPrimary }]}>{item.userName}</Text>
                        <Text style={[styles.date, { color: colors.textTertiary }]}>
                          {new Date(item.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                        </Text>
                      </View>
                      <RatingStars rating={item.rating} size={14} />
                    </View>
                    <Text style={[styles.reviewText, { color: colors.textSecondary }]}>{item.comment}</Text>
                  </View>
                )}
              />
            )}
          </>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: Spacing.base, borderBottomWidth: 1 },
  backBtn: { padding: 4 },
  title: { fontSize: Typography.fontSize.lg, fontWeight: '700' },
  summaryHdr: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: Spacing.base, borderBottomWidth: 1 },
  summaryTitle: { fontSize: Typography.fontSize.base, fontWeight: '700' },
  writeBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: Spacing.md, paddingVertical: 6, borderRadius: BorderRadius.full },
  writeBtnText: { fontSize: Typography.fontSize.sm, fontWeight: '600' },
  list: { padding: Spacing.base },
  reviewCard: { borderRadius: BorderRadius.lg, padding: Spacing.md, marginBottom: Spacing.md, ...Shadows.sm },
  reviewHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, marginBottom: Spacing.sm },
  reviewerName: { fontSize: Typography.fontSize.base, fontWeight: '700' },
  date: { fontSize: Typography.fontSize.xs, marginTop: 2 },
  reviewText: { fontSize: Typography.fontSize.base, lineHeight: 22 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.xl },
  emptyTitle: { fontSize: Typography.fontSize.lg, fontWeight: '700', marginTop: Spacing.lg },
  emptySub: { fontSize: Typography.fontSize.sm, textAlign: 'center', marginTop: Spacing.sm },
  addReviewContainer: { flex: 1, padding: Spacing.xl },
  addTitle: { fontSize: Typography.fontSize.xl, fontWeight: '800', textAlign: 'center', marginBottom: Spacing.lg },
  starsBox: { alignItems: 'center', marginBottom: Spacing.xl },
  commentInput: { borderRadius: BorderRadius.lg, padding: Spacing.base, height: 150, textAlignVertical: 'top', fontSize: Typography.fontSize.base, borderWidth: 1, marginBottom: Spacing.xl },
  actionRow: { flexDirection: 'row', gap: Spacing.md },
});
