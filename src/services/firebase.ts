import { initializeApp, getApps, getApp } from 'firebase/app';
import { 
  initializeAuth, 
  getAuth, 
  getReactNativePersistence 
} from 'firebase/auth';
import { 
  getFirestore, 
  initializeFirestore, 
  memoryLocalCache 
} from 'firebase/firestore';
import { getDatabase } from 'firebase/database';
import { getStorage } from 'firebase/storage';
import AsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
  apiKey: 'AIzaSyCy8ekLS1UPv3lDRNNuf0onk8dGc7MItIU',
  authDomain: 'petclinic-6fae7.firebaseapp.com',
  databaseURL: 'https://petclinic-6fae7-default-rtdb.firebaseio.com',
  projectId: 'petclinic-6fae7',
  storageBucket: 'petclinic-6fae7.appspot.com',
  messagingSenderId: '1081387903175',
  appId: '1:1081387903175:web:2a2f16b3794638b288b6e2',
  measurementId: 'G-LHC9LP2P24',
};

// ─── Singleton Firebase App ────────────────────────────────
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// ─── Auth with AsyncStorage Persistence ────────────────────
// initializeAuth must be called ONCE with persistence config.
// On hot reload, it throws "already initialized" → catch and use getAuth.
let auth: ReturnType<typeof initializeAuth>;
try {
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage),
  });
} catch (e: any) {
  // Already initialized (hot reload) — get existing instance
  auth = getAuth(app) as any;
}

// ─── Firestore with Memory Cache ───────────────────────────
let db: ReturnType<typeof initializeFirestore>;
try {
  db = initializeFirestore(app, {
    localCache: memoryLocalCache(),
  });
} catch (e) {
  db = getFirestore(app) as any;
}

// ─── Other Services ────────────────────────────────────────
const rtdb = getDatabase(app);
const storage = getStorage(app);

export { auth, db, rtdb, storage };
export default app;
