import {
  ref as dbRef,
  push,
  set,
  onValue,
  off,
  query as rtdbQuery,
  orderByChild,
  update,
} from 'firebase/database';
import { 
  collection, doc, setDoc, updateDoc, serverTimestamp as firestoreTimestamp, query as firestoreQuery, where, onSnapshot, addDoc, getDocs, orderBy as firestoreOrderBy, increment, deleteDoc, writeBatch 
} from 'firebase/firestore';
import { rtdb, db } from './firebase';
import { Message, Chat } from '../types';
import { REALTIME_DB_PATHS, FIRESTORE_COLLECTIONS } from '../constants';

export const chatService = {
  // Get or create chat between two users
  getChatId(uid1: string, uid2: string): string {
    return [uid1, uid2].sort().join('_');
  },

  // Send a message
  async sendMessage(
    chatId: string,
    senderId: string,
    senderName: string,
    recipientId: string,
    recipientName: string,
    senderPhoto: string | null = null,
    recipientPhoto: string | null = null,
    text?: string,
    imageUrl?: string
  ): Promise<void> {
    // 1. Add message to Firestore (Sub-collection of conversation)
    const messagesRef = collection(db, FIRESTORE_COLLECTIONS.CONVERSATIONS, chatId, 'messages');
    await addDoc(messagesRef, {
      senderId,
      text: text ?? null,
      imageUrl: imageUrl ?? null,
      timestamp: Date.now(),
      status: 'sent',
    });

    // 2. Update Conversation Metadata in Firestore
    const metadataUpdate = {
      chatId,
      participants: [senderId, recipientId],
      participantNames: {
        [senderId]: senderName || 'User',
        [recipientId]: recipientName || 'User',
      },
      participantPhotos: {
        [senderId]: senderPhoto ?? null,
        [recipientId]: recipientPhoto ?? null,
      },
      lastMessage: text ?? '📷 Image',
      lastTimestamp: Date.now(),
      updatedAt: firestoreTimestamp(),
      hiddenFrom: [], // Reset hidden status so chat reappears if it was deleted
    };

    try {
      const convRef = doc(db, FIRESTORE_COLLECTIONS.CONVERSATIONS, chatId);
      await setDoc(convRef, {
        ...metadataUpdate,
        // Atomic increment of the recipient's unread count
        unreadCount: {
          [recipientId]: increment(1)
        }
      }, { merge: true });
    } catch (err) {
      console.error('Firestore chat sync error:', err);
    }
  },

  // Listen to messages in a chat room (Using Firestore)
  listenToMessages(chatId: string, callback: (messages: Message[]) => void) {
    const msgQuery = firestoreQuery(
      collection(db, FIRESTORE_COLLECTIONS.CONVERSATIONS, chatId, 'messages'),
      firestoreOrderBy('timestamp', 'asc')
    );

    const unsub = onSnapshot(msgQuery, (snap) => {
      const msgs: Message[] = snap.docs.map(d => ({
        messageId: d.id,
        ...d.data()
      } as Message));
      callback(msgs);
    }, (err) => {
      console.error('Firestore listen messages error:', err);
      callback([]);
    });
    return unsub;
  },

  // Update online status
  async setOnlineStatus(uid: string, isOnline: boolean): Promise<void> {
    try {
      // Trying a more user-owned path which usually has more permissive write rules
      const statusRef = dbRef(rtdb, `users/${uid}/online`);
      await set(statusRef, {
        isOnline,
        lastSeen: Date.now(),
      });
    } catch (_) { /* Non-fatal */ }
  },

  // Listen to user online status
  listenToOnlineStatus(uid: string, callback: (isOnline: boolean) => void) {
    const statusRef = dbRef(rtdb, `users/${uid}/online`);
    const handler = onValue(statusRef, (snap) => {
      const data = snap.val();
      callback(data?.isOnline ?? false);
    }, () => {
      callback(false); // Default to offline on permission error
    });
    return () => off(statusRef, 'value', handler);
  },

  // Mark messages as read (Using user-owned path)
  async markAsRead(chatId: string, userId: string): Promise<void> {
    const unreadRef = dbRef(rtdb, `users/${userId}/unread/${chatId}`);
    await set(unreadRef, 0);
  },

  // Update typing indicator (Using user-owned path)
  async setTyping(chatId: string, userId: string, isTyping: boolean): Promise<void> {
    const typingRef = dbRef(rtdb, `users/${userId}/typing/${chatId}`);
    await set(typingRef, isTyping);
  },

  // Listen to typing indicator (From the recipient's user-owned path)
  listenToTyping(chatId: string, otherUserId: string, callback: (isTyping: boolean) => void) {
    const typingRef = dbRef(rtdb, `users/${otherUserId}/typing/${chatId}`);
    const handler = onValue(typingRef, (snap) => {
      callback(snap.val() ?? false);
    }, (err) => {
      // Graceful fallback: no console error here to keep the user log clean
      callback(false);
    });
    return () => off(typingRef, 'value', handler);
  },

  // Reset unread count for a user in Firestore
  async resetUnreadCount(chatId: string, userId: string): Promise<void> {
    try {
      const convRef = doc(db, FIRESTORE_COLLECTIONS.CONVERSATIONS, chatId);
      await setDoc(convRef, {
        [`unreadCount.${userId}`]: 0
      }, { merge: true });
    } catch (err) {
      // Silently ignore – document may not exist yet
    }
  },

  // Rename a chat (alias)
  async renameChat(chatId: string, userId: string, newName: string): Promise<void> {
    const convRef = doc(db, FIRESTORE_COLLECTIONS.CONVERSATIONS, chatId);
    await updateDoc(convRef, {
      [`aliases.${userId}`]: newName
    });
  },

  // Clear messages for a chat
  async clearChat(chatId: string): Promise<void> {
    const messagesRef = collection(db, FIRESTORE_COLLECTIONS.CONVERSATIONS, chatId, 'messages');
    const snap = await getDocs(messagesRef);
    const batch = writeBatch(db);
    snap.docs.forEach(d => batch.delete(d.ref));
    await batch.commit();
    
    // Update last message
    const convRef = doc(db, FIRESTORE_COLLECTIONS.CONVERSATIONS, chatId);
    await updateDoc(convRef, {
      lastMessage: 'Messages cleared',
      lastTimestamp: Date.now()
    });
  },

  // Delete chat (soft delete for user, hard delete if both)
  async deleteChat(chatId: string, userId: string): Promise<void> {
    const convRef = doc(db, FIRESTORE_COLLECTIONS.CONVERSATIONS, chatId);
    const snap = await getDocs(firestoreQuery(collection(db, FIRESTORE_COLLECTIONS.CONVERSATIONS), where('chatId', '==', chatId)));
    
    if (snap.empty) return;
    const data = snap.docs[0].data();
    const hiddenFrom = data.hiddenFrom || [];
    const participants = data.participants || [];
    
    if (!hiddenFrom.includes(userId)) {
      hiddenFrom.push(userId);
    }

    // Check if everyone has hidden/deleted it
    const allHidden = participants.every((p: string) => hiddenFrom.includes(p));

    if (allHidden) {
      // Hard delete everything
      await this.clearChat(chatId);
      await deleteDoc(convRef);
    } else {
      // Soft delete
      await updateDoc(convRef, { hiddenFrom });
    }
  },
};
