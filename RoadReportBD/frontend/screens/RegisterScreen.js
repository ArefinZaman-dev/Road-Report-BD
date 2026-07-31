import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TextInput,
  TouchableOpacity, Alert, ActivityIndicator,
  KeyboardAvoidingView, Platform, ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as SecureStore from 'expo-secure-store';
import { registerUser } from '../api/api';
import COLORS from '../constants/colors';

export default function RegisterScreen({ navigation }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedPhone = phone.trim();

    if (!trimmedName || !trimmedEmail || !trimmedPhone || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(trimmedEmail)) {
      Alert.alert('Error', 'Please enter a valid email address');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters');
      return;
    }
    try {
      setLoading(true);
      const res = await registerUser({ name: trimmedName, email: trimmedEmail, phone: trimmedPhone, password });
      await SecureStore.setItemAsync('userToken', res.data.token);
      await SecureStore.setItemAsync('userData', JSON.stringify(res.data.user));
      navigation.replace('Main');
    } catch (err) {
      Alert.alert('Registration Failed', err.response?.data?.message || 'Unable to register. Please check your details and backend connection.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color={COLORS.white} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Create Account</Text>
          <View style={{ width: 24 }} />
        </View>

        <View style={styles.form}>
          <Text style={styles.formTitle}>Join RoadReport BD 🛣️</Text>
          <Text style={styles.formSub}>Help improve roads across Bangladesh</Text>

          {[
            { label: 'Full Name', icon: 'person-outline', value: name, setter: setName, placeholder: 'Shaikh Arefin Zaman', type: 'default' },
            { label: 'Email', icon: 'mail-outline', value: email, setter: setEmail, placeholder: 'your@email.com', type: 'email-address' },
            { label: 'Phone', icon: 'call-outline', value: phone, setter: setPhone, placeholder: '+880 1X XXX XXX', type: 'phone-pad' },
            { label: 'Password', icon: 'lock-closed-outline', value: password, setter: setPassword, placeholder: 'Min 6 characters', type: 'default', secure: true },
          ].map((field) => (
            <View key={field.label}>
              <Text style={styles.label}>{field.label}</Text>
              <View style={styles.inputRow}>
                <Ionicons name={field.icon} size={18} color={COLORS.textTertiary} />
                <TextInput
                  style={styles.input}
                  placeholder={field.placeholder}
                  placeholderTextColor={COLORS.textTertiary}
                  value={field.value}
                  onChangeText={field.setter}
                  keyboardType={field.type}
                  secureTextEntry={field.secure}
                  autoCapitalize={field.type === 'email-address' ? 'none' : 'words'}
                />
              </View>
            </View>
          ))}

          <TouchableOpacity
            style={[styles.registerBtn, loading && { opacity: 0.7 }]}
            onPress={handleRegister}
            disabled={loading}
          >
            {loading
              ? <ActivityIndicator color={COLORS.white} />
              : <Text style={styles.registerBtnText}>Create Account →</Text>
            }
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text style={styles.loginText}>
              Already have an account?{' '}
              <Text style={{ color: COLORS.primary, fontWeight: '700' }}>Sign In</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.primary },
  scroll: { flexGrow: 1 },
  header: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', padding: 20, paddingTop: 52,
  },
  headerTitle: { fontSize: 18, fontWeight: '800', color: COLORS.white },
  form: {
    flex: 1, backgroundColor: COLORS.background,
    borderTopLeftRadius: 28, borderTopRightRadius: 28,
    padding: 24, gap: 12, marginTop: 8,
  },
  formTitle: { fontSize: 22, fontWeight: '800', color: COLORS.text },
  formSub: { fontSize: 13, color: COLORS.textSecondary, marginTop: -6 },
  label: { fontSize: 11, fontWeight: '700', color: COLORS.textSecondary, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 6 },
  inputRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: COLORS.white, borderRadius: 12,
    borderWidth: 1.5, borderColor: COLORS.border, paddingHorizontal: 14, paddingVertical: 13,
  },
  input: { flex: 1, fontSize: 14, color: COLORS.text },
  registerBtn: {
    backgroundColor: COLORS.primary, borderRadius: 14,
    paddingVertical: 16, alignItems: 'center', marginTop: 8,
  },
  registerBtnText: { color: COLORS.white, fontSize: 16, fontWeight: '800' },
  loginText: { fontSize: 13, color: COLORS.textSecondary, textAlign: 'center' },
});
