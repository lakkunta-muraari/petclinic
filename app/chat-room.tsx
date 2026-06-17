import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity,
  KeyboardAvoidingView, Platform, Image, ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useTheme, Typography, Spacing, BorderRadius, Shadows } from '../src/constants/theme';
import { chatService } from '../src/services/chatService';
import { useAuthStore } from '../src/store';
import { Message } from '../src/types';
import Animated, { FadeIn, FadeInDown, FadeOut } from 'react-native-reanimated';
import { Avatar } from '../src/components/ui/Common';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';

export default function ChatRoomScreen() {
  const { chatId, recipientId, recipientName } = useLocalSearchParams<{
    chatId: string; recipientId: string; recipientName: string;
  }>();
  const router = useRouter();
  const colors = useTheme();
  const { user } = useAuthStore();
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState('');
  const [isOnline, setIsOnline] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const flatRef = useRef<FlatList>(null);
  const typingTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!chatId) return;
    
    const unsubMsgs = chatService.listenToMessages(chatId, (msgs) => {
      setMessages(msgs);
      // Immediately reset unread count if we're in the room
      chatService.resetUnreadCount(chatId, user!.uid);
      setTimeout(() => flatRef.current?.scrollToEnd(), 200);
    });

    const unsubOnline = chatService.listenToOnlineStatus(recipientId, setIsOnline);
    const unsubTyping = chatService.listenToTyping(chatId, recipientId, setIsTyping);
    
    chatService.setOnlineStatus(user!.uid, true);
    chatService.markAsRead(chatId, user!.uid);
    chatService.resetUnreadCount(chatId, user!.uid);

    return () => {
      unsubMsgs();
      unsubOnline();
      unsubTyping();
      chatService.setOnlineStatus(user!.uid, false);
    };
  }, [chatId]);

  const handleSend = async () => {
    if (!text.trim() || !user) return;
    const msg = text.trim();
    setText('');
    setIsSending(true);
    try {
      await chatService.sendMessage(chatId, user.uid, user.name, recipientId, recipientName, user.photoURL, null, msg);
    } finally { setIsSending(false); }
  };

  const handleTextChange = (val: string) => {
    setText(val);
    if (user && chatId) {
      chatService.setTyping(chatId, user.uid, val.length > 0);
      if (typingTimeout.current) clearTimeout(typingTimeout.current);
      typingTimeout.current = setTimeout(() => chatService.setTyping(chatId, user.uid, false), 2000);
    }
  };

  const sendImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images });
    if (!result.canceled && user) {
      await chatService.sendMessage(chatId, user.uid, user.name, recipientId, recipientName, user.photoURL, null, undefined, result.assets[0].uri);
    }
  };

  const renderMessage = ({ item }: { item: Message }) => {
    const isMe = item.senderId === user?.uid;
    return (
      <View style={[styles.msgRow, isMe ? styles.msgRowRight : styles.msgRowLeft]}>
        {item.imageUrl ? (
          <Image source={{ uri: item.imageUrl }} style={styles.msgImage} />
        ) : (
          <View style={[styles.msgBubble, isMe
            ? { backgroundColor: colors.primary, borderBottomRightRadius: 4 }
            : { backgroundColor: colors.surface, borderBottomLeftRadius: 4, ...Shadows.sm }
          ]}>
            <Text style={[styles.msgText, { color: isMe ? '#fff' : colors.textPrimary }]}>{item.text}</Text>
          </View>
        )}
        <View style={styles.msgMeta}>
          <Text style={[styles.msgTime, { color: colors.textTertiary }]}>
            {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </Text>
          {isMe && (
            <Ionicons
              name={item.status === 'read' ? 'checkmark-done' : 'checkmark'}
              size={13}
              color={item.status === 'read' ? colors.primary : colors.textTertiary}
            />
          )}
        </View>
      </View>
    );
  };

  // Memoize dynamic styles to prevent focus loss/keyboard closing on keystrokes
  const dyn = React.useMemo(() => StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    header: {
      flexDirection: 'row', alignItems: 'center', gap: Spacing.md,
      padding: Spacing.md, backgroundColor: colors.surface,
      borderBottomWidth: 1, borderBottomColor: colors.border,
    },
    headerName: { fontSize: Typography.fontSize.base, fontWeight: '700', color: colors.textPrimary },
    inputBar: {
      flexDirection: 'row', alignItems: 'flex-end', gap: Spacing.sm,
      padding: Spacing.md, backgroundColor: colors.surface,
      borderTopWidth: 1, borderTopColor: colors.border,
    },
    input: {
      flex: 1, backgroundColor: colors.surfaceSecondary, borderRadius: BorderRadius.xl,
      paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
      fontSize: Typography.fontSize.base, color: colors.textPrimary,
      maxHeight: 100,
    },
    typingBubble: {
      backgroundColor: colors.surfaceSecondary,
      paddingHorizontal: 12, paddingVertical: 8,
      borderRadius: BorderRadius.xl,
      flexDirection: 'row', alignItems: 'center', gap: 8,
      alignSelf: 'flex-start',
      ...Shadows.sm,
    },
    emptyChat: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 80, gap: Spacing.md },
    emptyChatText: { fontSize: Typography.fontSize.base, color: colors.textTertiary },
    typingDot: { width: 4, height: 4, borderRadius: 2, backgroundColor: colors.textTertiary },
    typingText: { fontSize: 12, color: colors.textTertiary, fontStyle: 'italic' },
  }), [colors]);

  return (
    <SafeAreaView style={dyn.container}>
      {/* Header */}
      <View style={dyn.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerInfo}>
          <Avatar name={recipientName} size={40} />
          <View>
            <Text style={dyn.headerName}>{recipientName}</Text>
            <Text style={[styles.status, { color: isOnline ? colors.success : colors.textTertiary }]}>
              {isTyping ? '✍️ typing...' : isOnline ? '🟢 Online' : '⚫ Offline'}
            </Text>
          </View>
        </View>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={0}
      >
        <FlatList
          ref={flatRef}
          data={messages}
          keyExtractor={(item, index) => item.messageId || index.toString()}
          contentContainerStyle={styles.msgList}
          onContentSizeChange={() => flatRef.current?.scrollToEnd()}
          renderItem={({ item }) => (
            <Animated.View entering={FadeInDown.duration(300)}>
              {renderMessage({ item })}
            </Animated.View>
          )}
          ListFooterComponent={isTyping ? (
            <Animated.View 
              entering={FadeIn.duration(400)} 
              exiting={FadeOut.duration(300)}
              style={styles.typingContainer}
            >
              <View style={dyn.typingBubble}>
                <View style={styles.typingDots}>
                  {[0, 1, 2].map((i) => (
                    <View key={i} style={dyn.typingDot} />
                  ))}
                </View>
                <Text style={dyn.typingText}>{recipientName} is typing...</Text>
              </View>
            </Animated.View>
          ) : null}
          ListEmptyComponent={
            <View style={dyn.emptyChat}>
              <Text style={{ fontSize: 48 }}>👋</Text>
              <Text style={dyn.emptyChatText}>Say hello to {recipientName}!</Text>
            </View>
          }
        />

        {/* Input Bar */}
        <View style={dyn.inputBar}>
          <TouchableOpacity onPress={sendImage} style={styles.inputAction}>
            <Ionicons name="image-outline" size={22} color={colors.primary} />
          </TouchableOpacity>
          <TextInput
            style={dyn.input}
            value={text}
            onChangeText={handleTextChange}
            placeholder="Type a message..."
            placeholderTextColor={colors.textTertiary}
            multiline
          />
          <TouchableOpacity
            onPress={handleSend}
            disabled={!text.trim() || isSending}
            style={styles.sendBtn}
            activeOpacity={0.85}
          >
            <LinearGradient
              colors={['#4F46E5', '#7C3AED']}
              style={styles.sendGradient}
            >
              {isSending
                ? <ActivityIndicator size="small" color="#fff" />
                : <Ionicons name="send" size={18} color="#fff" />
              }
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  backBtn: { padding: 4 },
  headerInfo: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, flex: 1 },
  status: { fontSize: Typography.fontSize.xs, fontWeight: '500' },
  msgList: { padding: Spacing.base, gap: Spacing.sm, flexGrow: 1 },
  msgRow: { marginBottom: Spacing.sm },
  msgRowRight: { alignItems: 'flex-end' },
  msgRowLeft: { alignItems: 'flex-start' },
  msgBubble: {
    maxWidth: '75%', borderRadius: BorderRadius.xl,
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
  },
  msgText: { fontSize: Typography.fontSize.base, lineHeight: 22 },
  msgImage: { width: 200, height: 150, borderRadius: BorderRadius.lg },
  msgMeta: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 3, paddingHorizontal: 2 },
  msgTime: { fontSize: 11 },
  inputAction: { paddingBottom: 8 },
  sendBtn: { borderRadius: 22, overflow: 'hidden' },
  sendGradient: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  typingContainer: { paddingHorizontal: Spacing.md, marginVertical: 4 },
  typingDots: { flexDirection: 'row', gap: 3 },
});
