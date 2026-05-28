import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { colors, spacing, typography } from "../theme";
import { Ionicons } from "@expo/vector-icons";

const COLORS = {
  green: "#123D2A",
  gold: "#F6C343",
  white: "#FFFFFF",
  background: "#F4F6F3",
};

export default function CustomHeader({
  title,
  subtitle,
  showBack = false,
  showMenu = false,
  showNotification = true,
  onBackPress,
  onMenuPress,
  onNotificationPress,
}) {
  return (
    <View style={styles.container}>
      <View style={styles.leftArea}>
        {showBack ? (
          <TouchableOpacity style={styles.iconButton} onPress={onBackPress}>
            <Ionicons name="chevron-back" size={24} color={COLORS.green} />
          </TouchableOpacity>
        ) : null}

        {showMenu ? (
          <TouchableOpacity style={styles.iconButton} onPress={onMenuPress}>
            <Ionicons name="menu" size={24} color={COLORS.green} />
          </TouchableOpacity>
        ) : null}

        <View>
          <Text style={styles.title}>{title}</Text>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        </View>
      </View>

      {showNotification ? (
        <TouchableOpacity
          style={styles.notificationButton}
          onPress={onNotificationPress}
        >
          <Ionicons name="notifications" size={22} color={COLORS.green} />
          <View style={styles.dot} />
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 14,
    backgroundColor: COLORS.background,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  leftArea: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },

  iconButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: COLORS.white,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
    elevation: 2,
  },

  title: {
    fontSize: 22,
    fontWeight: "900",
    color: COLORS.green,
  },

  subtitle: {
    fontSize: 13,
    color: "#777",
    marginTop: 2,
  },

  notificationButton: {
    width: 44,
    height: 44,
    borderRadius: 16,
    backgroundColor: COLORS.white,
    justifyContent: "center",
    alignItems: "center",
    elevation: 2,
    position: "relative",
  },

  dot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: COLORS.gold,
    position: "absolute",
    top: 10,
    right: 11,
    borderWidth: 1,
    borderColor: COLORS.white,
  },
});