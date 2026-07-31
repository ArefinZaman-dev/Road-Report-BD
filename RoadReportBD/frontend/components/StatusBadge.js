import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { getStatusConfig } from '../constants/statuses';

// size: 'sm' | 'md' | 'lg'
export default function StatusBadge({ status, size = 'md' }) {
  const cfg = getStatusConfig(status);
  const fontSizes = { sm: 9, md: 11, lg: 13 };
  const paddings = { sm: [2, 6], md: [4, 10], lg: [6, 14] };

  return (
    <View style={[
      styles.badge,
      { backgroundColor: cfg.bg },
      { paddingVertical: paddings[size][0], paddingHorizontal: paddings[size][1] },
    ]}>
      <Text style={[styles.text, { color: cfg.color, fontSize: fontSizes[size] }]}>
        {cfg.label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { borderRadius: 20, alignSelf: 'flex-start' },
  text: { fontWeight: '700' },
});
