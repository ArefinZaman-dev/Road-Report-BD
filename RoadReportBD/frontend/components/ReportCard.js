import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import COLORS from '../constants/colors';
import { getStatusConfig, normalizeStatus } from '../constants/statuses';

const CATEGORY_ICONS = {
  pothole: '🕳️',
  waterlogging: '🌊',
  broken_pavement: '🧱',
  road_divider: '🚧',
  other: '⚠️',
};

export default function ReportCard({ report, onUpvote }) {
  const normalizedStatus = normalizeStatus(report.status);
  const status = getStatusConfig(normalizedStatus);
  const canUpvote = ['approved', 'in_progress', 'resolved'].includes(normalizedStatus);
  const imageUrl = report.photo_url || report.photoUrl || '';

  return (
    <View style={styles.card}>
      <View style={styles.imageBox}>
        {imageUrl ? (
          <Image source={{ uri: imageUrl }} style={styles.reportImage} resizeMode="cover" />
        ) : (
          <Text style={styles.icon}>{CATEGORY_ICONS[report.category] || '⚠️'}</Text>
        )}
      </View>

      <View style={styles.info}>
        <Text style={styles.title}>{report.title}</Text>
        <Text style={styles.location}>📍 {report.location_name}</Text>
        <View style={styles.metaRow}>
          <Text style={styles.date}>🕐 {report.created_at}</Text>
          <TouchableOpacity
            style={[styles.upvoteBtn, !canUpvote && styles.upvoteDisabled]}
            onPress={() => canUpvote && onUpvote && onUpvote(report.id)}
            disabled={!canUpvote}
          >
            <Ionicons name="arrow-up" size={12} color={canUpvote ? COLORS.primary : COLORS.textTertiary} />
            <Text style={[styles.upvoteText, !canUpvote && styles.upvoteDisabledText]}>{report.upvotes}</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={[styles.badge, { backgroundColor: status.bg }]}>
        <Text style={[styles.badgeText, { color: status.color }]}>{status.shortLabel}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 12,
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  imageBox: {
    width: 54,
    height: 54,
    borderRadius: 12,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  reportImage: { width: '100%', height: '100%' },
  icon: { fontSize: 24 },
  info: { flex: 1 },
  title: { fontSize: 13, fontWeight: '700', color: COLORS.text },
  location: { fontSize: 11, color: COLORS.textSecondary, marginTop: 3 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 5 },
  date: { fontSize: 10, color: COLORS.textTertiary },
  upvoteBtn: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  upvoteText: { fontSize: 11, color: COLORS.primary, fontWeight: '700' },
  upvoteDisabled: { opacity: 0.55 },
  upvoteDisabledText: { color: COLORS.textTertiary },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  badgeText: { fontSize: 10, fontWeight: '700' },
});
