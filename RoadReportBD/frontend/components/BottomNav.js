import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import COLORS from '../constants/colors';

const TABS = [
  { name: 'Map', activeIcon: 'map', inactiveIcon: 'map-outline', screen: 'Map' },
  { name: 'Reports', activeIcon: 'document-text', inactiveIcon: 'document-text-outline', screen: 'Reports' },
  { name: 'Leaderboard', activeIcon: 'trophy', inactiveIcon: 'trophy-outline', screen: 'Leaderboard' },
  { name: 'Notifications', activeIcon: 'notifications', inactiveIcon: 'notifications-outline', screen: 'Notifications' },
  { name: 'Profile', activeIcon: 'person', inactiveIcon: 'person-outline', screen: 'Profile' },
];

export default function BottomNav({ activeTab, onTabPress }) {
  return (
    <View style={styles.container}>
      {TABS.map((tab) => {
        const isActive = activeTab === tab.name;
        return (
          <TouchableOpacity
            key={tab.name}
            style={styles.tab}
            onPress={() => onTabPress(tab.screen)}
          >
            <Ionicons
              name={isActive ? tab.activeIcon : tab.inactiveIcon}
              size={22}
              color={isActive ? COLORS.primary : COLORS.textTertiary}
            />
            <Text style={[styles.label, isActive && styles.labelActive]}>
              {tab.name}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingBottom: 6,
    paddingTop: 6,
    height: 60,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  label: {
    fontSize: 10,
    fontWeight: '500',
    color: COLORS.textTertiary,
  },
  labelActive: {
    color: COLORS.primary,
    fontWeight: '700',
  },
});
