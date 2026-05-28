import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

const COLORS = {
  green: "#123D2A",
  gold: "#F6C343",
  white: "#FFFFFF",
  light: "#F4F6F3",
};

export default function SidebarMenu({ navigation }) {
  const menuItems = [
    {
      title: "Dashboard",
      icon: "grid",
      screen: "Dashboard",
    },
    {
      title: "Employees",
      icon: "people",
      screen: "EmployeeList",
    },
    {
      title: "Inventory",
      icon: "cube",
      screen: "ProductInventory",
    },
    {
      title: "Reports",
      icon: "bar-chart",
      screen: "SalesReport",
    },
    {
      title: "Analytics",
      icon: "analytics",
      screen: "Analytics",
    },
    {
      title: "Low Stock Alerts",
      icon: "warning",
      screen: "LowStockAlerts",
    },
    {
      title: "Notifications",
      icon: "notifications",
      screen: "Notifications",
    },
    {
      title: "Settings",
      icon: "settings",
      screen: "Settings",
    },
  ];

  return (
    <View style={styles.container}>
      {/* Top Profile Area */}
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>DC</Text>
        </View>

        <Text style={styles.companyName}>
          D Company Pvt Ltd
        </Text>

        <Text style={styles.role}>
          Admin Panel
        </Text>
      </View>

      {/* Menu Items */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: 10 }}
      >
        {menuItems.map((item, index) => (
          <TouchableOpacity
            key={index}
            style={styles.menuButton}
            activeOpacity={0.85}
            onPress={() => navigation.navigate(item.screen)}
          >
            <Ionicons
              name={item.icon}
              size={22}
              color={COLORS.green}
            />

            <Text style={styles.menuText}>
              {item.title}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Bottom Logout */}
      <TouchableOpacity
        style={styles.logoutButton}
        activeOpacity={0.85}
      >
        <Ionicons
          name="log-out"
          size={22}
          color="#D11A2A"
        />

        <Text style={styles.logoutText}>
          Logout
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
    paddingTop: 60,
    paddingHorizontal: 18,
  },

  header: {
    alignItems: "center",
    marginBottom: 30,
  },

  avatar: {
    width: 74,
    height: 74,
    borderRadius: 40,
    backgroundColor: COLORS.green,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },

  avatarText: {
    color: COLORS.gold,
    fontSize: 24,
    fontWeight: "900",
  },

  companyName: {
    fontSize: 20,
    fontWeight: "900",
    color: COLORS.green,
  },

  role: {
    marginTop: 4,
    color: "#777",
    fontSize: 13,
    fontWeight: "600",
  },

  menuButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.light,
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 18,
    marginBottom: 12,
  },

  menuText: {
    marginLeft: 14,
    fontSize: 15,
    fontWeight: "700",
    color: COLORS.green,
  },

  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    borderRadius: 18,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: "#F1B5BB",
    backgroundColor: "#FFF3F5",
  },

  logoutText: {
    marginLeft: 10,
    color: "#D11A2A",
    fontWeight: "800",
    fontSize: 15,
  },
});