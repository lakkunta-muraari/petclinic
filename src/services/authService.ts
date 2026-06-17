import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
  onAuthStateChanged,
  User as FirebaseUser,
  GoogleAuthProvider,
  signInWithCredential,
} from 'firebase/auth';
import { doc, setDoc, getDoc, updateDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { auth, db, storage } from './firebase';
import { User, RegisterForm } from '../types';
import { FIRESTORE_COLLECTIONS } from '../constants';

export const authService = {
  // Register with email/password
  async register(data: RegisterForm): Promise<User> {
    const { email, password, name, phone, role } = data;
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(cred.user, { displayName: name });

    const user: User = {
      uid: cred.user.uid,
      name,
      email,
      photoURL: null,
      phone,
      role,
      createdAt: new Date().toISOString(),
    };

    await setDoc(doc(db, FIRESTORE_COLLECTIONS.USERS, cred.user.uid), {
      ...user,
      createdAt: serverTimestamp(),
    });

    return user;
  },

  // Login
  async login(email: string, password: string): Promise<FirebaseUser> {
    const cred = await signInWithEmailAndPassword(auth, email, password);
    return cred.user;
  },

  // Logout
  async logout(): Promise<void> {
    await signOut(auth);
  },

  // Forgot password
  async forgotPassword(email: string): Promise<void> {
    await sendPasswordResetEmail(auth, email);
  },

  // Get user profile
  async getUserProfile(uid: string): Promise<User | null> {
    const snap = await getDoc(doc(db, FIRESTORE_COLLECTIONS.USERS, uid));
    if (!snap.exists()) return null;
    return snap.data() as User;
  },

  // Update user profile
  async updateProfile(uid: string, data: Partial<User>): Promise<void> {
    await updateDoc(doc(db, FIRESTORE_COLLECTIONS.USERS, uid), data);
    if (data.name && auth.currentUser) {
      await updateProfile(auth.currentUser, { displayName: data.name });
    }
  },

  // Upload avatar
  async uploadAvatar(uid: string, uri: string): Promise<string> {
    const response = await fetch(uri);
    const blob = await response.blob();
    const storageRef = ref(storage, `avatars/${uid}`);
    await uploadBytes(storageRef, blob);
    const url = await getDownloadURL(storageRef);
    await updateDoc(doc(db, FIRESTORE_COLLECTIONS.USERS, uid), { photoURL: url });
    if (auth.currentUser) {
      await updateProfile(auth.currentUser, { photoURL: url });
    }
    return url;
  },

  // Delete account
  async deleteAccount(uid: string): Promise<void> {
    await deleteDoc(doc(db, FIRESTORE_COLLECTIONS.USERS, uid));
    if (auth.currentUser) {
      await auth.currentUser.delete();
    }
  },

  // Auth state listener
  onAuthStateChange(callback: (user: FirebaseUser | null) => void) {
    return onAuthStateChanged(auth, callback);
  },
};
