import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from "react-native";

export default function EmptyStateScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <View style={styles.iconBox}>
        <Text style={styles.icon}>D</Text>
      </View>

      <Text style={styles.title}>No Data Found</Text>

      <Text style={styles.subtitle}>
        There are no sales, products or employee records available yet.
      </Text>

      <TouchableOpacity
        style={styles.primaryButton}
        onPress={() => navigation.navigate("AddSale")}
      >
        <Text style={styles.primaryText}>Add First Sale</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.secondaryButton}
        onPress={() => navigation.navigate("AdminDashboard")}
      >
        <Text style={styles.secondaryText}>Back to Dashboard</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F4F6F3",
    padding: 24,
    justifyContent: "center",
    alignItems: "center",
  },

  iconBox: {
    width: 110,
    height: 110,
    borderRadius: 35,
    backgroundColor: "#123D2A",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 26,
  },

  icon: {
    color: "#F6C343",
    fontSize: 58,
    fontWeight: "900",
  },

  title: {
    color: "#123D2A",
    fontSize: 30,
    fontWeight: "900",
    textAlign: "center",
  },

  subtitle: {
    color: "#666",
    textAlign: "center",
    lineHeight: 22,
    marginTop: 10,
    marginBottom: 28,
  },

  primaryButton: {
    backgroundColor: "#123D2A",
    padding: 18,
    borderRadius: 18,
    width: "100%",
  },

  primaryText: {
    color: "#F6C343",
    textAlign: "center",
    fontWeight: "900",
    fontSize: 16,
  },

  secondaryButton: {
    borderWidth: 1,
    borderColor: "#123D2A",
    padding: 17,
    borderRadius: 18,
    width: "100%",
    marginTop: 14,
  },

  secondaryText: {
    color: "#123D2A",
    textAlign: "center",
    fontWeight: "900",
  },
});