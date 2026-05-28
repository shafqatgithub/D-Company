import React from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from "react-native";

export default function ProfileScreen() {
  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>AR</Text>
        </View>
        <Text style={styles.name}>Ali Raza</Text>
        <Text style={styles.role}>Sales & Marketing Staff</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Profile Details</Text>

        <View style={styles.item}>
          <Text style={styles.label}>Employee ID</Text>
          <Text style={styles.value}>EMP-0021</Text>
        </View>

        <View style={styles.item}>
          <Text style={styles.label}>Phone</Text>
          <Text style={styles.value}>0300 1234567</Text>
        </View>

        <View style={styles.item}>
          <Text style={styles.label}>Area</Text>
          <Text style={styles.value}>Punjab Region</Text>
        </View>

        <View style={styles.item}>
          <Text style={styles.label}>Assigned Products</Text>
          <Text style={styles.value}>4 Products</Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Settings</Text>

        <TouchableOpacity style={styles.menuItem}>
          <Text style={styles.menuText}>Language: English / Urdu</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuItem}>
          <Text style={styles.menuText}>Change Password</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.logoutButton}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F4F6F3" },
  header: {
    backgroundColor: "#123D2A",
    paddingTop: 50,
    paddingBottom: 34,
    alignItems: "center",
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  avatar: {
    width: 86,
    height: 86,
    borderRadius: 43,
    backgroundColor: "#F6C343",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 14,
  },
  avatarText: { color: "#123D2A", fontSize: 28, fontWeight: "900" },
  name: { color: "#FFFFFF", fontSize: 26, fontWeight: "900" },
  role: { color: "#DDE8DF", marginTop: 5 },
  card: { backgroundColor: "#FFFFFF", margin: 20, padding: 20, borderRadius: 22, elevation: 2 },
  cardTitle: { color: "#123D2A", fontSize: 19, fontWeight: "900", marginBottom: 16 },
  item: { marginBottom: 15 },
  label: { color: "#777", fontSize: 13 },
  value: { color: "#123D2A", fontSize: 16, fontWeight: "800", marginTop: 4 },
  menuItem: { backgroundColor: "#F4F6F3", padding: 15, borderRadius: 14, marginBottom: 10 },
  menuText: { color: "#123D2A", fontWeight: "700" },
  logoutButton: { backgroundColor: "#FFE1E1", padding: 15, borderRadius: 14, marginTop: 8 },
  logoutText: { color: "#B3261E", textAlign: "center", fontWeight: "900" },
});