import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, Image, ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { db, rtdb } from '../../src/services/firebase';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { FIRESTORE_COLLECTIONS } from '../../src/constants';
import { useAuthStore } from '../../src/store';
import { useTheme, Colors, Typography, Spacing, BorderRadius, Shadows } from '../../src/constants/theme';
import { Avatar } from '../../src/components/ui/Common';
import { formatDistanceToNow } from 'date-fns';
import { chatService } from '../../src/services/chatService';
import { Button } from '../../src/components/ui/Button';
import { Alert, Modal, TextInput } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';

interface ChatPreview {
  chatId: string;
  recipientId: string;
  recipientName: string;
  recipientPhoto: string | null;
  lastMessage: string;
  lastTimestamp: number;
  unreadCount: number;
}

export default function ChatListScreen() {
  const router = useRouter();
  const colors = useTheme();
  const { user } = useAuthStore();
  const [chats, setChats] = useState<ChatPreview[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Menu State
  const [menuChat, setMenuChat] = useState<ChatPreview | null>(null);
  const [isRenaming, setIsRenaming] = useState(false);
  const [newName, setNewName] = useState('');

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    const q = query(
      collection(db, FIRESTORE_COLLECTIONS.CONVERSATIONS),
      where('participants', 'array-contains', user.uid)
    );

    const unsub = onSnapshot(q, (snap) => {
      try {
        const previews: ChatPreview[] = snap.docs
          .map(doc => {
            const data = doc.data();
            const recipientId = data.participants.find((id: string) => id !== user.uid);
            
            // Check if hidden
            const hiddenFrom = data.hiddenFrom || [];
            if (hiddenFrom.includes(user.uid)) return null;

            return {
              chatId: doc.id,
              recipientId,
              recipientName: data.aliases?.[user.uid] || data.participantNames?.[recipientId] || 'User',
              recipientPhoto: data.participantPhotos?.[recipientId] ?? null,
              lastMessage: data.lastMessage ?? '',
              lastTimestamp: data.lastTimestamp ?? 0,
              unreadCount: data.unreadCount?.[user.uid] ?? 0,
            };
          })
          .filter((c): c is ChatPreview => c !== null);

        setChats(previews.sort((a, b) => b.lastTimestamp - a.lastTimestamp));
      } catch (err) {
        console.error('Chat list error:', err);
      } finally {
        setLoading(false);
      }
    }, (err) => {
      console.error('Firestore snapshot error:', err);
      setLoading(false);
    });
    return () => unsub();
  }, [user]);

  const handleClearChat = async () => {
    if (!menuChat) return;
    Alert.alert('Clear Chat', 'Are you sure you want to delete all messages? This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear', style: 'destructive', onPress: async () => {
        await chatService.clearChat(menuChat.chatId);
        setMenuChat(null);
      } }
    ]);
  };

  const handleDeleteChat = async () => {
    if (!menuChat || !user) return;
    Alert.alert('Delete Chat', 'This conversation will be removed from your list.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        await chatService.deleteChat(menuChat.chatId, user.uid);
        setMenuChat(null);
      } }
    ]);
  };

  const handleRename = async () => {
    if (!menuChat || !user || !newName.trim()) return;
    await chatService.renameChat(menuChat.chatId, user.uid, newName.trim());
    setIsRenaming(false);
    setMenuChat(null);
    setNewName('');
  };

  const dynamicStyles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    title: { fontSize: Typography.fontSize.xl, fontWeight: '800', color: colors.textPrimary },
    chatItem: {
      flexDirection: 'row', alignItems: 'center', gap: Spacing.md,
      backgroundColor: colors.surface, borderRadius: BorderRadius.xl,
      padding: Spacing.md, marginBottom: Spacing.md, ...Shadows.sm,
    },
    chatName: { fontSize: Typography.fontSize.base, fontWeight: '700', color: colors.textPrimary, flex: 1 },
    chatTime: { fontSize: Typography.fontSize.xs, color: colors.textTertiary },
    lastMsg: { fontSize: Typography.fontSize.sm, color: colors.textSecondary, flex: 1 },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', padding: 20 },
    menuCard: { width: '90%', maxWidth: 400, backgroundColor: colors.surface, borderRadius: 20, padding: 20, ...Shadows.lg },
    menuTitle: { fontSize: 18, fontWeight: '800', color: colors.textPrimary, marginBottom: 20, textAlign: 'center' },
    menuItem: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: colors.border },
    menuItemText: { fontSize: 16, fontWeight: '600', color: colors.textPrimary },
    renameInput: { backgroundColor: colors.surfaceSecondary, borderRadius: 12, padding: 14, fontSize: 16, color: colors.textPrimary, marginBottom: 16 },
  });

  return (
    <SafeAreaView style={dynamicStyles.container}>
      <View style={styles.header}>
        <Text style={dynamicStyles.title}>Messages 💬</Text>
        <TouchableOpacity style={styles.iconBtn}>
          <Ionicons name="create-outline" size={22} color={colors.textPrimary} />
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: 40 }} />
      ) : chats.length === 0 ? (
        <View style={styles.empty}>
          <Text style={{ fontSize: 64 }}>💬</Text>
          <Text style={styles.emptyTitle}>No conversations yet</Text>
          <Text style={styles.emptySub}>Book a session or view a pet to start chatting</Text>
        </View>
      ) : (
        <FlatList
          data={chats}
          keyExtractor={(item) => item.chatId}
          contentContainerStyle={{ padding: Spacing.base }}
          renderItem={({ item, index }) => (
            <Animated.View entering={FadeInUp.delay(index * 100).duration(500)}>
              <TouchableOpacity
                style={dynamicStyles.chatItem}
                onPress={() => router.push({
                  pathname: '/chat-room',
                  params: { chatId: item.chatId, recipientId: item.recipientId, recipientName: item.recipientName }
                })}
                activeOpacity={0.85}
              >
                <Avatar uri={item.recipientPhoto} name={item.recipientName} size={52} />
                <View style={styles.chatInfo}>
                  <View style={styles.chatTop}>
                    <Text style={dynamicStyles.chatName} numberOfLines={1}>{item.recipientName}</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      <Text style={dynamicStyles.chatTime}>
                        {item.lastTimestamp ? formatDistanceToNow(new Date(item.lastTimestamp), { addSuffix: true }) : ''}
                      </Text>
                      <TouchableOpacity 
                        onPress={() => {
                          setMenuChat(item);
                          setNewName(item.recipientName);
                        }}
                        style={{ padding: 4 }}
                      >
                        <Ionicons name="ellipsis-vertical" size={16} color={colors.textTertiary} />
                      </TouchableOpacity>
                    </View>
                  </View>
                  <View style={styles.chatBottom}>
                    <Text style={dynamicStyles.lastMsg} numberOfLines={1}>{item.lastMessage || 'Start a conversation...'}</Text>
                    {item.unreadCount > 0 && (
                      <View style={styles.unreadDot} />
                    )}
                  </View>
                </View>
              </TouchableOpacity>
            </Animated.View>
          )}
        />
      )}

      {/* Advanced Actions Menu */}
      <Modal visible={!!menuChat} transparent animationType="fade">
        <TouchableOpacity 
          style={dynamicStyles.modalOverlay} 
          activeOpacity={1} 
          onPress={() => { setMenuChat(null); setIsRenaming(false); }}
        >
          <View style={dynamicStyles.menuCard}>
            {isRenaming ? (
              <View>
                <Text style={dynamicStyles.menuTitle}>Rename Contact</Text>
                <TextInput
                  style={dynamicStyles.renameInput}
                  value={newName}
                  onChangeText={setNewName}
                  placeholder="New Name"
                  placeholderTextColor={colors.textTertiary}
                  autoFocus
                />
                <View style={{ flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.md }}>
                  <Button 
                    title="Cancel" 
                    variant="ghost" 
                    onPress={() => setIsRenaming(false)} 
                    style={{ flex: 1, paddingHorizontal: 4 }} 
                  />
                  <Button 
                    title="Rename" 
                    onPress={handleRename} 
                    style={{ flex: 1, paddingHorizontal: 4 }} 
                  />
                </View>
              </View>
            ) : (
              <View>
                <Text style={dynamicStyles.menuTitle}>Chat Settings</Text>
                
                <TouchableOpacity style={dynamicStyles.menuItem} onPress={() => setIsRenaming(true)}>
                  <Ionicons name="pencil-outline" size={20} color={colors.primary} />
                  <Text style={dynamicStyles.menuItemText}>Rename Contact</Text>
                </TouchableOpacity>

                <TouchableOpacity style={dynamicStyles.menuItem} onPress={handleClearChat}>
                  <Ionicons name="trash-outline" size={20} color={colors.warning} />
                  <Text style={dynamicStyles.menuItemText}>Clear Messages</Text>
                </TouchableOpacity>

                <TouchableOpacity style={[dynamicStyles.menuItem, { borderBottomWidth: 0 }]} onPress={handleDeleteChat}>
                  <Ionicons name="trash" size={20} color={colors.error} />
                  <Text style={[dynamicStyles.menuItemText, { color: colors.error }]}>Delete Conversation</Text>
                </TouchableOpacity>

                <View style={{ marginTop: 10 }}>
                  <Button title="Close" variant="ghost" onPress={() => setMenuChat(null)} />
                </View>
              </View>
            )}
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: Spacing.base, paddingBottom: Spacing.md },
  title: { fontSize: Typography.fontSize.xl, fontWeight: '800', color: Colors.textPrimary },
  iconBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.surface, alignItems: 'center', justifyContent: 'center', ...Shadows.sm },
  chatItem: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.md,
    backgroundColor: Colors.surface, borderRadius: BorderRadius.xl,
    padding: Spacing.md, marginBottom: Spacing.md, ...Shadows.sm,
  },
  chatInfo: { flex: 1 },
  chatTop: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  chatName: { fontSize: Typography.fontSize.base, fontWeight: '700', color: Colors.textPrimary, flex: 1 },
  chatTime: { fontSize: Typography.fontSize.xs, color: Colors.textTertiary },
  chatBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  lastMsg: { fontSize: Typography.fontSize.sm, color: Colors.textSecondary, flex: 1 },
  unreadDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: Colors.success, marginLeft: Spacing.sm },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.xl },
  emptyTitle: { fontSize: Typography.fontSize.lg, fontWeight: '700', color: Colors.textPrimary, marginTop: Spacing.lg },
  emptySub: { fontSize: Typography.fontSize.sm, color: Colors.textTertiary, textAlign: 'center', marginTop: Spacing.sm },
});
