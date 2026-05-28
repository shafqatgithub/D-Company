import React, { useState } from "react";

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  SafeAreaView,
} from "react-native";

import CustomHeader from "../components/CustomHeader";

import { useAuth } from "../context/AuthContext";

export default function SettingsScreen({
  navigation,
}) {
  const { signOut, session } = useAuth();

  const [urduEnabled, setUrduEnabled] =
    useState(true);

  const [pushEnabled, setPushEnabled] =
    useState(true);

  const [darkMode, setDarkMode] =
    useState(false);

  const handleLogout = () => {
    Alert.alert(
      "Logout",
      "Are you sure you want to logout?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },

        {
          text: "Logout",

          style: "destructive",

          onPress: async () => {
            try {
              await signOut();

              navigation.reset({
                index: 0,
                routes: [
                  {
                    name: "Login",
                  },
                ],
              });
            } catch (err) {
              Alert.alert(
                "Error",
                "Logout failed."
              );
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <CustomHeader
        title="Settings"
        subtitle="Account & app preferences"
        showBack
        onBackPress={() =>
          navigation.goBack()
        }
        showNotification={false}
      />

      <ScrollView
        style={styles.container}
        showsVerticalScrollIndicator={
          false
        }
      >
        {/* Profile */}
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              DC
            </Text>
          </View>

          <Text style={styles.name}>
            D Company Admin
          </Text>

          <Text style={styles.email}>
            {session?.user?.email}
          </Text>
        </View>

        {/* Settings */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>
            General Settings
          </Text>

          {/* Language */}
          <View style={styles.settingRow}>
            <View>
              <Text
                style={styles.settingTitle}
              >
                Urdu / English Labels
              </Text>

              <Text
                style={
                  styles.settingSubtitle
                }
              >
                Enable bilingual interface
              </Text>
            </View>

            <Switch
              value={urduEnabled}
              onValueChange={
                setUrduEnabled
              }
              trackColor={{
                false: "#D9D9D9",
                true: "#123D2A",
              }}
              thumbColor="#F6C343"
            />
          </View>

          {/* Notifications */}
          <View style={styles.settingRow}>
            <View>
              <Text
                style={styles.settingTitle}
              >
                Push Notifications
              </Text>

              <Text
                style={
                  styles.settingSubtitle
                }
              >
                Sales and stock alerts
              </Text>
            </View>

            <Switch
              value={pushEnabled}
              onValueChange={
                setPushEnabled
              }
              trackColor={{
                false: "#D9D9D9",
                true: "#123D2A",
              }}
              thumbColor="#F6C343"
            />
          </View>

          {/* Dark Mode */}
          <View style={styles.settingRow}>
            <View>
              <Text
                style={styles.settingTitle}
              >
                Dark Mode
              </Text>

              <Text
                style={
                  styles.settingSubtitle
                }
              >
                Enable dark appearance
              </Text>
            </View>

            <Switch
              value={darkMode}
              onValueChange={
                setDarkMode
              }
              trackColor={{
                false: "#D9D9D9",
                true: "#123D2A",
              }}
              thumbColor="#F6C343"
            />
          </View>
        </View>

        {/* Rules */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>
            Business Rules
          </Text>

          <View style={styles.ruleBox}>
            <Text style={styles.ruleTitle}>
              Minimum Price Protection
            </Text>

            <Text style={styles.ruleText}>
              Salesman cannot sell below
              admin fixed price.
            </Text>
          </View>

          <View style={styles.ruleBox}>
            <Text style={styles.ruleTitle}>
              Automatic Inventory Update
            </Text>

            <Text style={styles.ruleText}>
              Stock automatically reduces
              after every sale.
            </Text>
          </View>

          <View style={styles.ruleBox}>
            <Text style={styles.ruleTitle}>
              Low Stock Alerts
            </Text>

            <Text style={styles.ruleText}>
              Notifications appear when
              stock is below limit.
            </Text>
          </View>
        </View>

        {/* Account */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>
            Account Actions
          </Text>

          <TouchableOpacity
            style={styles.actionButton}
          >
            <Text
              style={styles.actionButtonText}
            >
              Change Password
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
          >
            <Text
              style={styles.actionButtonText}
            >
              Backup Data
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
          >
            <Text
              style={styles.actionButtonText}
            >
              Export Reports
            </Text>
          </TouchableOpacity>

          {/* Logout */}
          <TouchableOpacity
            style={styles.logoutButton}
            onPress={handleLogout}
          >
            <Text style={styles.logoutText}>
              Logout
            </Text>
          </TouchableOpacity>
        </View>

        {/* Version */}
        <Text style={styles.version}>
          D Company App v1.0.0
        </Text>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const COLORS = {
  green: "#123D2A",
  gold: "#F6C343",
  white: "#FFFFFF",
  background: "#F4F6F3",
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor:
      COLORS.background,
  },

  container: {
    flex: 1,
  },

  profileCard: {
    backgroundColor: COLORS.white,
    margin: 20,
    padding: 24,
    borderRadius: 22,
    alignItems: "center",
    elevation: 2,
  },

  avatar: {
    width: 90,
    height: 90,
    borderRadius: 30,
    backgroundColor: COLORS.green,
    justifyContent: "center",
    alignItems: "center",
  },

  avatarText: {
    color: COLORS.gold,
    fontSize: 30,
    fontWeight: "900",
  },

  name: {
    color: COLORS.green,
    fontSize: 22,
    fontWeight: "900",
    marginTop: 14,
  },

  email: {
    color: "#777",
    marginTop: 6,
  },

  card: {
    backgroundColor: COLORS.white,
    marginHorizontal: 20,
    marginBottom: 18,
    padding: 20,
    borderRadius: 22,
    elevation: 2,
  },

  sectionTitle: {
    color: COLORS.green,
    fontSize: 20,
    fontWeight: "900",
    marginBottom: 16,
  },

  settingRow: {
    flexDirection: "row",
    justifyContent:
      "space-between",
    alignItems: "center",
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#EEF0EC",
  },

  settingTitle: {
    color: COLORS.green,
    fontWeight: "800",
  },

  settingSubtitle: {
    color: "#777",
    marginTop: 4,
    fontSize: 12,
  },

  ruleBox: {
    backgroundColor:
      COLORS.background,
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
  },

  ruleTitle: {
    color: COLORS.green,
    fontWeight: "900",
  },

  ruleText: {
    color: "#666",
    marginTop: 6,
    lineHeight: 20,
  },

  actionButton: {
    backgroundColor: COLORS.green,
    padding: 16,
    borderRadius: 18,
    marginBottom: 12,
  },

  actionButtonText: {
    color: COLORS.gold,
    textAlign: "center",
    fontWeight: "900",
  },

  logoutButton: {
    backgroundColor: "#FFE1E1",
    padding: 16,
    borderRadius: 18,
  },

  logoutText: {
    color: "#B3261E",
    textAlign: "center",
    fontWeight: "900",
  },

  version: {
    textAlign: "center",
    color: "#777",
    marginBottom: 20,
  },
});