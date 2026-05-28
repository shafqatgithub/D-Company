import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";

import AdminDashboardScreen from "../screens/AdminDashboardScreen";
import EmployeeListScreen from "../screens/EmployeeListScreen";
import ProductInventoryScreen from "../screens/ProductInventoryScreen";
import SalesReportScreen from "../screens/SalesReportScreen";
import SettingsScreen from "../screens/SettingsScreen";

const Tab = createBottomTabNavigator();

const COLORS = {
  green: "#123D2A",
  gold: "#F6C343",
  white: "#FFFFFF",
  gray: "#777",
};

export default function AdminBottomTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,

        tabBarActiveTintColor: COLORS.gold,
        tabBarInactiveTintColor: "rgba(255,255,255,0.7)",

        tabBarStyle: {
          backgroundColor: COLORS.green,
          height: 68,
          paddingBottom: 8,
          paddingTop: 8,
          borderTopWidth: 0,
          elevation: 10,
        },

        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "700",
        },

        tabBarIcon: ({ color, size }) => {
          let iconName = "grid";

          if (route.name === "Dashboard") {
            iconName = "grid";
          } else if (route.name === "Employees") {
            iconName = "people";
          } else if (route.name === "Inventory") {
            iconName = "cube";
          } else if (route.name === "Reports") {
            iconName = "bar-chart";
          } else if (route.name === "Settings") {
            iconName = "settings";
          }

          return (
            <Ionicons
              name={iconName}
              size={22}
              color={color}
            />
          );
        },
      })}
    >
      <Tab.Screen
        name="Dashboard"
        component={AdminDashboardScreen}
      />

      <Tab.Screen
        name="Employees"
        component={EmployeeListScreen}
      />

      <Tab.Screen
        name="Inventory"
        component={ProductInventoryScreen}
      />

      <Tab.Screen
        name="Reports"
        component={SalesReportScreen}
      />

      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
      />
    </Tab.Navigator>
  );
}