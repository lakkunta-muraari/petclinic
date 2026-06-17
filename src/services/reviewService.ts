import {
  collection,
  doc,
  addDoc,
  getDocs,
  query,
  where,
  orderBy,
  serverTimestamp,
  updateDoc,
  increment,
} from 'firebase/firestore';
import { db } from './firebase';
import { Review } from '../types';
import { FIRESTORE_COLLECTIONS } from '../constants';

export const reviewService = {
  // Submit a review
  async submitReview(data: Omit<Review, 'reviewId' | 'createdAt'>): Promise<void> {
    const docRef = await addDoc(collection(db, FIRESTORE_COLLECTIONS.REVIEWS), {
      ...data,
      createdAt: serverTimestamp(),
    });
    await updateDoc(docRef, { reviewId: docRef.id });

    // Update pet rating
    const petRef = doc(db, FIRESTORE_COLLECTIONS.PETS, data.petId);
    await updateDoc(petRef, {
      reviewCount: increment(1),
    });
  },

  // Get reviews for a pet
  async getPetReviews(petId: string): Promise<Review[]> {
    const q = query(
      collection(db, FIRESTORE_COLLECTIONS.REVIEWS),
      where('petId', '==', petId)
    );
    const snap = await getDocs(q);
    const reviews = snap.docs.map(d => ({ reviewId: d.id, ...d.data() } as Review));
    return reviews.sort((a, b) => {
      const aTime = (a.createdAt as any)?.toMillis ? (a.createdAt as any).toMillis() : 0;
      const bTime = (b.createdAt as any)?.toMillis ? (b.createdAt as any).toMillis() : 0;
      return bTime - aTime;
    });
  },

  // Check if user can review a pet (must have completed booking)
  async canUserReviewPet(userId: string, petId: string): Promise<boolean> {
    const q = query(
      collection(db, FIRESTORE_COLLECTIONS.BOOKINGS),
      where('userId', '==', userId),
      where('petId', '==', petId),
      where('status', '==', 'completed')
    );
    const snap = await getDocs(q);
    return !snap.empty;
  },

  // Get general stats for profile
  async getUserStats(userId: string, role: string): Promise<{ bookings: number; favorites: number; reviews: number }> {
    // 1. Bookings count
    const bQuery = query(
      collection(db, FIRESTORE_COLLECTIONS.BOOKINGS),
      where(role === 'owner' ? 'ownerId' : 'userId', '==', userId)
    );
    const bSnap = await getDocs(bQuery);

    // 2. Favorites count
    const userRef = doc(db, FIRESTORE_COLLECTIONS.USERS, userId);
    const userSnap = await getDoc(userRef);
    const favs = userSnap.data()?.favorites ?? [];

    // 3. Reviews count (Reviews given by user or received if owner)
    const rQuery = query(
      collection(db, FIRESTORE_COLLECTIONS.REVIEWS),
      where(role === 'owner' ? 'ownerId' : 'reviewerId', '==', userId)
    );
    const rSnap = await getDocs(rQuery);

    return {
      bookings: bSnap.size,
      favorites: favs.length,
      reviews: rSnap.size,
    };
  },
};

// ─── Favorites ────────────────────────────────────────────────────────────────
import { arrayUnion, arrayRemove, getDoc } from 'firebase/firestore';

export const favoritesService = {
  // Toggle favorite
  async toggleFavorite(userId: string, petId: string): Promise<boolean> {
    const userRef = doc(db, FIRESTORE_COLLECTIONS.USERS, userId);
    const snap = await getDoc(userRef);
    const favorites: string[] = snap.data()?.favorites ?? [];
    const isFav = favorites.includes(petId);

    if (isFav) {
      await updateDoc(userRef, { favorites: arrayRemove(petId) });
    } else {
      await updateDoc(userRef, { favorites: arrayUnion(petId) });
    }
    return !isFav;
  },

  // Get user favorites list
  async getFavorites(userId: string): Promise<string[]> {
    const snap = await getDoc(doc(db, FIRESTORE_COLLECTIONS.USERS, userId));
    return snap.data()?.favorites ?? [];
  },
};

// ─── Notifications ────────────────────────────────────────────────────────────
import { AppNotification, NotificationType } from '../types';

export const notificationService = {
  // Create notification
  async createNotification(data: Omit<AppNotification, 'notificationId' | 'createdAt'>): Promise<void> {
    const docRef = await addDoc(collection(db, FIRESTORE_COLLECTIONS.NOTIFICATIONS), {
      ...data,
      isRead: false,
      createdAt: serverTimestamp(),
    });
    await updateDoc(docRef, { notificationId: docRef.id });
  },

  // Get notifications for user
  async getUserNotifications(userId: string): Promise<AppNotification[]> {
    const q = query(
      collection(db, FIRESTORE_COLLECTIONS.NOTIFICATIONS),
      where('userId', '==', userId)
    );
    const snap = await getDocs(q);
    const notifications = snap.docs.map(d => ({ notificationId: d.id, ...d.data() } as AppNotification));
    return notifications.sort((a, b) => {
      const aTime = (a.createdAt as any)?.toMillis ? (a.createdAt as any).toMillis() : 0;
      const bTime = (b.createdAt as any)?.toMillis ? (b.createdAt as any).toMillis() : 0;
      return bTime - aTime;
    });
  },

  // Mark as read
  async markAsRead(notificationId: string): Promise<void> {
    await updateDoc(doc(db, FIRESTORE_COLLECTIONS.NOTIFICATIONS, notificationId), {
      isRead: true,
    });
  },
};
