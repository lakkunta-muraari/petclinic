import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, Typography, Spacing, BorderRadius, Shadows } from '../src/constants/theme';
import { useAuthStore, useAppStore } from '../src/store';

export default function SettingsScreen() {
  const router = useRouter();
  const colors = useTheme();
  const { isDarkMode, toggleDarkMode } = useAppStore();
  const { user } = useAuthStore();
  
  const [pushNotifs, setPushNotifs] = useState(true);
  const [emailNotifs, setEmailNotifs] = useState(true);
  const [offlineMode, setOfflineMode] = useState(false);

  // Dynamic styles based on theme
  const dynamicStyles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: Spacing.base, borderBottomWidth: 1, borderBottomColor: colors.border },
    title: { fontSize: Typography.fontSize.lg, fontWeight: '700', color: colors.textPrimary },
    content: { padding: Spacing.base },
    section: { marginBottom: Spacing.xl },
    sectionTitle: { fontSize: Typography.fontSize.sm, fontWeight: '700', color: colors.textSecondary, textTransform: 'uppercase', marginBottom: Spacing.sm, paddingLeft: 4 },
    card: { backgroundColor: colors.surface, borderRadius: BorderRadius.xl, ...Shadows.sm },
    row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: Spacing.md },
    rowLeft: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
    iconBox: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
    label: { fontSize: Typography.fontSize.base, fontWeight: '500', color: colors.textPrimary },
    subtext: { fontSize: Typography.fontSize.xs, color: colors.textTertiary, marginTop: 2 },
    divider: { height: 1, backgroundColor: colors.border, marginLeft: 56 + Spacing.md, marginRight: Spacing.md },
    actionBtn: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: Spacing.md },
    actionText: { fontSize: Typography.fontSize.base, fontWeight: '500', color: colors.textPrimary },
  });

  return (
    <SafeAreaView style={dynamicStyles.container}>
      <View style={dynamicStyles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={dynamicStyles.title}>Settings</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={dynamicStyles.content}>
        
        <View style={dynamicStyles.section}>
          <Text style={dynamicStyles.sectionTitle}>Appearance</Text>
          <View style={dynamicStyles.card}>
            <View style={dynamicStyles.row}>
              <View style={dynamicStyles.rowLeft}>
                <View style={[dynamicStyles.iconBox, { backgroundColor: colors.primary + '15' }]}>
                  <Ionicons name={isDarkMode ? "moon" : "sunny"} size={20} color={colors.primary} />
                </View>
                <View>
                  <Text style={dynamicStyles.label}>Dark Mode</Text>
                  <Text style={dynamicStyles.subtext}>{isDarkMode ? 'Lunar theme' : 'Solar theme'}</Text>
                </View>
              </View>
              <Switch value={isDarkMode} onValueChange={toggleDarkMode} trackColor={{ true: colors.primary }} />
            </View>
          </View>
        </View>

        <View style={dynamicStyles.section}>
          <Text style={dynamicStyles.sectionTitle}>Notifications</Text>
          <View style={dynamicStyles.card}>
            <View style={dynamicStyles.row}>
              <View style={dynamicStyles.rowLeft}>
                <View style={[dynamicStyles.iconBox, { backgroundColor: colors.primary + '15' }]}>
                  <Ionicons name="notifications" size={20} color={colors.primary} />
                </View>
                <Text style={dynamicStyles.label}>Push Notifications</Text>
              </View>
              <Switch value={pushNotifs} onValueChange={setPushNotifs} trackColor={{ true: colors.primary }} />
            </View>
            <View style={dynamicStyles.divider} />
            <View style={dynamicStyles.row}>
              <View style={dynamicStyles.rowLeft}>
                <View style={[dynamicStyles.iconBox, { backgroundColor: colors.secondary + '15' }]}>
                  <Ionicons name="mail" size={20} color={colors.secondary} />
                </View>
                <Text style={dynamicStyles.label}>Email Notifications</Text>
              </View>
              <Switch value={emailNotifs} onValueChange={setEmailNotifs} trackColor={{ true: colors.primary }} />
            </View>
          </View>
        </View>

        <View style={dynamicStyles.section}>
          <Text style={dynamicStyles.sectionTitle}>App Preferences</Text>
          <View style={dynamicStyles.card}>
            <View style={dynamicStyles.row}>
              <View style={dynamicStyles.rowLeft}>
                <View style={[dynamicStyles.iconBox, { backgroundColor: colors.success + '15' }]}>
                  <Ionicons name="cloud-offline" size={20} color={colors.success} />
                </View>
                <View>
                  <Text style={dynamicStyles.label}>Offline Mode</Text>
                  <Text style={dynamicStyles.subtext}>Cache data for offline use</Text>
                </View>
              </View>
              <Switch value={offlineMode} onValueChange={setOfflineMode} trackColor={{ true: colors.primary }} />
            </View>
          </View>
        </View>

        <View style={dynamicStyles.section}>
          <Text style={dynamicStyles.sectionTitle}>Account Setup</Text>
          <View style={dynamicStyles.card}>
            <TouchableOpacity style={dynamicStyles.actionBtn}>
              <Text style={dynamicStyles.actionText}>Change Password</Text>
              <Ionicons name="chevron-forward" size={18} color={colors.textTertiary} />
            </TouchableOpacity>
            <View style={dynamicStyles.divider} />
            <TouchableOpacity style={dynamicStyles.actionBtn}>
              <Text style={[dynamicStyles.actionText, { color: colors.error }]}>Delete Account</Text>
            </TouchableOpacity>
          </View>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({});
