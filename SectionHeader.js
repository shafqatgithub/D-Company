import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";

const COLORS = {
  green: "#123D2A",
  gold: "#F6C343",
};

export default function SectionHeader({ title, actionText, onPress }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>

      {actionText ? (
        <TouchableOpacity onPress={onPress}>
          <Text style={styles.action}>{actionText}</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 22,
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: {
    fontSize: 18,
    fontWeight: "900",
    color: COLORS.green,
  },
  action: {
    fontSize: 13,
    fontWeight: "800",
    color: COLORS.gold,
  },
});
