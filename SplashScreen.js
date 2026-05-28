import React, { useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import BrandLogo from '../components/BrandLogo';
import { colors } from '../theme/colors';

export default function SplashScreen({ navigation }) {
  useEffect(() => {
    const timer = setTimeout(() => navigation.replace('Login'), 1800);
    return () => clearTimeout(timer);
  }, [navigation]);

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <View style={styles.glow} />
      <BrandLogo size={94} />
      <Text style={styles.company}>D Company</Text>
      <Text style={styles.subtitle}>Sales & Inventory Management</Text>
      <View style={styles.badge}>
        <Ionicons name="leaf" size={18} color={colors.gold} />
        <Text style={styles.badgeText}>Livestock Genetics • Pakistan</Text>
      </View>
      <TouchableOpacity style={styles.button} onPress={() => navigation.replace('Login')}>
        <Text style={styles.buttonText}>Get Started</Text>
        <Ionicons name="arrow-forward" size={18} color={colors.green} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.green, alignItems: 'center', justifyContent: 'center', padding: 26 },
  glow: { position: 'absolute', width: 260, height: 260, borderRadius: 130, backgroundColor: 'rgba(215,169,59,0.13)', top: 120 },
  company: { marginTop: 22, fontSize: 34, fontWeight: '900', color: colors.white, letterSpacing: 0.5 },
  subtitle: { marginTop: 8, fontSize: 16, color: '#DDE8DF', textAlign: 'center', fontWeight: '600' },
  badge: { flexDirection: 'row', gap: 8, alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.08)', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 40, marginTop: 28, borderWidth: 1, borderColor: 'rgba(255,255,255,0.14)' },
  badgeText: { color: colors.white, fontWeight: '700' },
  button: { position: 'absolute', bottom: 44, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.gold, paddingHorizontal: 24, paddingVertical: 15, borderRadius: 18 },
  buttonText: { color: colors.green, fontSize: 16, fontWeight: '900' },
});
