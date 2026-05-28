import React from "react";

import { createDrawerNavigator } from "@react-navigation/drawer";

import AdminBottomTabs from "./AdminBottomTabs";
import SidebarMenu from "../components/SidebarMenu";

const Drawer = createDrawerNavigator();

export default function DrawerNavigator() {
  return (
    <Drawer.Navigator
      drawerContent={(props) => <SidebarMenu {...props} />}
      screenOptions={{
        headerShown: false,
        drawerType: "slide",
        overlayColor: "rgba(0,0,0,0.3)",
        drawerStyle: {
          width: 300,
          backgroundColor: "#fff",
        },
      }}
    >
      <Drawer.Screen
        name="AdminTabs"
        component={AdminBottomTabs}
      />
    </Drawer.Navigator>
  );
}