import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, FlatList,
  ActivityIndicator, RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { getLeaderboard } from '../api/api';
import COLORS from '../constants/colors';

function Podium({ leaders }) {
  if (!leaders || leaders.length < 3) return null;

  const order = [leaders[1], leaders[0], leaders[2]];
  const heights = [80, 110, 60];
  const colors = ['#C0C0C0', COLORS.accent, '#CD7F32'];
  const ranks = ['🥈', '🥇', '🥉'];
  const sizes = [44, 54, 40];

  return (
    <View style={pod.container}>
      {order.map((leader, index) => (
        <View key={leader.id || leader.rank} style={pod.column}>
          <Text style={pod.badge}>{ranks[index]}</Text>
          <View style={[pod.avatar, { width: sizes[index], height: sizes[index], borderColor: colors[index] }]}>
            <Text style={{ fontSize: sizes[index] * 0.35, fontWeight: '800' }}>
              {leader.name ? leader.name.slice(0, 2).toUpperCase() : 'U'}
            </Text>
          </View>
          <Text style={pod.name} numberOfLines={1}>{leader.name}</Text>
          <Text style={pod.pts}>{leader.points} pts</Text>
          <View style={[pod.bar, { height: heights[index], backgroundColor: colors[index] }]} />
        </View>
      ))}
    </View>
  );
}

const pod = StyleSheet.create({
  container: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', paddingHorizontal: 20, paddingTop: 16 },
  column: { flex: 1, alignItems: 'center' },
  badge: { fontSize: 20, marginBottom: 4 },
  avatar: { borderRadius: 30, backgroundColor: 'rgba(255,255,255,0.2)', borderWidth: 2, justifyContent: 'center', alignItems: 'center', marginBottom: 4 },
  name: { fontSize: 10, fontWeight: '700', color: COLORS.white, textAlign: 'center', marginBottom: 2 },
  pts: { fontSize: 9, color: 'rgba(255,255,255,0.7)', marginBottom: 4 },
  bar: { width: '80%', borderTopLeftRadius: 6, borderTopRightRadius: 6 },
});

export default function LeaderboardScreen() {
  const [leaders, setLeaders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => { fetchLeaders(); }, []);

  const fetchLeaders = async () => {
    try {
      const response = await getLeaderboard();
      setLeaders(response.data.leaderboard || []);
    } catch {
      setLeaders([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const renderRow = ({ item }) => (
    <View style={[styles.row, item.isUser && styles.rowUser]}>
      <Text style={[styles.rank, item.rank <= 3 && styles.topRank]}>#{item.rank}</Text>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{item.name ? item.name.slice(0, 1).toUpperCase() : 'U'}</Text>
      </View>
      <View style={styles.userInfo}>
        <Text style={[styles.name, item.isUser && styles.currentUserName]}>{item.name}</Text>
        <Text style={styles.sub}>{item.reports} report{item.reports === 1 ? '' : 's'} · {item.approved_reports || 0} approved</Text>
      </View>
      <Text style={styles.itemBadge}>{item.badge || '👍'}</Text>
      <Text style={[styles.pts, item.isUser && styles.currentUserPoints]}>{item.points} pts</Text>
    </View>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyBox}>
      <Text style={styles.emptyIcon}>🏆</Text>
      <Text style={styles.emptyTitle}>No leaderboard data yet</Text>
      <Text style={styles.emptyText}>Approved reports and upvotes will appear here.</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <LinearGradient colors={[COLORS.primaryDark, COLORS.primary]} style={styles.header}>
        <Text style={styles.headerTitle}>🏆 Leaderboard</Text>
        <Text style={styles.headerSub}>Top verified road reporters</Text>
        {leaders.length >= 3 && <Podium leaders={leaders.slice(0, 3)} />}
      </LinearGradient>

      {loading ? (
        <ActivityIndicator style={styles.loader} size="large" color={COLORS.primary} />
      ) : (
        <FlatList
          data={leaders}
          keyExtractor={(item) => String(item.id || item.rank)}
          renderItem={renderRow}
          contentContainerStyle={[styles.list, leaders.length === 0 && styles.emptyList]}
          ListEmptyComponent={renderEmptyState}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchLeaders(); }} tintColor={COLORS.primary} />}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { paddingTop: 52, paddingBottom: 18 },
  headerTitle: { fontSize: 22, fontWeight: '800', color: COLORS.white, textAlign: 'center' },
  headerSub: { fontSize: 13, color: 'rgba(255,255,255,0.7)', textAlign: 'center', marginTop: 4 },
  loader: { marginTop: 30 },
  list: { padding: 12, paddingBottom: 20 },
  emptyList: { flexGrow: 1, justifyContent: 'center' },
  row: {
    backgroundColor: COLORS.white,
    borderRadius: 14,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    shadowColor: COLORS.black,
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  rowUser: { borderWidth: 2, borderColor: COLORS.primary },
  rank: { fontSize: 12, fontWeight: '800', color: COLORS.textSecondary, width: 30 },
  topRank: { color: COLORS.accent },
  avatar: { width: 38, height: 38, borderRadius: 19, backgroundColor: COLORS.background, justifyContent: 'center', alignItems: 'center', marginRight: 10 },
  avatarText: { fontSize: 15, fontWeight: '800', color: COLORS.primary },
  userInfo: { flex: 1 },
  name: { fontSize: 13, fontWeight: '700', color: COLORS.text },
  currentUserName: { color: COLORS.primary },
  sub: { fontSize: 10, color: COLORS.textTertiary, marginTop: 2 },
  itemBadge: { fontSize: 16, marginRight: 8 },
  pts: { fontSize: 12, fontWeight: '800', color: COLORS.textSecondary },
  currentUserPoints: { color: COLORS.primary },
  emptyBox: { alignItems: 'center', paddingHorizontal: 30 },
  emptyIcon: { fontSize: 42, marginBottom: 10 },
  emptyTitle: { fontSize: 16, fontWeight: '800', color: COLORS.text, marginBottom: 6 },
  emptyText: { fontSize: 13, color: COLORS.textSecondary, textAlign: 'center' },
});
