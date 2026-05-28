import React from "react";
import { TouchableOpacity, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";

const COLORS = {
  green: "#123D2A",
  gold: "#F6C343",
  white: "#FFFFFF",
};

export default function QuickActionButton({ title, icon = "add-circle", onPress }) {
  return (
    <TouchableOpacity activeOpacity={0.85} style={styles.button} onPress={onPress}>
      <Ionicons name={icon} size={22} color={COLORS.green} />
      <Text style={styles.text}>{title}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: COLORS.gold,
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderRadius: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 6,
    elevation: 3,
  },
  text: {
    color: COLORS.green,
    fontSize: 14,
    fontWeight: "800",
    marginLeft: 8,
  },
});