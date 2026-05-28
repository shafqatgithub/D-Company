import React, {
  useEffect,
  useState,
  useCallback,
} from "react";

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
  RefreshControl,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

import CustomHeader from "../components/CustomHeader";
import SectionHeader from "../components/SectionHeader";

import { supabase } from "../lib/supabase";

export default function NotificationsScreen({
  navigation,
}) {
  const [notifications, setNotifications] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  useEffect(() => {
    fetchNotifications();

    setupRealtime();
  }, []);

  const fetchNotifications = async () => {
    try {
      setLoading(true);

      const { data, error } =
        await supabase
          .from("notifications")
          .select("*")
          .order("id", {
            ascending: false,
          });

      if (error) {
        console.log(error);
        return;
      }

      setNotifications(data || []);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const setupRealtime = () => {
    supabase
      .channel("notifications-live")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "notifications",
        },
        () => {
          fetchNotifications();
        }
      )
      .subscribe();
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchNotifications();
  }, []);

  const unreadCount =
    notifications.filter(
      (item) => item.status === "unread"
    ).length;

  const markAllRead = async () => {
    try {
      await supabase
        .from("notifications")
        .update({
          status: "read",
        })
        .eq("status", "unread");

      fetchNotifications();
    } catch (err) {
      console.log(err);
    }
  };

  const getIcon = (type) => {
    switch (type) {
      case "sale":
        return "cash";

      case "stock":
        return "cube";

      case "payment":
        return "wallet";

      case "warning":
        return "warning";

      default:
        return "notifications";
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator
          size="large"
          color="#123D2A"
        />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <CustomHeader
        title="Notifications"
        subtitle="Live system alerts"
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
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={["#123D2A"]}
          />
        }
      >
        {/* Tabs */}
        <View style={styles.tabsRow}>
          <TouchableOpacity
            style={styles.activeTab}
          >
            <Text
              style={styles.activeTabText}
            >
              All
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.tab}
          >
            <Text style={styles.tabText}>
              Sales
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.tab}
          >
            <Text style={styles.tabText}>
              Stock
            </Text>
          </TouchableOpacity>
        </View>

        {/* Top */}
        <View style={styles.topActions}>
          <View style={styles.summaryCard}>
            <Text
              style={styles.summaryValue}
            >
              {unreadCount}
            </Text>

            <Text
              style={styles.summaryLabel}
            >
              Unread Alerts
            </Text>
          </View>

          <TouchableOpacity
            style={styles.markButton}
            onPress={markAllRead}
          >
            <Text
              style={styles.markButtonText}
            >
              Mark All Read
            </Text>
          </TouchableOpacity>
        </View>

        {/* Notifications */}
        <SectionHeader
          title="Recent Alerts"
          actionText={`${notifications.length} Notifications`}
        />

        {notifications.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>
              No notifications available.
            </Text>
          </View>
        ) : (
          notifications.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={[
                styles.card,
                item.status ===
                  "unread" &&
                  styles.unreadCard,
              ]}
              activeOpacity={0.9}
            >
              {/* Top */}
              <View style={styles.topRow}>
                <View style={styles.iconBox}>
                  <Ionicons
                    name={getIcon(
                      item.type
                    )}
                    size={22}
                    color="#F6C343"
                  />
                </View>

                <View style={{ flex: 1 }}>
                  <Text
                    style={styles.cardTitle}
                  >
                    {item.title}
                  </Text>

                  <Text
                    style={styles.typeText}
                  >
                    {item.type ||
                      "notification"}
                  </Text>
                </View>

                <View
                  style={[
                    styles.statusBadge,

                    item.status ===
                    "unread"
                      ? styles.unreadBadge
                      : styles.readBadge,
                  ]}
                >
                  <Text
                    style={[
                      styles.statusText,

                      item.status ===
                      "unread"
                        ? styles.unreadText
                        : styles.readText,
                    ]}
                  >
                    {item.status}
                  </Text>
                </View>
              </View>

              {/* Message */}
              <Text style={styles.message}>
                {item.message}
              </Text>

              {/* Footer */}
              <View
                style={styles.footerRow}
              >
                <Text style={styles.time}>
                  {new Date(
                    item.created_at
                  ).toLocaleString()}
                </Text>

                <TouchableOpacity>
                  <Text
                    style={styles.actionText}
                  >
                    View
                  </Text>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          ))
        )}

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
  loadingContainer: {
    flex: 1,
    backgroundColor:
      COLORS.background,
    justifyContent: "center",
    alignItems: "center",
  },

  safeArea: {
    flex: 1,
    backgroundColor:
      COLORS.background,
  },

  container: {
    flex: 1,
    paddingHorizontal: 18,
  },

  tabsRow: {
    flexDirection: "row",
    marginTop: 12,
    marginBottom: 14,
  },

  activeTab: {
    backgroundColor: COLORS.green,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 20,
    marginRight: 10,
  },

  activeTabText: {
    color: COLORS.gold,
    fontWeight: "900",
    fontSize: 12,
  },

  tab: {
    backgroundColor: COLORS.white,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 20,
    marginRight: 10,
  },

  tabText: {
    color: COLORS.green,
    fontWeight: "800",
    fontSize: 12,
  },

  topActions: {
    flexDirection: "row",
    alignItems: "center",
  },

  summaryCard: {
    flex: 1,
    backgroundColor: COLORS.green,
    padding: 18,
    borderRadius: 22,
    marginRight: 10,
  },

  summaryValue: {
    color: COLORS.gold,
    fontSize: 24,
    fontWeight: "900",
  },

  summaryLabel: {
    color: COLORS.white,
    marginTop: 6,
    fontSize: 13,
  },

  markButton: {
    backgroundColor: COLORS.gold,
    paddingVertical: 18,
    paddingHorizontal: 16,
    borderRadius: 22,
  },

  markButtonText: {
    color: COLORS.green,
    fontWeight: "900",
    fontSize: 13,
  },

  card: {
    backgroundColor: COLORS.white,
    borderRadius: 24,
    padding: 18,
    marginBottom: 16,
    elevation: 3,
  },

  unreadCard: {
    borderLeftWidth: 5,
    borderLeftColor: COLORS.gold,
  },

  topRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  iconBox: {
    width: 54,
    height: 54,
    borderRadius: 18,
    backgroundColor: COLORS.green,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 14,
  },

  cardTitle: {
    color: COLORS.green,
    fontSize: 16,
    fontWeight: "900",
  },

  typeText: {
    color: "#777",
    marginTop: 4,
    fontSize: 12,
    textTransform: "capitalize",
  },

  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
  },

  statusText: {
    fontSize: 11,
    fontWeight: "900",
    textTransform: "capitalize",
  },

  unreadBadge: {
    backgroundColor: "#FFF2CC",
  },

  readBadge: {
    backgroundColor: "#EEF0EC",
  },

  unreadText: {
    color: "#9A6B00",
  },

  readText: {
    color: "#777",
  },

  message: {
    color: "#444",
    marginTop: 18,
    lineHeight: 22,
    fontSize: 14,
  },

  footerRow: {
    flexDirection: "row",
    justifyContent:
      "space-between",
    alignItems: "center",
    marginTop: 18,
  },

  time: {
    color: "#999",
    fontSize: 12,
  },

  actionText: {
    color: COLORS.green,
    fontWeight: "900",
    fontSize: 13,
  },

  emptyCard: {
    backgroundColor: COLORS.white,
    padding: 30,
    borderRadius: 22,
    alignItems: "center",
  },

  emptyText: {
    color: "#777",
    fontSize: 14,
  },
});