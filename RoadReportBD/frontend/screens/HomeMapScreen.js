import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  ActivityIndicator, TextInput, Alert,
} from 'react-native';
import MapView, { Marker, Callout } from 'react-native-maps';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import { getAllReports } from '../api/api';
import COLORS from '../constants/colors';
import { getStatusConfig } from '../constants/statuses';

const PIN_COLORS = {
  approved: COLORS.approved,
  in_progress: COLORS.inProgress,
  resolved: COLORS.resolved,
};

const CATEGORY_ICONS = {
  pothole: '🕳️',
  waterlogging: '🌊',
  broken_pavement: '🧱',
  road_divider: '🚧',
  other: '⚠️',
};


export default function HomeMapScreen({ navigation }) {
  const mapRef = useRef(null);
  const [reports, setReports] = useState([]);
  const [userLocation, setUserLocation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const [region, setRegion] = useState({
    latitude: 23.8103,
    longitude: 90.4125,
    latitudeDelta: 0.05,
    longitudeDelta: 0.05,
  });

  useEffect(() => {
    getLocation();
    fetchReports();
  }, []);

  const filteredReports = useMemo(() => {
    const term = search.trim().toLowerCase();
    const validReports = reports.filter((report) => Number.isFinite(Number(report.latitude)) && Number.isFinite(Number(report.longitude)));
    if (!term) return validReports;
    return validReports.filter((report) =>
      `${report.title} ${report.location_name} ${report.category} ${report.status}`.toLowerCase().includes(term)
    );
  }, [reports, search]);

  const getLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;
      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      setUserLocation(loc.coords);
      setRegion({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
        latitudeDelta: 0.02,
        longitudeDelta: 0.02,
      });
    } catch {
      // Keep Dhaka as default if GPS is unavailable.
    }
  };

  const fetchReports = async () => {
    try {
      setLoading(true);
      const res = await getAllReports();
      setReports(res.data.reports || []);
    } catch {
      setReports([]);
    } finally {
      setLoading(false);
    }
  };

  const goToUserLocation = () => {
    if (!userLocation) {
      Alert.alert('Location unavailable', 'Please enable location permission and try again.');
      return;
    }
    mapRef.current?.animateToRegion({
      latitude: userLocation.latitude,
      longitude: userLocation.longitude,
      latitudeDelta: 0.01,
      longitudeDelta: 0.01,
    }, 800);
  };

  return (
    <View style={styles.container}>
      <View style={styles.searchBar}>
        <Ionicons name="search" size={18} color={COLORS.textTertiary} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search reports by location, category, or status..."
          placeholderTextColor={COLORS.textTertiary}
          value={search}
          onChangeText={setSearch}
          returnKeyType="search"
        />
      </View>

      {loading ? (
        <View style={styles.loadingBox}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Loading reports...</Text>
        </View>
      ) : (
        <MapView
          ref={mapRef}
          style={styles.map}
          region={region}
          showsUserLocation
          showsMyLocationButton={false}
        >
          {filteredReports.map((report) => {
            const statusConfig = getStatusConfig(report.status);
            const statusColor = PIN_COLORS[report.status] || statusConfig.color;
            return (
              <Marker
                key={String(report.id)}
                coordinate={{ latitude: Number(report.latitude), longitude: Number(report.longitude) }}
                pinColor={statusColor}
              >
                <Callout style={styles.callout}>
                  <Text style={styles.calloutIcon}>{CATEGORY_ICONS[report.category] || '⚠️'}</Text>
                  <Text style={styles.calloutTitle}>{report.title}</Text>
                  <Text style={styles.calloutLoc}>📍 {report.location_name}</Text>
                  <Text style={styles.calloutUpvote}>🔺 {report.upvotes} upvotes</Text>
                  <View style={[styles.calloutBadge, { backgroundColor: `${statusColor}22` }]}>
                    <Text style={[styles.calloutStatus, { color: statusColor }]}>
                      {statusConfig.shortLabel.toUpperCase()}
                    </Text>
                  </View>
                </Callout>
              </Marker>
            );
          })}
        </MapView>
      )}

      <View style={styles.legend}>
        {[
          { label: 'Approved', color: COLORS.approved },
          { label: 'In Progress', color: COLORS.inProgress },
          { label: 'Resolved', color: COLORS.resolved },
        ].map((item) => (
          <View key={item.label} style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: item.color }]} />
            <Text style={styles.legendText}>{item.label}</Text>
          </View>
        ))}
      </View>

      <TouchableOpacity style={styles.locationBtn} onPress={goToUserLocation}>
        <Ionicons name="locate" size={22} color={COLORS.white} />
      </TouchableOpacity>

      <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate('ReportForm')}>
        <Ionicons name="add" size={28} color={COLORS.white} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },
  searchBar: {
    position: 'absolute', top: 52, left: 16, right: 16, zIndex: 10,
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: COLORS.white, borderRadius: 30,
    paddingHorizontal: 16, paddingVertical: 12,
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12, shadowRadius: 8, elevation: 6,
  },
  searchInput: { flex: 1, fontSize: 14, color: COLORS.text },
  loadingBox: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12 },
  loadingText: { fontSize: 14, color: COLORS.textSecondary },
  legend: {
    position: 'absolute', bottom: 100, left: 16,
    backgroundColor: COLORS.white, borderRadius: 12, padding: 10,
    gap: 5, shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08, shadowRadius: 6, elevation: 4,
  },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendText: { fontSize: 11, color: COLORS.textSecondary, fontWeight: '500' },
  locationBtn: {
    position: 'absolute', bottom: 160, right: 16,
    width: 46, height: 46, borderRadius: 14,
    backgroundColor: COLORS.primaryLight,
    justifyContent: 'center', alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2, shadowRadius: 8, elevation: 6,
  },
  fab: {
    position: 'absolute', bottom: 100, right: 16,
    width: 58, height: 58, borderRadius: 18,
    backgroundColor: COLORS.primary,
    justifyContent: 'center', alignItems: 'center',
    shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4, shadowRadius: 12, elevation: 8,
  },
  callout: { width: 175, padding: 8 },
  calloutIcon: { fontSize: 20, textAlign: 'center' },
  calloutTitle: { fontSize: 13, fontWeight: '700', color: COLORS.text, textAlign: 'center' },
  calloutLoc: { fontSize: 11, color: COLORS.textSecondary, textAlign: 'center' },
  calloutUpvote: { fontSize: 11, color: COLORS.textSecondary, textAlign: 'center' },
  calloutBadge: { borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3, marginTop: 3 },
  calloutStatus: { fontSize: 10, fontWeight: '700', textAlign: 'center' },
});
