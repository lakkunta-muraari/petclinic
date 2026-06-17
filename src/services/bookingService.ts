import {
  collection,
  doc,
  addDoc,
  getDoc,
  getDocs,
  updateDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase';
import { Booking, BookingStatus, NotificationType } from '../types';
import { FIRESTORE_COLLECTIONS } from '../constants';
import { notificationService } from './reviewService';

const safeMillis = (ts: any): number => {
  if (!ts) return 0;
  if (typeof ts.toMillis === 'function') return ts.toMillis();
  if (typeof ts === 'number') return ts;
  return 0;
};

export const bookingService = {
  // Create booking
  async createBooking(data: Omit<Booking, 'bookingId' | 'createdAt'>): Promise<string> {
    const docRef = await addDoc(collection(db, FIRESTORE_COLLECTIONS.BOOKINGS), {
      ...data,
      status: 'pending',
      createdAt: serverTimestamp(),
    });
    await updateDoc(docRef, { bookingId: docRef.id });

    // Notify the pet owner
    try {
      await notificationService.createNotification({
        userId: data.ownerId,
        type: 'booking_request',
        title: '📅 New Booking Request',
        body: `${data.userName} wants to book ${data.petName}`,
        isRead: false,
        data: { bookingId: docRef.id },
      });
    } catch (_) { /* Non-fatal */ }

    return docRef.id;
  },

  // Get booking by ID
  async getBooking(bookingId: string): Promise<Booking | null> {
    const snap = await getDoc(doc(db, FIRESTORE_COLLECTIONS.BOOKINGS, bookingId));
    if (!snap.exists()) return null;
    return { bookingId: snap.id, ...snap.data() } as Booking;
  },

  // Get bookings for user
  async getUserBookings(userId: string): Promise<Booking[]> {
    const q = query(
      collection(db, FIRESTORE_COLLECTIONS.BOOKINGS),
      where('userId', '==', userId)
    );
    const snap = await getDocs(q);
    const bookings = snap.docs.map(d => ({ bookingId: d.id, ...d.data() } as Booking));
    return bookings.sort((a, b) => {
      const aTime = (a.createdAt as any)?.toMillis ? (a.createdAt as any).toMillis() : (Number(a.createdAt) || 0);
      const bTime = (b.createdAt as any)?.toMillis ? (b.createdAt as any).toMillis() : (Number(b.createdAt) || 0);
      return bTime - aTime;
    });
  },

  // Get bookings for owner
  async getOwnerBookings(ownerId: string): Promise<Booking[]> {
    const q = query(
      collection(db, FIRESTORE_COLLECTIONS.BOOKINGS),
      where('ownerId', '==', ownerId)
    );
    const snap = await getDocs(q);
    const bookings = snap.docs.map(d => ({ bookingId: d.id, ...d.data() } as Booking));
    return bookings.sort((a, b) => {
      const aTime = (a.createdAt as any)?.toMillis ? (a.createdAt as any).toMillis() : (Number(a.createdAt) || 0);
      const bTime = (b.createdAt as any)?.toMillis ? (b.createdAt as any).toMillis() : (Number(b.createdAt) || 0);
      return bTime - aTime;
    });
  },

  // Get bookings for a specific pet
  async getPetBookings(petId: string): Promise<Booking[]> {
    const q = query(
      collection(db, FIRESTORE_COLLECTIONS.BOOKINGS),
      where('petId', '==', petId),
      where('status', 'in', ['pending', 'accepted'])
    );
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ bookingId: d.id, ...d.data() } as Booking));
  },

  // Update booking status
  async updateBookingStatus(bookingId: string, status: BookingStatus): Promise<void> {
    const bookingRef = doc(db, FIRESTORE_COLLECTIONS.BOOKINGS, bookingId);
    await updateDoc(bookingRef, { status });

    // Notify relevant party about the status update
    try {
      const snap = await getDoc(bookingRef);
      if (snap.exists()) {
        const booking = snap.data() as Booking;

        if (status === 'cancelled') {
          // Notify owner that seeker cancelled
          await notificationService.createNotification({
            userId: booking.ownerId,
            type: 'booking_cancelled',
            title: '❌ Booking Cancelled',
            body: `${booking.userName} has cancelled their session for ${booking.petName}.`,
            isRead: false,
            data: { bookingId },
          });
        } else {
          // Notify seeker about owner acceptance/rejection
          const statusText = status === 'accepted' ? '✅ accepted' : '❌ rejected';
          const notificationType: NotificationType = status === 'accepted' ? 'booking_accepted' : 'booking_rejected';
          
          await notificationService.createNotification({
            userId: booking.userId,
            type: notificationType,
            title: `Booking Update: ${status.charAt(0).toUpperCase() + status.slice(1)}`,
            body: `Your booking for ${booking.petName} was ${statusText} by the owner.`,
            isRead: false,
            data: { bookingId },
          });
        }
      }
    } catch (err) {
      console.error('Status update notification error:', err);
    }
  },
};
