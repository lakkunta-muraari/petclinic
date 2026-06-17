import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { petService } from '../services/petService';
import { bookingService } from '../services/bookingService';
import { reviewService, favoritesService } from '../services/reviewService';
import { useAuthStore } from '../store';
import { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '../services/firebase';
import { FIRESTORE_COLLECTIONS } from '../constants';

// ─── Pets Hooks ───────────────────────────────────────────────────────────────
export const usePets = () =>
  useQuery({ queryKey: ['pets'], queryFn: () => petService.getAllPets() });

export const usePet = (petId: string) =>
  useQuery({ queryKey: ['pet', petId], queryFn: () => petService.getPet(petId), enabled: !!petId });

export const usePetsByCategory = (category: string) =>
  useQuery({
    queryKey: ['pets', 'category', category],
    queryFn: () => petService.getPetsByCategory(category),
    enabled: !!category,
  });

export const useOwnerPets = (ownerId: string) =>
  useQuery({
    queryKey: ['pets', 'owner', ownerId],
    queryFn: () => petService.getPetsByOwner(ownerId),
    enabled: !!ownerId,
  });

export const useCreatePet = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (args: { ownerId: string; ownerName: string; ownerPhoto: string | null; form: any; imageUrls: string[]; location: any }) =>
      petService.createPet(args.ownerId, args.ownerName, args.ownerPhoto, args.form, args.imageUrls, args.location),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['pets'] });
      qc.invalidateQueries({ queryKey: ['pets', 'owner', vars.ownerId] });
    },
  });
};

export const useDeletePet = () => {
  const qc = useQueryClient();
  const { user } = useAuthStore();
  return useMutation({
    mutationFn: (petId: string) => petService.deletePet(petId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['pets'] });
      if (user) qc.invalidateQueries({ queryKey: ['pets', 'owner', user.uid] });
    },
  });
};

// ─── Bookings Hooks ───────────────────────────────────────────────────────────
export const useUserBookings = () => {
  const { user } = useAuthStore();
  return useQuery({
    queryKey: ['bookings', user?.uid],
    queryFn: () => bookingService.getUserBookings(user!.uid),
    enabled: !!user,
  });
};

export const useOwnerBookings = () => {
  const { user } = useAuthStore();
  return useQuery({
    queryKey: ['bookings', 'owner', user?.uid],
    queryFn: () => bookingService.getOwnerBookings(user!.uid),
    enabled: !!user && user.role === 'owner',
  });
};

export const useBookings = () => {
  const { user } = useAuthStore();
  return useQuery({
    queryKey: ['bookings', user?.uid, user?.role],
    queryFn: () =>
      user?.role === 'owner'
        ? bookingService.getOwnerBookings(user.uid)
        : bookingService.getUserBookings(user!.uid),
    enabled: !!user,
  });
};

export const useCreateBooking = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: bookingService.createBooking,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['bookings'] }),
  });
};

export const useUpdateBookingStatus = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ bookingId, status }: { bookingId: string; status: any }) =>
      bookingService.updateBookingStatus(bookingId, status),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['bookings'] });
      qc.invalidateQueries({ queryKey: ['user-stats'] });
    },
  });
};

// ─── Reviews Hooks ────────────────────────────────────────────────────────────
export const usePetReviews = (petId: string) =>
  useQuery({
    queryKey: ['reviews', petId],
    queryFn: () => reviewService.getPetReviews(petId),
    enabled: !!petId,
  });

export const useSubmitReview = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: reviewService.submitReview,
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['reviews', vars.petId] });
      qc.invalidateQueries({ queryKey: ['user-stats'] });
    },
  });
};

export const useCanReview = (petId: string) => {
  const { user } = useAuthStore();
  return useQuery({
    queryKey: ['can-review', petId, user?.uid],
    queryFn: () => reviewService.canUserReviewPet(user!.uid, petId),
    enabled: !!user && !!petId,
  });
};

export const useUserStats = () => {
  const { user } = useAuthStore();
  return useQuery({
    queryKey: ['user-stats', user?.uid],
    queryFn: () => reviewService.getUserStats(user!.uid, user!.role),
    enabled: !!user,
  });
};

// ─── Favorites Hook ───────────────────────────────────────────────────────────
export const useFavorites = () => {
  const { user } = useAuthStore();
  const qc = useQueryClient();

  const { data: favoriteIds = [] } = useQuery({
    queryKey: ['favorites', user?.uid],
    queryFn: () => favoritesService.getFavorites(user!.uid),
    enabled: !!user,
  });

  const toggleMutation = useMutation({
    mutationFn: (petId: string) => favoritesService.toggleFavorite(user!.uid, petId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['favorites', user?.uid] });
      qc.invalidateQueries({ queryKey: ['user-stats'] });
    },
  });

  return { favoriteIds, toggleFavorite: toggleMutation.mutate };
};

// ─── Chat Hooks ───────────────────────────────────────────────────────────────
export const useUnreadChatCount = () => {
  const { user } = useAuthStore();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!user) {
      setUnreadCount(0);
      return;
    }

    const q = query(
      collection(db, FIRESTORE_COLLECTIONS.CONVERSATIONS),
      where('participants', 'array-contains', user.uid)
    );

    const unsub = onSnapshot(q, (snap) => {
      const activeUnreadChats = snap.docs.filter(doc => {
        const data = doc.data();
        // Check if chat is not hidden by user
        const hiddenFrom = data.hiddenFrom || [];
        if (hiddenFrom.includes(user.uid)) return false;

        // Check unread count for this user
        const count = data.unreadCount?.[user.uid] ?? 0;
        return count > 0;
      }).length;

      setUnreadCount(activeUnreadChats);
    }, (err) => {
      console.error('Listen unread count error:', err);
    });

    return () => unsub();
  }, [user]);

  return unreadCount;
};
