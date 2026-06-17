import {
  collection,
  getDocs,
  deleteDoc,
  doc,
  writeBatch,
} from 'firebase/firestore';
import { db } from './firebase';
import { FIRESTORE_COLLECTIONS } from '../constants';

export const adminService = {
  /**
   * DANGER: Wipes all dynamic data from Firestore.
   * This does NOT delete Auth users (must be done in Firebase Console).
   */
  async wipeAllFirestoreData(): Promise<void> {
    const collectionsToClear = [
      FIRESTORE_COLLECTIONS.PETS,
      FIRESTORE_COLLECTIONS.BOOKINGS,
      FIRESTORE_COLLECTIONS.REVIEWS,
      FIRESTORE_COLLECTIONS.NOTIFICATIONS,
      FIRESTORE_COLLECTIONS.USERS,
    ];

    for (const collName of collectionsToClear) {
      const collRef = collection(db, collName);
      const snap = await getDocs(collRef);
      
      if (snap.empty) continue;

      const batch = writeBatch(db);
      snap.docs.forEach((d) => {
        batch.delete(doc(db, collName, d.id));
      });
      
      await batch.commit();
      console.log(`[Admin] Cleared collection: ${collName}`);
    }
  },
};
