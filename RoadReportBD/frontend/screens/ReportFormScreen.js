import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  TextInput, Image, Alert, ActivityIndicator,
  ScrollView, KeyboardAvoidingView, Platform,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import * as SecureStore from 'expo-secure-store';
import { submitReport } from '../api/api';
import COLORS from '../constants/colors';

const CATEGORIES = [
  { key: 'pothole', label: 'Pothole', icon: '🕳️' },
  { key: 'waterlogging', label: 'Waterlogging', icon: '🌊' },
  { key: 'broken_pavement', label: 'Broken Pavement', icon: '🧱' },
  { key: 'road_divider', label: 'Road Divider', icon: '🚧' },
  { key: 'other', label: 'Other', icon: '⚠️' },
];

function getImageName(uri) {
  const filename = uri?.split('/').pop() || 'report.jpg';
  return filename.includes('.') ? filename : `${filename}.jpg`;
}

export default function ReportFormScreen({ navigation }) {
  const [photo, setPhoto] = useState(null);
  const [category, setCategory] = useState('pothole');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState(null);
  const [locationName, setLocationName] = useState('Detecting location...');
  const [loading, setLoading] = useState(false);

  useEffect(() => { getLocation(); }, []);

  const getLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setLocationName('Location permission denied');
        return;
      }
      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      setLocation(loc.coords);

      const addr = await Location.reverseGeocodeAsync(loc.coords);
      if (addr.length > 0) {
        const a = addr[0];
        const readable = [a.street, a.district, a.city || a.region || 'Dhaka'].filter(Boolean).join(', ');
        setLocationName(readable || 'Current GPS location');
      } else {
        setLocationName('Current GPS location');
      }
    } catch {
      setLocationName('Unable to detect location');
    }
  };

  const pickImage = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (permission.status !== 'granted') {
      Alert.alert('Permission required', 'Camera permission is needed to take road damage photos.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });
    if (!result.canceled && result.assets?.[0]) setPhoto(result.assets[0]);
  };

  const pickFromGallery = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (permission.status !== 'granted') {
      Alert.alert('Permission required', 'Photo library permission is needed to select an image.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });
    if (!result.canceled && result.assets?.[0]) setPhoto(result.assets[0]);
  };

  const handleSubmit = async () => {
    const token = await SecureStore.getItemAsync('userToken');
    if (!token) {
      Alert.alert('Sign in required', 'Please sign in before submitting a report.', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Sign In', onPress: () => navigation.navigate('Login') },
      ]);
      return;
    }
    if (!photo?.uri) { Alert.alert('Required', 'Please take or select a photo of the road damage'); return; }
    if (!location) { Alert.alert('Required', 'Location is needed. Please enable GPS and refresh location.'); return; }

    try {
      setLoading(true);
      const formData = new FormData();
      formData.append('photo', {
        uri: photo.uri,
        type: photo.mimeType || 'image/jpeg',
        name: photo.fileName || getImageName(photo.uri),
      });
      formData.append('category', category);
      formData.append('description', description.trim());
      formData.append('latitude', String(location.latitude));
      formData.append('longitude', String(location.longitude));
      formData.append('location_name', locationName || 'Current GPS location');

      await submitReport(formData);
      Alert.alert('Submitted for Review', 'Your report has been submitted and is now pending admin verification.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (err) {
      Alert.alert('Error', err.response?.data?.message || 'Failed to submit report. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📸 Photo Evidence</Text>
          {photo?.uri ? (
            <View style={styles.photoPreview}>
              <Image source={{ uri: photo.uri }} style={styles.photo} />
              <TouchableOpacity style={styles.retakeBtn} onPress={pickImage}>
                <Ionicons name="camera" size={16} color={COLORS.white} />
                <Text style={styles.retakeText}>Retake</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.photoRow}>
              <TouchableOpacity style={styles.photoBtn} onPress={pickImage}>
                <Ionicons name="camera" size={28} color={COLORS.primary} />
                <Text style={styles.photoBtnText}>Take Photo</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.photoBtn} onPress={pickFromGallery}>
                <Ionicons name="images" size={28} color={COLORS.primaryLight} />
                <Text style={styles.photoBtnText}>Gallery</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🚨 Damage Category</Text>
          <View style={styles.catGrid}>
            {CATEGORIES.map((cat) => (
              <TouchableOpacity
                key={cat.key}
                style={[styles.catItem, category === cat.key && styles.catItemSelected]}
                onPress={() => setCategory(cat.key)}
              >
                <Text style={styles.catIcon}>{cat.icon}</Text>
                <Text style={[styles.catLabel, category === cat.key && styles.catLabelSelected]}>
                  {cat.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📍 Location</Text>
          <View style={styles.locationBox}>
            <Ionicons name="location" size={20} color={COLORS.primary} />
            <View style={{ flex: 1 }}>
              <Text style={styles.locationName}>{locationName}</Text>
              {location && (
                <Text style={styles.locationCoords}>
                  {location.latitude.toFixed(4)}, {location.longitude.toFixed(4)} · GPS Active
                </Text>
              )}
            </View>
            <TouchableOpacity onPress={getLocation}>
              <Ionicons name="refresh" size={18} color={COLORS.textTertiary} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📝 Description (Optional)</Text>
          <TextInput
            style={styles.descInput}
            placeholder="Describe the road damage in detail..."
            placeholderTextColor={COLORS.textTertiary}
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={3}
            textAlignVertical="top"
            maxLength={1000}
          />
        </View>

        <TouchableOpacity
          style={[styles.submitBtn, loading && { opacity: 0.7 }]}
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading
            ? <ActivityIndicator color={COLORS.white} />
            : <>
                <Ionicons name="send" size={20} color={COLORS.white} />
                <Text style={styles.submitText}>Submit Report</Text>
              </>}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scroll: { padding: 16, gap: 14, paddingBottom: 30 },
  section: { backgroundColor: COLORS.white, borderRadius: 16, padding: 14, gap: 10 },
  sectionTitle: { fontSize: 13, fontWeight: '700', color: COLORS.text },
  photoRow: { flexDirection: 'row', gap: 10 },
  photoBtn: {
    flex: 1, borderRadius: 14, borderWidth: 2, borderColor: COLORS.border,
    borderStyle: 'dashed', paddingVertical: 24,
    alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: COLORS.background,
  },
  photoBtnText: { fontSize: 12, color: COLORS.textSecondary, fontWeight: '600' },
  photoPreview: { borderRadius: 12, overflow: 'hidden', position: 'relative' },
  photo: { width: '100%', height: 180, borderRadius: 12 },
  retakeBtn: {
    position: 'absolute', bottom: 10, right: 10,
    backgroundColor: 'rgba(0,0,0,0.6)', borderRadius: 20,
    flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 6,
  },
  retakeText: { color: COLORS.white, fontSize: 12, fontWeight: '600' },
  catGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  catItem: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10,
    borderWidth: 1.5, borderColor: COLORS.border, backgroundColor: COLORS.background,
  },
  catItemSelected: { borderColor: COLORS.primary, backgroundColor: COLORS.resolvedBg },
  catIcon: { fontSize: 16 },
  catLabel: { fontSize: 12, color: COLORS.textSecondary, fontWeight: '500' },
  catLabelSelected: { color: COLORS.primary, fontWeight: '700' },
  locationBox: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: COLORS.background, borderRadius: 12,
    padding: 12, borderWidth: 1.5, borderColor: COLORS.border,
  },
  locationName: { fontSize: 13, color: COLORS.text, fontWeight: '500' },
  locationCoords: { fontSize: 11, color: COLORS.primary, marginTop: 2, fontWeight: '600' },
  descInput: {
    backgroundColor: COLORS.background, borderRadius: 12,
    borderWidth: 1.5, borderColor: COLORS.border,
    padding: 12, fontSize: 14, color: COLORS.text, minHeight: 80,
  },
  submitBtn: {
    backgroundColor: COLORS.primary, borderRadius: 16,
    paddingVertical: 16, flexDirection: 'row',
    alignItems: 'center', justifyContent: 'center', gap: 10,
  },
  submitText: { color: COLORS.white, fontSize: 16, fontWeight: '800' },
});
