import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, FlatList,
  TouchableOpacity, ActivityIndicator, RefreshControl, Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getMyReports, upvoteReport } from '../api/api';
import COLORS from '../constants/colors';
import { STATUS_FILTERS, getStatusConfig, normalizeStatus } from '../constants/statuses';

const CATEGORY_ICONS = {
  pothole: '🕳️', waterlogging: '🌊',
  broken_pavement: '🧱', road_divider: '🚧', other: '⚠️',
};

export default function MyReportsScreen() {
  const [reports, setReports] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => { fetchReports(); }, []);

  const fetchReports = async () => {
    try {
      const res = await getMyReports();
      setReports(res.data.reports || []);
    } catch {
      setReports([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleUpvote = async (id) => {
    if (!id) return;
    try {
      const response = await upvoteReport(id);
      setReports(prev => prev.map(r => r.id === id ? { ...r, upvotes: response.data.upvotes ?? r.upvotes + 1 } : r));
    } catch {}
  };

  const filtered = filter === 'all'
    ? reports
    : reports.filter(r => normalizeStatus(r.status) === filter);

  const countFor = (value) => (value === 'all' ? reports.length : reports.filter(r => normalizeStatus(r.status) === value).length);

  const renderItem = ({ item }) => {
    const normalizedStatus = normalizeStatus(item.status);
    const status = getStatusConfig(normalizedStatus);
    const canUpvote = ['approved', 'in_progress', 'resolved'].includes(normalizedStatus);
    const imageUrl = item.photo_url || item.photoUrl || '';
    return (
      <View style={styles.card}>
        <View style={styles.cardImageBox}>
          {imageUrl ? (
            <Image source={{ uri: imageUrl }} style={styles.cardImage} resizeMode="cover" />
          ) : (
            <Text style={{ fontSize: 24 }}>{CATEGORY_ICONS[item.category] || '⚠️'}</Text>
          )}
        </View>
        <View style={styles.cardInfo}>
          <Text style={styles.cardTitle}>{item.title}</Text>
          <Text style={styles.cardLoc}>📍 {item.location_name}</Text>
          {!!item.admin_note && <Text style={styles.adminNote}>Admin note: {item.admin_note}</Text>}
          <View style={styles.cardMeta}>
            <Text style={styles.cardDate}>🕐 {item.created_at}</Text>
            <TouchableOpacity
              style={[styles.upvoteBtn, !canUpvote && styles.upvoteDisabled]}
              onPress={() => canUpvote && handleUpvote(item.id)}
              disabled={!canUpvote}
            >
              <Ionicons name="arrow-up" size={12} color={canUpvote ? COLORS.primary : COLORS.textTertiary} />
              <Text style={[styles.upvoteText, !canUpvote && styles.upvoteDisabledText]}>{item.upvotes}</Text>
            </TouchableOpacity>
          </View>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: status.bg }]}>
          <Text style={[styles.statusText, { color: status.color }]}>{status.shortLabel}</Text>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>📋 My Reports</Text>
        <Text style={styles.headerSub}>Submitted reports remain pending until admin review.</Text>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={STATUS_FILTERS}
          keyExtractor={item => item.value}
          contentContainerStyle={styles.filterRow}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.chip, filter === item.value && styles.chipActive]}
              onPress={() => setFilter(item.value)}
            >
              <Text style={[styles.chipText, filter === item.value && styles.chipTextActive]}>
                {item.label} ({countFor(item.value)})
              </Text>
            </TouchableOpacity>
          )}
        />
      </View>

      {loading ? (
        <View style={styles.loadingBox}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={item => String(item.id)}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchReports(); }} tintColor={COLORS.primary} />}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Text style={{ fontSize: 40 }}>🛣️</Text>
              <Text style={styles.emptyText}>No reports found</Text>
              <Text style={styles.emptySub}>Tap the + button on the map to submit a road issue</Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { backgroundColor: COLORS.white, padding: 16, paddingTop: 52, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  headerTitle: { fontSize: 20, fontWeight: '800', color: COLORS.text, marginBottom: 4 },
  headerSub: { fontSize: 12, color: COLORS.textSecondary, marginBottom: 10 },
  filterRow: { gap: 6, paddingRight: 10 },
  chip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1.5, borderColor: COLORS.border, marginRight: 6 },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { fontSize: 11, fontWeight: '600', color: COLORS.textSecondary },
  chipTextActive: { color: COLORS.white },
  list: { padding: 12, gap: 8, paddingBottom: 20 },
  card: {
    backgroundColor: COLORS.white, borderRadius: 16, padding: 12,
    flexDirection: 'row', gap: 10, alignItems: 'flex-start',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05, shadowRadius: 6, elevation: 2,
  },
  cardImageBox: {
    width: 54, height: 54, borderRadius: 12,
    backgroundColor: COLORS.background, justifyContent: 'center', alignItems: 'center', overflow: 'hidden',
  },
  cardImage: { width: '100%', height: '100%' },
  cardInfo: { flex: 1 },
  cardTitle: { fontSize: 13, fontWeight: '700', color: COLORS.text },
  cardLoc: { fontSize: 11, color: COLORS.textSecondary, marginTop: 3 },
  adminNote: { fontSize: 10, color: COLORS.rejected, marginTop: 3, fontWeight: '600' },
  cardMeta: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 5 },
  cardDate: { fontSize: 10, color: COLORS.textTertiary },
  upvoteBtn: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  upvoteText: { fontSize: 11, color: COLORS.primary, fontWeight: '700' },
  upvoteDisabled: { opacity: 0.55 },
  upvoteDisabledText: { color: COLORS.textTertiary },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 20, alignSelf: 'flex-start' },
  statusText: { fontSize: 10, fontWeight: '700' },
  loadingBox: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyBox: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 80, gap: 10 },
  emptyText: { fontSize: 16, fontWeight: '700', color: COLORS.text },
  emptySub: { fontSize: 13, color: COLORS.textSecondary, textAlign: 'center', paddingHorizontal: 30 },
});
