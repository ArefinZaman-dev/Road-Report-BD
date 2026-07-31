import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as SecureStore from 'expo-secure-store';
import { getProfile } from '../api/api';
import COLORS from '../constants/colors';

const BADGES = [
  { icon: '🌱', name: 'Starter', desc: '1st report' },
  { icon: '⚡', name: 'Active', desc: '5 reports' },
  { icon: '🛣️', name: 'Road Hero', desc: '10 reports' },
  { icon: '🏆', name: 'Legend', desc: '50 reports' },
];

const DEFAULT_USER = {
  name: 'Road Reporter',
  email: 'Sign in to sync profile',
  points: 0,
  total_reports: 0,
  upvotes_received: 0,
  badges: [],
};

export default function ProfileScreen({ navigation }) {
  const [user, setUser] = useState(DEFAULT_USER);

  useEffect(() => { fetchProfile(); }, []);

  const fetchProfile = async () => {
    try {
      const res = await getProfile();
      setUser(res.data.user || DEFAULT_USER);
    } catch {
      try {
        const stored = await SecureStore.getItemAsync('userData');
        if (stored) setUser(JSON.parse(stored));
      } catch {
        setUser(DEFAULT_USER);
      }
    }
  };

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out', style: 'destructive',
        onPress: async () => {
          await SecureStore.deleteItemAsync('userToken');
          await SecureStore.deleteItemAsync('userData');
          navigation.replace('Splash');
        },
      },
    ]);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 30 }}>
      <LinearGradient colors={[COLORS.primaryDark, COLORS.primary]} style={styles.hero}>
        <View style={styles.avatar}>
          <Ionicons name="person" size={32} color={COLORS.white} />
        </View>
        <Text style={styles.name}>{user.name}</Text>
        <Text style={styles.email}>{user.email}</Text>
        <View style={styles.statsRow}>
          {[
            { label: 'Reports', value: user.total_reports || 0 },
            { label: 'Points', value: user.points || 0 },
            { label: 'Upvotes', value: user.upvotes_received || 0 },
          ].map((s) => (
            <View key={s.label} style={styles.stat}>
              <Text style={styles.statNum}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>
      </LinearGradient>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🏅 Badges Earned</Text>
        <View style={styles.badgesRow}>
          {BADGES.map((badge) => {
            const earned = (user.badges || []).includes(badge.name);
            return (
              <View key={badge.name} style={[styles.badgeItem, !earned && styles.badgeItemLocked]}>
                <Text style={[styles.badgeIcon, !earned && { opacity: 0.3 }]}>{badge.icon}</Text>
                <Text style={[styles.badgeName, !earned && { color: COLORS.textTertiary }]}>{badge.name}</Text>
                <Text style={styles.badgeDesc}>{badge.desc}</Text>
              </View>
            );
          })}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>⚙️ Settings</Text>
        {[
          { icon: 'document-text-outline', label: 'My Reports', onPress: () => navigation.navigate('Reports') },
          { icon: 'notifications-outline', label: 'Notifications', onPress: () => navigation.navigate('Notifications') },
          { icon: 'shield-checkmark-outline', label: 'Privacy Policy', onPress: () => Alert.alert('Privacy', 'User data is stored securely on the device and in MongoDB for app features.') },
          { icon: 'information-circle-outline', label: 'About RoadReport BD', onPress: () => Alert.alert('RoadReport BD', 'A civic reporting app for road damage, GPS evidence, status updates, points, and badges.') },
        ].map((item) => (
          <TouchableOpacity key={item.label} style={styles.menuItem} onPress={item.onPress}>
            <View style={styles.menuIconBox}>
              <Ionicons name={item.icon} size={18} color={COLORS.primary} />
            </View>
            <Text style={styles.menuLabel}>{item.label}</Text>
            <Ionicons name="chevron-forward" size={16} color={COLORS.textTertiary} />
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
        <Ionicons name="log-out-outline" size={18} color={COLORS.pending} />
        <Text style={styles.logoutText}>Sign Out</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  hero: { paddingTop: 60, paddingBottom: 24, alignItems: 'center', gap: 6 },
  avatar: {
    width: 70, height: 70, borderRadius: 35,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderWidth: 2.5, borderColor: 'rgba(255,255,255,0.5)',
    justifyContent: 'center', alignItems: 'center', marginBottom: 6,
  },
  name: { fontSize: 20, fontWeight: '800', color: COLORS.white },
  email: { fontSize: 12, color: 'rgba(255,255,255,0.7)' },
  statsRow: { flexDirection: 'row', gap: 32, marginTop: 12 },
  stat: { alignItems: 'center' },
  statNum: { fontSize: 20, fontWeight: '800', color: COLORS.white },
  statLabel: { fontSize: 11, color: 'rgba(255,255,255,0.7)', marginTop: 2 },
  section: { backgroundColor: COLORS.white, margin: 12, borderRadius: 18, padding: 16, gap: 12 },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  badgesRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  badgeItem: {
    backgroundColor: COLORS.background, borderRadius: 12,
    padding: 10, alignItems: 'center', gap: 4, minWidth: 70,
  },
  badgeItemLocked: { opacity: 0.6 },
  badgeIcon: { fontSize: 24 },
  badgeName: { fontSize: 10, fontWeight: '700', color: COLORS.text },
  badgeDesc: { fontSize: 9, color: COLORS.textTertiary },
  menuItem: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  menuIconBox: {
    width: 34, height: 34, borderRadius: 10,
    backgroundColor: COLORS.resolvedBg, justifyContent: 'center', alignItems: 'center',
  },
  menuLabel: { flex: 1, fontSize: 14, color: COLORS.text, fontWeight: '500' },
  logoutBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    margin: 12, padding: 15, borderRadius: 16,
    backgroundColor: COLORS.pendingBg,
  },
  logoutText: { fontSize: 15, fontWeight: '700', color: COLORS.pending },
});
