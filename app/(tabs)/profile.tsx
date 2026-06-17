import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme, Typography, Spacing, BorderRadius, Shadows } from '../../src/constants/theme';
import { useAuthStore } from '../../src/store';
import { useUserStats } from '../../src/hooks/useData';
import { authService } from '../../src/services/authService';
import { adminService } from '../../src/services/adminService';
import { Avatar, StatCard } from '../../src/components/ui/Common';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { Button } from '../../src/components/ui/Button';

const { width } = Dimensions.get('window');

export default function ProfileScreen() {
  const router = useRouter();
  const colors = useTheme();
  const { user, logout, setUser } = useAuthStore();
  const { data: stats } = useUserStats();
  const [uploading, setUploading] = useState(false);

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: async () => {
          await authService.logout();
          logout();
          router.replace('/(auth)/login');
        }
      },
    ]);
  };

  const handlePickAvatar = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission required', 'Please allow access to your photos.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled && user) {
      setUploading(true);
      try {
        const url = await authService.uploadAvatar(user.uid, result.assets[0].uri);
        setUser({ ...user, photoURL: url });
      } catch { Alert.alert('Error', 'Failed to upload photo.'); }
      finally { setUploading(false); }
    }
  };

  const handleResetData = () => {
    Alert.alert(
      '☢️ DANGER: Reset All Data',
      'This will delete ALL pets, bookings, and users from Firestore. You will be logged out. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset Everything',
          style: 'destructive',
          onPress: async () => {
            try {
              await adminService.wipeAllFirestoreData();
              await authService.logout();
              logout();
              router.replace('/(auth)/login');
              Alert.alert('Wipe Complete', 'All Firestore data has been cleared.');
            } catch (err: any) {
              Alert.alert('Error', err.message);
            }
          },
        },
      ]
    );
  };

  const menuSections = [
    {
      title: 'Account',
      items: [
        { icon: 'person-outline', label: 'Edit Profile', color: '#6366F1', onPress: () => router.push('/edit-profile') },
        { icon: 'heart-outline', label: 'Saved Pets', color: '#EC4899', onPress: () => router.push('/favorites') },
        { icon: 'notifications-outline', label: 'Notifications', color: '#F59E0B', onPress: () => router.push('/notifications') },
      ],
    },
    {
      title: 'My Pets',
      items: user?.role === 'owner' ? [
        { icon: 'paw', label: 'My Listed Pets', color: '#14B8A6', onPress: () => router.push('/my-pets') },
        { icon: 'add-circle-outline', label: 'List a New Pet', color: '#6366F1', onPress: () => router.push('/create-pet') },
      ] : [],
    },
    {
      title: 'App',
      items: [
        { icon: 'settings-outline', label: 'Settings', color: '#64748B', onPress: () => router.push('/settings') },
        { icon: 'help-circle-outline', label: 'Help & Support', color: '#3B82F6', onPress: () => {} },
      ],
    },
    {
      title: 'Danger Zone',
      items: [
        { icon: 'refresh-circle-outline', label: 'Reset App Data', color: colors.error, onPress: handleResetData },
      ],
    },
  ];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Hero Header */}
        <LinearGradient
          colors={['#6366F1', '#8B5CF6', '#A855F7']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.hero}
        >
          <View style={[styles.heroCircle, { width: 200, height: 200, top: -50, right: -30 }]} />
          <View style={[styles.heroCircle, { width: 140, height: 140, bottom: 10, left: -50 }]} />

          <TouchableOpacity style={styles.avatarWrapper} onPress={handlePickAvatar} activeOpacity={0.9}>
            <Avatar uri={user?.photoURL} name={user?.name} size={96} />
            <View style={[styles.editBadge, { backgroundColor: colors.primary }]}>
              <Ionicons name="camera" size={14} color="#fff" />
            </View>
          </TouchableOpacity>
          <Text style={styles.name}>{user?.name}</Text>
          <Text style={styles.email}>{user?.email}</Text>
          <View style={styles.roleBadge}>
            <Ionicons name={user?.role === 'owner' ? 'paw' : 'person'} size={14} color="#fff" />
            <Text style={styles.roleText}>{user?.role === 'owner' ? 'Pet Owner' : 'Pet Seeker'}</Text>
          </View>
        </LinearGradient>

        {/* Stats Row (overlapping) */}
        <Animated.View entering={FadeInUp.delay(200).duration(800)} style={styles.statsRow}>
          <StatCard value={String(stats?.bookings ?? 0)} label="Bookings" icon="calendar-outline" color="#6366F1" />
          <StatCard value={String(stats?.favorites ?? 0)} label="Favorites" icon="heart-outline" color="#EC4899" />
          <StatCard value={String(stats?.reviews ?? 0)} label="Reviews" icon="star-outline" color="#F59E0B" />
        </Animated.View>

        {/* Menu Sections */}
        {menuSections.map((section) => (
          section.items.length > 0 && (
            <View key={section.title} style={styles.menuSection}>
              <Text style={[styles.menuTitle, { color: colors.textTertiary }]}>{section.title}</Text>
              <View style={[styles.menuCard, { backgroundColor: colors.surface }]}>
                {section.items.map((item, idx) => (
                  <React.Fragment key={item.label}>
                    <TouchableOpacity style={styles.menuItem} onPress={item.onPress} activeOpacity={0.7}>
                      <View style={[styles.menuIcon, { backgroundColor: item.color + '15' }]}>
                        <Ionicons name={item.icon as any} size={20} color={item.color} />
                      </View>
                      <Text style={[styles.menuLabel, { color: colors.textPrimary }]}>{item.label}</Text>
                      <Ionicons name="chevron-forward" size={16} color={colors.textTertiary} />
                    </TouchableOpacity>
                    {idx < section.items.length - 1 && <View style={[styles.menuDivider, { backgroundColor: colors.border }]} />}
                  </React.Fragment>
                ))}
              </View>
            </View>
          )
        ))}

        {/* Sign Out */}
        <View style={styles.logoutSection}>
          <Button title="Sign Out" variant="danger" onPress={handleLogout}
            leftIcon={<Ionicons name="log-out-outline" size={18} color={colors.error} />}
          />
        </View>

        <Text style={[styles.version, { color: colors.textTertiary }]}>PetClinic v1.0.0 🐾</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  hero: {
    alignItems: 'center',
    paddingTop: Spacing['2xl'],
    paddingBottom: Spacing['3xl'],
    paddingHorizontal: Spacing.base,
    borderBottomLeftRadius: BorderRadius['2xl'],
    borderBottomRightRadius: BorderRadius['2xl'],
    overflow: 'hidden',
    position: 'relative',
  },
  heroCircle: {
    position: 'absolute', borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  avatarWrapper: { position: 'relative', marginBottom: Spacing.md },
  editBadge: {
    position: 'absolute', bottom: 2, right: 2,
    borderRadius: 14,
    width: 28, height: 28, alignItems: 'center', justifyContent: 'center',
    borderWidth: 2.5, borderColor: '#fff',
  },
  name: { fontSize: Typography.fontSize['2xl'], fontWeight: '900', color: '#fff', letterSpacing: -0.5 },
  email: { fontSize: Typography.fontSize.sm, color: 'rgba(255,255,255,0.8)', marginTop: 2, marginBottom: Spacing.md },
  roleBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: Spacing.md, paddingVertical: 6,
    borderRadius: BorderRadius.full,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)',
  },
  roleText: { color: '#fff', fontSize: Typography.fontSize.sm, fontWeight: '700' },

  statsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginHorizontal: Spacing.base,
    marginTop: -24,
    ...Shadows.md,
  },

  menuSection: { paddingHorizontal: Spacing.base, marginTop: Spacing.xl },
  menuTitle: {
    fontSize: Typography.fontSize.xs, fontWeight: '700',
    textTransform: 'uppercase', letterSpacing: 1, marginBottom: Spacing.sm, paddingLeft: 4,
  },
  menuCard: {
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    ...Shadows.sm,
  },
  menuItem: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.md,
    padding: Spacing.md,
  },
  menuIcon: {
    width: 40, height: 40, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
  },
  menuLabel: { flex: 1, fontSize: Typography.fontSize.base, fontWeight: '600' },
  menuDivider: { height: 1, marginLeft: 68 },

  logoutSection: { paddingHorizontal: Spacing.base, marginTop: Spacing['2xl'] },
  version: {
    textAlign: 'center', fontSize: Typography.fontSize.xs,
    marginVertical: Spacing.xl, fontWeight: '600',
  },
});
