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
  SafeAreaView,
  ActivityIndicator,
  RefreshControl,
} from "react-native";

import StatCard from "../components/StatCard";
import QuickActionButton from "../components/QuickActionButton";
import SectionHeader from "../components/SectionHeader";

import { supabase } from "../lib/supabase";

export default function SalesmanDashboardScreen({
  navigation,
}) {
  const [loading, setLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [dashboard, setDashboard] =
    useState({
      name: "Salesman",
      initials: "SM",
      todaySales: 0,
      monthSales: 0,
      productsSold: 0,
      remainingStock: 0,
      stockItems: [],
      lowStock: [],
    });

  useEffect(() => {
    fetchDashboard();

    setupRealtime();
  }, []);

  const fetchDashboard = async () => {
    try {
      setLoading(true);

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) return;

      /* Employee */
      const {
        data: employeeData,
      } = await supabase
        .from("employees")
        .select("*")
        .eq("email", user.email)
        .single();

      if (!employeeData) return;

      /* Sales */
      const {
        data: salesData,
      } = await supabase
        .from("sales")
        .select("*");

      /* Assigned Stock */
      const {
        data: stockData,
      } = await supabase
        .from(
          "inventory_assignments"
        )
        .select(`
          *,
          products(
            name
          )
        `)
        .eq(
          "employee_id",
          employeeData.id
        );

      const today = new Date();

      const todaySales =
        salesData?.reduce(
          (sum, item) => {
            const saleDate =
              new Date(
                item.created_at
              );

            const sameDay =
              saleDate.toDateString() ===
              today.toDateString();

            return sameDay
              ? sum +
                  Number(
                    item.total_price ||
                      0
                  )
              : sum;
          },
          0
        ) || 0;

      const monthSales =
        salesData?.reduce(
          (sum, item) => {
            const saleDate =
              new Date(
                item.created_at
              );

            const sameMonth =
              saleDate.getMonth() ===
                today.getMonth() &&
              saleDate.getFullYear() ===
                today.getFullYear();

            return sameMonth
              ? sum +
                  Number(
                    item.total_price ||
                      0
                  )
              : sum;
          },
          0
        ) || 0;

      const productsSold =
        salesData?.reduce(
          (sum, item) =>
            sum +
            Number(
              item.quantity || 0
            ),
          0
        ) || 0;

      const remainingStock =
        stockData?.reduce(
          (sum, item) =>
            sum +
            Number(
              item.remaining_quantity ||
                0
            ),
          0
        ) || 0;

      const lowStock =
        stockData?.filter(
          (item) =>
            item.remaining_quantity <=
            10
        ) || [];

      const initials =
        employeeData.full_name
          ?.split(" ")
          ?.map((x) => x[0])
          ?.join("")
          ?.slice(0, 2) || "SM";

      setDashboard({
        name:
          employeeData.full_name,
        initials,
        todaySales,
        monthSales,
        productsSold,
        remainingStock,
        stockItems: stockData || [],
        lowStock,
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
      .channel("salesman-live")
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

  const onRefresh = useCallback(() => {
    setRefreshing(true);

    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <View
        style={
          styles.loadingContainer
        }
      >
        <ActivityIndicator
          size="large"
          color="#123D2A"
        />
      </View>
    );
  }

  return (
    <SafeAreaView
      style={styles.safeArea}
    >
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
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text
              style={styles.welcome}
            >
              Welcome Back 👋
            </Text>

            <Text style={styles.name}>
              {dashboard.name}
            </Text>
          </View>

          <View
            style={
              styles.profileCircle
            }
          >
            <Text
              style={
                styles.profileText
              }
            >
              {dashboard.initials}
            </Text>
          </View>
        </View>

        {/* Stats */}
        <SectionHeader title="Sales Overview" />

        <View style={styles.statsRow}>
          <StatCard
            title="Today Sales"
            value={`Rs. ${dashboard.todaySales}`}
            icon="cash"
          />

          <StatCard
            title="Month Sales"
            value={`Rs. ${dashboard.monthSales}`}
            icon="stats-chart"
          />
        </View>

        <View style={styles.statsRow}>
          <StatCard
            title="Products Sold"
            value={`${dashboard.productsSold}`}
            icon="cube"
          />

          <StatCard
            title="Remaining Stock"
            value={`${dashboard.remainingStock}`}
            icon="layers"
          />
        </View>

        {/* Quick Actions */}
        <SectionHeader title="Quick Actions" />

        <QuickActionButton
          title="Add New Sale"
          icon="add-circle"
          onPress={() =>
            navigation.navigate(
              "AddSale"
            )
          }
        />

        <QuickActionButton
          title="View My Stock"
          icon="cube"
          onPress={() =>
            navigation.navigate(
              "MyStock"
            )
          }
        />

        <QuickActionButton
          title="Sales History"
          icon="receipt"
          onPress={() =>
            navigation.navigate(
              "SalesHistory"
            )
          }
        />

        {/* Stock Section */}
        <SectionHeader
          title="Current Stock"
          actionText="Live"
        />

        <View style={styles.stockCard}>
          {dashboard.stockItems
            .length === 0 ? (
            <Text
              style={styles.emptyText}
            >
              No assigned stock.
            </Text>
          ) : (
            dashboard.stockItems.map(
              (item, index) => (
                <View
                  key={item.id}
                >
                  <View
                    style={
                      styles.stockItem
                    }
                  >
                    <Text
                      style={
                        styles.stockName
                      }
                    >
                      {
                        item.products
                          ?.name
                      }
                    </Text>

                    <Text
                      style={
                        styles.stockQty
                      }
                    >
                      {
                        item.remaining_quantity
                      }{" "}
                      Straws
                    </Text>
                  </View>

                  {index !==
                    dashboard
                      .stockItems
                      .length -
                      1 && (
                    <View
                      style={
                        styles.divider
                      }
                    />
                  )}
                </View>
              )
            )
          )}
        </View>

        {/* Low Stock */}
        {dashboard.lowStock
          .length > 0 && (
          <View
            style={styles.alertBox}
          >
            <Text
              style={
                styles.alertTitle
              }
            >
              ⚠ Low Stock Alert
            </Text>

            {dashboard.lowStock.map(
              (item) => (
                <Text
                  key={item.id}
                  style={
                    styles.alertText
                  }
                >
                  {
                    item.products
                      ?.name
                  }{" "}
                  stock is getting low.
                </Text>
              )
            )}
          </View>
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
  text: "#1E1E1E",
  gray: "#777",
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

  header: {
    marginTop: 20,
    flexDirection: "row",
    justifyContent:
      "space-between",
    alignItems: "center",
  },

  welcome: {
    fontSize: 15,
    color: COLORS.gray,
    marginBottom: 4,
  },

  name: {
    fontSize: 28,
    fontWeight: "900",
    color: COLORS.green,
  },

  profileCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor:
      COLORS.green,
    justifyContent: "center",
    alignItems: "center",
  },

  profileText: {
    color: COLORS.white,
    fontWeight: "800",
    fontSize: 16,
  },

  statsRow: {
    flexDirection: "row",
    marginTop: 4,
  },

  stockCard: {
    backgroundColor:
      COLORS.green,
    borderRadius: 24,
    padding: 20,
    marginTop: 6,
  },

  stockItem: {
    flexDirection: "row",
    justifyContent:
      "space-between",
    alignItems: "center",
    paddingVertical: 6,
  },

  stockName: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: "600",
  },

  stockQty: {
    color: COLORS.gold,
    fontSize: 15,
    fontWeight: "800",
  },

  divider: {
    height: 1,
    backgroundColor:
      "rgba(255,255,255,0.15)",
    marginVertical: 10,
  },

  alertBox: {
    backgroundColor: "#FFF5D9",
    borderRadius: 18,
    padding: 18,
    marginTop: 18,
    borderWidth: 1,
    borderColor: COLORS.gold,
  },

  alertTitle: {
    color: COLORS.green,
    fontSize: 16,
    fontWeight: "800",
    marginBottom: 6,
  },

  alertText: {
    color: "#444",
    fontSize: 14,
    lineHeight: 22,
    marginTop: 4,
  },

  emptyText: {
    color: COLORS.white,
    textAlign: "center",
  },
});