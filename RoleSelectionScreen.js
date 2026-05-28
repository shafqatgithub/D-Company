import React, { useEffect } from "react";
import { View, ActivityIndicator } from "react-native";

import { supabase } from "../lib/supabase";

export default function RoleSelectionScreen({
  navigation,
}) {
  useEffect(() => {
    checkRole();
  }, []);

  const checkRole = async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        navigation.replace("Login");
        return;
      }

      const { data, error } = await supabase
        .from("employees")
        .select("*")
        .eq("email", user.email)
        .single();

      if (error || !data) {
        navigation.replace("Login");
        return;
      }

      if (data.role === "admin") {
        navigation.replace("AdminPanel");
      } else {
        navigation.replace("BottomTabs");
      }
    } catch (err) {
      navigation.replace("Login");
    }
  };

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: "#123D2A",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <ActivityIndicator
        size="large"
        color="#F6C343"
      />
    </View>
  );
}