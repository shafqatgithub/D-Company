import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';

export default function BrandLogo({ size = 72 }) {
  return (
    <View style={[styles.logo, { width: size, height: size, borderRadius: size / 2 }]}> 
      <Text style={[styles.d, { fontSize: size * 0.42 }]}>D</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  logo: {
    backgroundColor: colors.green,
    borderWidth: 3,
    borderColor: colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 18,
    elevation: 8,
  },
  d: { color: colors.gold, fontWeight: '900', letterSpacing: 1 },
});
