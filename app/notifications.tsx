import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, Typography, Spacing, BorderRadius, Shadows } from '../src/constants/theme';
import { notificationService } from '../src/services/reviewService';
import { useAuthStore } from '../src/store';
import { AppNotification } from '../src/types';
import { formatDistanceToNow } from 'date-fns';

export default function NotificationsScreen() {
  const router = useRouter();
  const colors = useTheme();
  const { user } = useAuthStore();
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    loadNotifications();
  }, [user]);

  const loadNotifications = async () => {
    try {
      const notifs = await notificationService.getUserNotifications(user!.uid);
      setNotifications(notifs);
    } finally {
      setLoading(false);
    }
  };

  const handlePress = async (notif: AppNotification) => {
    if (!notif.isRead) {
      await notificationService.markAsRead(notif.notificationId);
      setNotifications(prev => prev.map(n => n.notificationId === notif.notificationId ? { ...n, isRead: true } : n));
    }
    if (notif.type.includes('booking') && notif.data?.bookingId) {
      router.push({ pathname: '/booking-details', params: { bookingId: notif.data.bookingId } });
    } else if (notif.type === 'new_message' && notif.data?.chatId) {
      router.push({ pathname: '/chat-room', params: { chatId: notif.data.chatId, recipientId: notif.data.senderId, recipientName: notif.data.senderName } });
    }
  };

  const getIcon = (type: string) => {
    if (type.includes('booking')) return { name: 'calendar', color: colors.primary };
    if (type === 'new_message') return { name: 'chatbubbles', color: colors.success };
    if (type === 'review_received') return { name: 'star', color: colors.warning };
    return { name: 'notifications', color: colors.primary };
  };

  const dyn = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: Spacing.base, borderBottomWidth: 1, borderBottomColor: colors.border },
    title: { fontSize: Typography.fontSize.lg, fontWeight: '700', color: colors.textPrimary },
    card: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.md, backgroundColor: colors.surface, borderRadius: BorderRadius.lg, padding: Spacing.md, marginBottom: Spacing.sm },
    unreadCard: { backgroundColor: colors.surfaceSecondary, borderWidth: 1, borderColor: colors.primary + '30' },
    notifTitle: { fontSize: Typography.fontSize.base, fontWeight: '700', color: colors.textPrimary, marginBottom: 2 },
    body: { fontSize: Typography.fontSize.sm, color: colors.textSecondary, lineHeight: 20 },
    time: { fontSize: Typography.fontSize.xs, color: colors.textTertiary, marginTop: 4 },
    dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primary, marginTop: 4 },
    emptyTitle: { fontSize: Typography.fontSize.lg, fontWeight: '700', color: colors.textPrimary, marginTop: Spacing.lg },
    emptySub: { fontSize: Typography.fontSize.sm, color: colors.textTertiary, textAlign: 'center', marginTop: Spacing.sm },
  });

  return (
    <SafeAreaView style={dyn.container}>
      <View style={dyn.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={dyn.title}>Notifications</Text>
        <View style={{ width: 24 }} />
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 40 }} />
      ) : notifications.length === 0 ? (
        <View style={styles.empty}>
          <Text style={{ fontSize: 64 }}>📭</Text>
          <Text style={dyn.emptyTitle}>All caught up!</Text>
          <Text style={dyn.emptySub}>You have no new notifications.</Text>
        </View>
      ) : (
        <FlatList
          data={notifications}
          keyExtractor={(item) => item.notificationId}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => {
            const icon = getIcon(item.type);
            return (
              <TouchableOpacity
                style={[dyn.card, !item.isRead && dyn.unreadCard]}
                onPress={() => handlePress(item)}
                activeOpacity={0.8}
              >
                <View style={[styles.iconBox, { backgroundColor: icon.color + '15' }]}>
                  <Ionicons name={icon.name as any} size={24} color={icon.color} />
                </View>
                <View style={styles.content}>
                  <Text style={dyn.notifTitle}>{item.title}</Text>
                  <Text style={dyn.body} numberOfLines={2}>{item.body}</Text>
                  <Text style={dyn.time}>
                    {item.createdAt 
                      ? formatDistanceToNow(
                          (item.createdAt as any).toMillis 
                            ? (item.createdAt as any).toMillis() 
                            : new Date(item.createdAt), 
                          { addSuffix: true }
                        ) 
                      : ''}
                  </Text>
                </View>
                {!item.isRead && <View style={dyn.dot} />}
              </TouchableOpacity>
            );
          }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  backBtn: { padding: 4 },
  list: { padding: Spacing.base },
  iconBox: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  content: { flex: 1 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.xl },
});
