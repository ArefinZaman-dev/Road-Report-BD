import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, FlatList,
  TouchableOpacity, ActivityIndicator, RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getNotifications, markAllRead } from '../api/api';
import COLORS from '../constants/colors';

const DUMMY_NOTIFS = [
  { id: 1, type: 'resolved', title: 'Report Resolved! ✅', body: 'Your pothole report on Mirpur Road has been fixed by DNCC.', time: '2 mins ago', read: false },
  { id: 2, type: 'in_progress', title: 'In Progress 🔧', body: 'Waterlogging on Dhanmondi 27 is being worked on by the authority.', time: '1 hour ago', read: false },
  { id: 3, type: 'badge', title: 'Badge Earned! 🏆', body: 'You earned the "Road Warrior" badge for submitting 10 reports!', time: 'Yesterday', read: true },
  { id: 4, type: 'upvote', title: 'Your report got 20 upvotes 🔺', body: 'Community is backing your Gulshan Ave pavement report.', time: '2 days ago', read: true },
  { id: 5, type: 'resolved', title: 'Another report fixed! ✅', body: 'Road divider damage on Uttara Sec 7 is now resolved.', time: '3 days ago', read: true },
];

const TYPE_CONFIG = {
  resolved: { icon: 'checkmark-circle', color: COLORS.resolved, bg: COLORS.resolvedBg },
  in_progress: { icon: 'construct', color: COLORS.inProgress, bg: COLORS.inProgressBg },
  badge: { icon: 'trophy', color: COLORS.accent, bg: '#FEF3E2' },
  upvote: { icon: 'arrow-up-circle', color: COLORS.pending, bg: COLORS.pendingBg },
};

export default function NotificationsScreen() {
  const [notifs, setNotifs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => { fetchNotifs(); }, []);

  const fetchNotifs = async () => {
    try {
      const res = await getNotifications();
      setNotifs(res.data.notifications);
    } catch {
      setNotifs(DUMMY_NOTIFS);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleMarkAllRead = async () => {
    try { await markAllRead(); } catch {}
    setNotifs(prev => prev.map(n => ({ ...n, read: true })));
  };

  const unreadCount = notifs.filter(n => !n.read).length;

  const renderItem = ({ item }) => {
    const cfg = TYPE_CONFIG[item.type] || TYPE_CONFIG.badge;
    return (
      <View style={[styles.item, !item.read && styles.itemUnread]}>
        <View style={[styles.iconBox, { backgroundColor: cfg.bg }]}>
          <Ionicons name={cfg.icon} size={20} color={cfg.color} />
        </View>
        <View style={styles.itemContent}>
          <Text style={styles.itemTitle}>{item.title}</Text>
          <Text style={styles.itemBody}>{item.body}</Text>
          <Text style={styles.itemTime}>{item.time}</Text>
        </View>
        {!item.read && <View style={styles.unreadDot} />}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>🔔 Notifications</Text>
          {unreadCount > 0 && (
            <Text style={styles.headerSub}>{unreadCount} unread</Text>
          )}
        </View>
        {unreadCount > 0 && (
          <TouchableOpacity onPress={handleMarkAllRead}>
            <Text style={styles.markAll}>Mark all read</Text>
          </TouchableOpacity>
        )}
      </View>

      {loading ? (
        <ActivityIndicator style={{ marginTop: 40 }} size="large" color={COLORS.primary} />
      ) : (
        <FlatList
          data={notifs}
          keyExtractor={item => String(item.id)}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchNotifs(); }} tintColor={COLORS.primary} />}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Text style={{ fontSize: 40 }}>🔔</Text>
              <Text style={styles.emptyText}>No notifications yet</Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: COLORS.white, padding: 16, paddingTop: 52,
    borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  headerTitle: { fontSize: 20, fontWeight: '800', color: COLORS.text },
  headerSub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  markAll: { fontSize: 13, color: COLORS.primary, fontWeight: '600' },
  list: { padding: 12, gap: 8, paddingBottom: 20 },
  item: {
    backgroundColor: COLORS.white, borderRadius: 14, padding: 12,
    flexDirection: 'row', gap: 10, alignItems: 'flex-start',
  },
  itemUnread: { borderLeftWidth: 3, borderLeftColor: COLORS.primary },
  iconBox: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center', flexShrink: 0 },
  itemContent: { flex: 1 },
  itemTitle: { fontSize: 13, fontWeight: '700', color: COLORS.text },
  itemBody: { fontSize: 12, color: COLORS.textSecondary, marginTop: 3, lineHeight: 17 },
  itemTime: { fontSize: 10, color: COLORS.textTertiary, marginTop: 5 },
  unreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.primary, marginTop: 4 },
  emptyBox: { flex: 1, alignItems: 'center', paddingTop: 80, gap: 10 },
  emptyText: { fontSize: 15, fontWeight: '600', color: COLORS.textSecondary },
});
