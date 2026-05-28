import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";

import SalesmanDashboardScreen from "../screens/SalesmanDashboardScreen";
import MyStockScreen from "../screens/MyStockScreen";
import SalesHistoryScreen from "../screens/SalesHistoryScreen";
import ProfileScreen from "../screens/ProfileScreen";

const Tab = createBottomTabNavigator();

const COLORS = {
  green: "#123D2A",
  gold: "#F6C343",
  white: "#FFFFFF",
  gray: "#777",
};

export default function BottomTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: COLORS.gold,
        tabBarInactiveTintColor: COLORS.white,
        tabBarStyle: {
          backgroundColor: COLORS.green,
          height: 65,
          paddingBottom: 8,
          paddingTop: 8,
          borderTopWidth: 0,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: "700",
        },
        tabBarIcon: ({ color, size }) => {
          let iconName = "home";

          if (route.name === "Dashboard") iconName = "grid";
          if (route.name === "MyStock") iconName = "cube";
          if (route.name === "SalesHistory") iconName = "receipt";
          if (route.name === "Profile") iconName = "person";

          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Dashboard" component={SalesmanDashboardScreen} />
      <Tab.Screen name="MyStock" component={MyStockScreen} />
      <Tab.Screen name="SalesHistory" component={SalesHistoryScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}