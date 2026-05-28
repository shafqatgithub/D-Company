import React, {
  useEffect,
  useState,
} from "react";

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  ActivityIndicator,
  RefreshControl,
} from "react-native";

import CustomHeader from "../components/CustomHeader";
import StatCard from "../components/StatCard";
import QuickActionButton from "../components/QuickActionButton";
import SectionHeader from "../components/SectionHeader";

import { supabase } from "../lib/supabase";

export default function AdminDashboardScreen({
  navigation,
}) {
  const [loading, setLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [dashboard, setDashboard] =
    useState({
      totalSales: 0,
      totalRevenue: 0,
      employees: 0,
      lowStock: 0,
      recentSales: [],
    });

  useEffect(() => {
    fetchDashboard();

    setupRealtime();
  }, []);

  const fetchDashboard = async () => {
    try {
      setLoading(true);

      /* SALES */
      const {
        data: salesData,
      } = await supabase
        .from("sales")
        .select(`
          *,
          products(name)
        `);

      /* EMPLOYEES */
      const {
        data: employeeData,
      } = await supabase
        .from("employees")
        .select("*");

      /* LOW STOCK */
      const {
        data: lowStockData,
      } = await supabase
        .from("products")
        .select("*")
        .eq("status", "low_stock");

      const totalRevenue =
        salesData?.reduce(
          (sum, item) =>
            sum +
            Number(item.total_price || 0),
          0
        ) || 0;

      setDashboard({
        totalSales:
          salesData?.length || 0,

        totalRevenue,

        employees:
          employeeData?.length || 0,

        lowStock:
          lowStockData?.length || 0,

        recentSales:
          salesData?.slice(-3).reverse() ||
          [],
      });
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const setupRealtime = () => {
    supabase
      .channel("dashboard-live")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "sales",
        },
        () => {
          fetchDashboard();
        }
      )
      .subscribe();
  };

  const onRefresh = async () => {
    setRefreshing(true);
    fetchDashboard();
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
        title="Admin Dashboard"
        subtitle="Live business overview"
        showMenu
        onMenuPress={() =>
          navigation.openDrawer?.()
        }
        onNotificationPress={() =>
          navigation.navigate(
            "Notifications"
          )
        }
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
        {/* Overview */}
        <SectionHeader title="Company Overview" />

        <View style={styles.statsRow}>
          <StatCard
            title="Total Sales"
            value={`${dashboard.totalSales}`}
            icon="cash"
          />

          <StatCard
            title="Revenue"
            value={`Rs. ${dashboard.totalRevenue}`}
            icon="bar-chart"
          />
        </View>

        <View style={styles.statsRow}>
          <StatCard
            title="Employees"
            value={`${dashboard.employees}`}
            icon="people"
          />

          <StatCard
            title="Low Stock"
            value={`${dashboard.lowStock}`}
            icon="warning"
          />
        </View>

        {/* Quick Actions */}
        <SectionHeader title="Quick Actions" />

        <QuickActionButton
          title="Create Employee"
          icon="person-add"
          onPress={() =>
            navigation.navigate(
              "CreateEmployee"
            )
          }
        />

        <QuickActionButton
          title="Add Product"
          icon="add-circle"
          onPress={() =>
            navigation.navigate(
              "AddProduct"
            )
          }
        />

        <QuickActionButton
          title="Assign Stock"
          icon="swap-horizontal"
          onPress={() =>
            navigation.navigate(
              "AssignStock"
            )
          }
        />

        <QuickActionButton
          title="View Sales Reports"
          icon="document-text"
          onPress={() =>
            navigation.navigate(
              "SalesReport"
            )
          }
        />

        {/* Recent Activity */}
        <SectionHeader
          title="Recent Sales"
          actionText="Live"
        />

        <View style={styles.activityCard}>
          {dashboard.recentSales.length ===
          0 ? (
            <Text style={styles.emptyText}>
              No sales available.
            </Text>
          ) : (
            dashboard.recentSales.map(
              (item) => (
                <ActivityItem
                  key={item.id}
                  title={`${item.customer_name} added new sale`}
                  desc={`${
                    item.products?.name ||
                    "Product"
                  } • Rs. ${
                    item.total_price
                  }`}
                />
              )
            )
          )}
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function ActivityItem({
  title,
  desc,
}) {
  return (
    <View style={styles.activityItem}>
      <View style={styles.dot} />

      <View style={{ flex: 1 }}>
        <Text style={styles.activityTitle}>
          {title}
        </Text>

        <Text style={styles.activityDesc}>
          {desc}
        </Text>
      </View>
    </View>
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

  statsRow: {
    flexDirection: "row",
    marginTop: 4,
  },

  activityCard: {
    backgroundColor: COLORS.white,
    borderRadius: 22,
    padding: 18,
    elevation: 3,
  },

  activityItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 18,
  },

  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: COLORS.gold,
    marginTop: 5,
    marginRight: 12,
  },

  activityTitle: {
    color: COLORS.green,
    fontSize: 15,
    fontWeight: "800",
  },

  activityDesc: {
    color: "#666",
    fontSize: 13,
    marginTop: 4,
  },

  emptyText: {
    textAlign: "center",
    color: "#666",
    paddingVertical: 20,
  },
});