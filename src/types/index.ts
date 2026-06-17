// ─── User Types ───────────────────────────────────────────────────────────────
export type UserRole = 'user' | 'owner';

export interface User {
  uid: string;
  name: string;
  email: string;
  photoURL: string | null;
  phone: string;
  role: UserRole;
  createdAt: string;
  favorites?: string[];
  bio?: string;
}

// ─── Pet Types ────────────────────────────────────────────────────────────────
export type PetCategory = 'dog' | 'cat' | 'rabbit' | 'bird' | 'exotic';
export type Temperament = 'calm' | 'playful' | 'energetic' | 'shy' | 'friendly';

export interface GeoLocation {
  latitude: number;
  longitude: number;
  address?: string;
}

export interface Pet {
  petId: string;
  ownerId: string;
  ownerName: string;
  ownerPhoto: string | null;
  name: string;
  breed: string;
  ageYears: number;
  ageMonths: number;
  gender: 'male' | 'female';
  category: PetCategory;
  vaccinated: boolean;
  temperament: Temperament[];
  description: string;
  price: number;
  color: string;
  weight: number;
  size: 'small' | 'medium' | 'large' | 'giant';
  location: GeoLocation;
  images: string[];
  availability: AvailabilitySlot[];
  rating: number;
  reviewCount: number;
  createdAt: string;
  isActive: boolean;
}

export interface AvailabilitySlot {
  day: string; // 'monday', 'tuesday', etc.
  startTime: string;
  endTime: string;
}

// ─── Booking Types ────────────────────────────────────────────────────────────
export type BookingStatus = 'pending' | 'accepted' | 'rejected' | 'completed' | 'cancelled';

export interface Booking {
  bookingId: string;
  userId: string;
  userName: string;
  userPhoto: string | null;
  petId: string;
  petName: string;
  petImage: string;
  ownerId: string;
  ownerName: string;
  status: BookingStatus;
  date: string;
  time: string;
  duration: number; // in minutes
  amount: number;
  notes?: string;
  createdAt: any;
}

// ─── Review Types ─────────────────────────────────────────────────────────────
export interface Review {
  reviewId: string;
  bookingId: string;
  userId: string;
  userName: string;
  userPhoto: string | null;
  petId: string;
  rating: number;
  comment: string;
  createdAt: string;
}

// ─── Chat Types ───────────────────────────────────────────────────────────────
export type MessageStatus = 'sent' | 'delivered' | 'read';

export interface Message {
  messageId: string;
  senderId: string;
  text?: string;
  imageUrl?: string;
  timestamp: number;
  status: MessageStatus;
}

export interface Chat {
  chatId: string;
  participants: string[];
  participantNames: { [uid: string]: string };
  participantPhotos: { [uid: string]: string | null };
  lastMessage: string;
  lastTimestamp: number;
  unreadCount: { [uid: string]: number };
}

// ─── Notification Types ───────────────────────────────────────────────────────
export type NotificationType =
  | 'new_message'
  | 'booking_request'
  | 'booking_accepted'
  | 'booking_rejected'
  | 'booking_cancelled'
  | 'booking_completed'
  | 'review_received';

export interface AppNotification {
  notificationId: string;
  userId: string;
  type: NotificationType;
  title: string;
  body: string;
  data?: Record<string, string>;
  isRead: boolean;
  createdAt: string;
}

// ─── Navigation Types ─────────────────────────────────────────────────────────
export interface RootStackParamList {
  '(auth)/onboarding': undefined;
  '(auth)/login': undefined;
  '(auth)/register': undefined;
  '(auth)/forgot-password': undefined;
  '(tabs)': undefined;
  'pet-details': { petId: string };
  'booking-details': { bookingId: string };
  'chat-room': { chatId: string; recipientId: string; recipientName: string };
  reviews: { petId: string };
  'create-pet': undefined;
  'edit-profile': undefined;
  notifications: undefined;
  settings: undefined;
  favorites: undefined;
}

// ─── Form Types ───────────────────────────────────────────────────────────────
export interface LoginForm {
  email: string;
  password: string;
}

export interface RegisterForm {
  name: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  role: UserRole;
}

export interface CreatePetForm {
  name: string;
  breed: string;
  ageYears: number;
  ageMonths: number;
  gender: 'male' | 'female';
  category: PetCategory;
  vaccinated: boolean;
  temperament: Temperament[];
  description: string;
  price: number;
  color: string;
  weight: number;
  size: 'small' | 'medium' | 'large' | 'giant';
}
