import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";

export default function SaleSuccessScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <View style={styles.iconBox}>
        <Text style={styles.icon}>✓</Text>
      </View>

      <Text style={styles.title}>Sale Submitted</Text>
      <Text style={styles.subtitle}>
        Brahman Semen sale successfully added. Stock automatically reduced from 20 to 19.
      </Text>

      <View style={styles.summaryCard}>
        <Text style={styles.summaryTitle}>Sale Summary</Text>

        <View style={styles.row}>
          <Text style={styles.label}>Product</Text>
          <Text style={styles.value}>Brahman Semen</Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Quantity</Text>
          <Text style={styles.value}>1 Straw</Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Amount</Text>
          <Text style={styles.value}>Rs. 5,500</Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Status</Text>
          <Text style={styles.value}>Paid</Text>
        </View>
      </View>

      <TouchableOpacity style={styles.button} onPress={() => navigation.navigate("SalesmanDashboard")}>
        <Text style={styles.buttonText}>Back to Dashboard</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.secondaryButton} onPress={() => navigation.navigate("SalesHistory")}>
        <Text style={styles.secondaryText}>View Sales History</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F4F6F3", padding: 24, justifyContent: "center" },
  iconBox: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: "#123D2A",
    alignSelf: "center",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
  },
  icon: { color: "#F6C343", fontSize: 58, fontWeight: "900" },
  title: { color: "#123D2A", fontSize: 30, fontWeight: "900", textAlign: "center" },
  subtitle: { color: "#666", textAlign: "center", lineHeight: 22, marginTop: 10, marginBottom: 24 },
  summaryCard: { backgroundColor: "#FFFFFF", padding: 20, borderRadius: 22, elevation: 3 },
  summaryTitle: { color: "#123D2A", fontSize: 19, fontWeight: "900", marginBottom: 16 },
  row: { flexDirection: "row", justifyContent: "space-between", marginBottom: 12 },
  label: { color: "#777" },
  value: { color: "#123D2A", fontWeight: "800" },
  button: { backgroundColor: "#123D2A", padding: 17, borderRadius: 18, marginTop: 26 },
  buttonText: { color: "#F6C343", textAlign: "center", fontSize: 16, fontWeight: "900" },
  secondaryButton: { padding: 16 },
  secondaryText: { color: "#123D2A", textAlign: "center", fontWeight: "800" },
});