import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
} from "react-native";

export default function LoadingScreen() {
  return (
    <View style={styles.container}>
      <View style={styles.logoBox}>
        <Text style={styles.logoText}>D</Text>
      </View>

      <Text style={styles.title}>D Company</Text>

      <Text style={styles.subtitle}>
        Loading sales & inventory data...
      </Text>

      <ActivityIndicator
        size="large"
        color="#F6C343"
        style={{ marginTop: 28 }}
      />

      <View style={styles.bottomBox}>
        <Text style={styles.bottomText}>
          Livestock Genetics & Semen Distribution
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#123D2A",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },

  logoBox: {
    width: 120,
    height: 120,
    borderRadius: 36,
    backgroundColor: "#F6C343",
    justifyContent: "center",
    alignItems: "center",
  },

  logoText: {
    color: "#123D2A",
    fontSize: 62,
    fontWeight: "900",
  },

  title: {
    color: "#FFFFFF",
    fontSize: 34,
    fontWeight: "900",
    marginTop: 24,
  },

  subtitle: {
    color: "#DDE8DF",
    marginTop: 10,
    fontSize: 15,
  },

  bottomBox: {
    position: "absolute",
    bottom: 40,
  },

  bottomText: {
    color: "#DDE8DF",
    fontSize: 13,
    textAlign: "center",
  },
});