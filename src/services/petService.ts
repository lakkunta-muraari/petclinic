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
  limit,
  serverTimestamp,
  GeoPoint,
} from 'firebase/firestore';
import * as FileSystem from 'expo-file-system';
import { ref, getDownloadURL } from 'firebase/storage';
import { auth, db, storage } from './firebase';
import { Pet, CreatePetForm, GeoLocation } from '../types';
import { FIRESTORE_COLLECTIONS } from '../constants';

export const petService = {
  // Create a pet profile
  async createPet(ownerId: string, ownerName: string, ownerPhoto: string | null, form: CreatePetForm, imageUrls: string[], location: GeoLocation): Promise<string> {
    const petData = {
      ownerId,
      ownerName,
      ownerPhoto,
      ...form,
      images: imageUrls,
      location: new GeoPoint(location.latitude, location.longitude),
      locationAddress: location.address ?? '',
      rating: 0,
      reviewCount: 0,
      availability: [],
      isActive: true,
      createdAt: serverTimestamp(),
    };

    const docRef = await addDoc(collection(db, FIRESTORE_COLLECTIONS.PETS), petData);
    await updateDoc(docRef, { petId: docRef.id });
    return docRef.id;
  },

  // Get a single pet
  async getPet(petId: string): Promise<Pet | null> {
    const snap = await getDoc(doc(db, FIRESTORE_COLLECTIONS.PETS, petId));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      ...data,
      petId: snap.id,
      location: {
        latitude: data.location?.latitude ?? 0,
        longitude: data.location?.longitude ?? 0,
        address: data.locationAddress,
      },
    } as Pet;
  },

  // Get pets by owner
  async getPetsByOwner(ownerId: string): Promise<Pet[]> {
    const q = query(
      collection(db, FIRESTORE_COLLECTIONS.PETS),
      where('ownerId', '==', ownerId)
    );
    const snap = await getDocs(q);
    const pets = snap.docs.map(d => {
      const data = d.data();
      return {
        ...data,
        petId: d.id,
        location: {
          latitude: data.location?.latitude ?? 0,
          longitude: data.location?.longitude ?? 0,
          address: data.locationAddress,
        },
      } as Pet;
    });

    return pets.sort((a, b) => {
      const aTime = (a.createdAt as any)?.toMillis ? (a.createdAt as any).toMillis() : (Number(a.createdAt) || 0);
      const bTime = (b.createdAt as any)?.toMillis ? (b.createdAt as any).toMillis() : (Number(b.createdAt) || 0);
      return bTime - aTime;
    });
  },

  // Search pets by category
  async getPetsByCategory(category: string): Promise<Pet[]> {
    const q = query(
      collection(db, FIRESTORE_COLLECTIONS.PETS),
      where('category', '==', category),
      where('isActive', '==', true),
      limit(20)
    );
    const snap = await getDocs(q);
    const pets = snap.docs.map(d => {
      const data = d.data();
      return {
        ...data,
        petId: d.id,
        location: {
          latitude: data.location?.latitude ?? 0,
          longitude: data.location?.longitude ?? 0,
          address: data.locationAddress,
        },
      } as Pet;
    });
    return pets.sort((a, b) => (b.rating || 0) - (a.rating || 0));
  },

  // Get all active pets (paginated)
  async getAllPets(limitCount = 20): Promise<Pet[]> {
    const q = query(
      collection(db, FIRESTORE_COLLECTIONS.PETS),
      where('isActive', '==', true),
      limit(limitCount)
    );
    const snap = await getDocs(q);
    const pets = snap.docs.map(d => {
      const data = d.data();
      return {
        ...data,
        petId: d.id,
        location: {
          latitude: data.location?.latitude ?? 0,
          longitude: data.location?.longitude ?? 0,
          address: data.locationAddress,
        },
      } as Pet;
    });
    return pets.sort((a, b) => (b.rating || 0) - (a.rating || 0));
  },

  // Update pet
  async updatePet(petId: string, data: Partial<Pet>): Promise<void> {
    await updateDoc(doc(db, FIRESTORE_COLLECTIONS.PETS, petId), data);
  },

  // Delete pet
  async deletePet(petId: string): Promise<void> {
    await updateDoc(doc(db, FIRESTORE_COLLECTIONS.PETS, petId), { isActive: false });
  },

  // Calculate distance between two coordinates (Haversine formula)
  calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371; // km
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  },
};
