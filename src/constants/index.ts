export const APP_NAME = 'PetClinic';
export const APP_VERSION = '1.0.0';

export const DISTANCE_OPTIONS = [
  { label: '2 km', value: 2 },
  { label: '5 km', value: 5 },
  { label: '10 km', value: 10 },
  { label: '25 km', value: 25 },
];

export const PET_CATEGORIES = [
  { id: 'dog', label: 'Dogs', emoji: '🐕', color: '#FEF3C7' },
  { id: 'cat', label: 'Cats', emoji: '🐈', color: '#EDE9FE' },
  { id: 'rabbit', label: 'Rabbits', emoji: '🐇', color: '#FCE7F3' },
  { id: 'bird', label: 'Birds', emoji: '🦜', color: '#DBEAFE' },
  { id: 'exotic', label: 'Exotic', emoji: '🦎', color: '#D1FAE5' },
];

export const TEMPERAMENT_OPTIONS = [
  'calm', 'playful', 'energetic', 'shy', 'friendly',
];

export const BOOKING_STATUS_LABELS: Record<string, string> = {
  pending: 'Pending',
  accepted: 'Accepted',
  rejected: 'Rejected',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

export const BOOKING_STATUS_COLORS: Record<string, string> = {
  pending: '#F59E0B',
  accepted: '#10B981',
  rejected: '#EF4444',
  completed: '#3B82F6',
  cancelled: '#94A3B8',
};

export const SESSION_DURATIONS = [30, 60, 90, 120];

export const ONBOARDING_SLIDES = [
  {
    id: '1',
    title: 'Find Comfort Through Pets',
    subtitle: 'Discover adorable pets nearby ready to bring joy and emotional support into your day.',
    emoji: '🐾',
    gradient: ['#4F46E5', '#7C3AED'],
  },
  {
    id: '2',
    title: 'Connect With Trusted Owners',
    subtitle: 'All pet owners are verified and reviewed by the community for your peace of mind.',
    emoji: '🤝',
    gradient: ['#8B5CF6', '#EC4899'],
  },
  {
    id: '3',
    title: 'Book Sessions Easily',
    subtitle: 'Schedule pet interaction sessions with just a few taps at your convenience.',
    emoji: '📅',
    gradient: ['#10B981', '#3B82F6'],
  },
  {
    id: '4',
    title: 'Reduce Stress & Improve Wellness',
    subtitle: 'Proven to reduce anxiety and boost mental wellness through animal-assisted therapy.',
    emoji: '🌿',
    gradient: ['#F59E0B', '#EF4444'],
  },
];

export const DAYS_OF_WEEK = [
  'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'
];

export const FIRESTORE_COLLECTIONS = {
  USERS: 'users',
  PETS: 'pets',
  BOOKINGS: 'bookings',
  REVIEWS: 'reviews',
  FAVORITES: 'favorites',
  NOTIFICATIONS: 'notifications',
  CONVERSATIONS: 'conversations',
};

export const REALTIME_DB_PATHS = {
  CHATS: 'chats',
  USER_CHATS: 'userChats',
  ONLINE_STATUS: 'onlineStatus',
};
