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

import CustomHeader from "../components/CustomHeader";
import SectionHeader from "../components/SectionHeader";

import { supabase } from "../lib/supabase";

export default function SalesHistoryScreen({
  navigation,
}) {
  const [sales, setSales] = useState([]);

  const [loading, setLoading] = useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  useEffect(() => {
    fetchSales();

    setupRealtime();
  }, []);

  const fetchSales = async () => {
    try {
      setLoading(true);

      const { data, error } = await supabase
        .from("sales")
        .select(`
          *,
          products (
            name
          )
        `)
        .order("id", {
          ascending: false,
        });

      if (error) {
        console.log(error);
        return;
      }

      setSales(data || []);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchSales();
  }, []);

  const setupRealtime = () => {
    supabase
      .channel("sales-history")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "sales",
        },
        () => {
          fetchSales();
        }
      )
      .subscribe();
  };

  const totalSales = sales.reduce(
    (sum, item) =>
      sum + Number(item.total_price || 0),
    0
  );

  const totalOrders = sales.length;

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
        title="Sales History"
        subtitle="Live sales records"
        showBack
        onBackPress={() =>
          navigation.goBack()
        }
        onNotificationPress={() =>
          navigation.navigate("Notifications")
        }
      />

      <ScrollView
        style={styles.container}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={["#123D2A"]}
          />
        }
      >
        {/* Summary */}
        <SectionHeader title="Sales Summary" />

        <View style={styles.summaryRow}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryValue}>
              Rs. {totalSales}
            </Text>

            <Text style={styles.summaryLabel}>
              Total Sales
            </Text>
          </View>

          <View style={styles.summaryCard}>
            <Text style={styles.summaryValue}>
              {totalOrders}
            </Text>

            <Text style={styles.summaryLabel}>
              Orders
            </Text>
          </View>
        </View>

        {/* History */}
        <SectionHeader
          title="Recent Transactions"
          actionText="Live"
        />

        {sales.map((item) => {
          const productName =
            item.products?.name ||
            "Unknown Product";

          const saleDate = new Date(
            item.created_at
          );

          return (
            <TouchableOpacity
              key={item.id}
              style={styles.card}
              activeOpacity={0.9}
            >
              {/* Top */}
              <View style={styles.topRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.product}>
                    {productName}
                  </Text>

                  <Text style={styles.customer}>
                    {item.customer_name}
                  </Text>
                </View>

                <Text style={styles.price}>
                  Rs. {item.total_price}
                </Text>
              </View>

              {/* Quantity */}
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>
                  Quantity
                </Text>

                <Text style={styles.infoValue}>
                  {item.quantity} Straw
                </Text>
              </View>

              {/* Date */}
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>
                  Date & Time
                </Text>

                <Text style={styles.infoValue}>
                  {saleDate.toLocaleDateString()} •{" "}
                  {saleDate.toLocaleTimeString()}
                </Text>
              </View>

              {/* Bottom */}
              <View style={styles.bottomRow}>
                <View
                  style={[
                    styles.statusBadge,

                    item.payment_status ===
                    "paid"
                      ? styles.paidBadge
                      : item.payment_status ===
                        "partial"
                      ? styles.partialBadge
                      : styles.pendingBadge,
                  ]}
                >
                  <Text
                    style={[
                      styles.statusText,

                      item.payment_status ===
                      "paid"
                        ? styles.paidText
                        : item.payment_status ===
                          "partial"
                        ? styles.partialText
                        : styles.pendingText,
                    ]}
                  >
                    {item.payment_status}
                  </Text>
                </View>

                <TouchableOpacity
                  style={styles.viewButton}
                >
                  <Text
                    style={styles.viewButtonText}
                  >
                    View Details
                  </Text>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          );
        })}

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
    backgroundColor: COLORS.background,
    justifyContent: "center",
    alignItems: "center",
  },

  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  container: {
    flex: 1,
    paddingHorizontal: 18,
  },

  summaryRow: {
    flexDirection: "row",
    marginBottom: 8,
  },

  summaryCard: {
    flex: 1,
    backgroundColor: COLORS.green,
    padding: 20,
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
    marginTop: 8,
    fontSize: 13,
  },

  card: {
    backgroundColor: COLORS.white,
    borderRadius: 24,
    padding: 18,
    marginBottom: 16,
    elevation: 3,
  },

  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },

  product: {
    color: COLORS.green,
    fontSize: 18,
    fontWeight: "900",
  },

  customer: {
    color: "#777",
    marginTop: 5,
    fontSize: 13,
  },

  price: {
    color: COLORS.green,
    fontSize: 18,
    fontWeight: "900",
  },

  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 18,
  },

  infoLabel: {
    color: "#777",
    fontSize: 13,
  },

  infoValue: {
    color: COLORS.green,
    fontWeight: "700",
    fontSize: 13,
  },

  bottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 22,
  },

  statusBadge: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },

  paidBadge: {
    backgroundColor: "#DFF5E8",
  },

  partialBadge: {
    backgroundColor: "#FFF2CC",
  },

  pendingBadge: {
    backgroundColor: "#FFE1E1",
  },

  statusText: {
    fontSize: 12,
    fontWeight: "900",
    textTransform: "capitalize",
  },

  paidText: {
    color: "#0B7A3B",
  },

  partialText: {
    color: "#9A6B00",
  },

  pendingText: {
    color: "#B3261E",
  },

  viewButton: {
    backgroundColor: COLORS.green,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 14,
  },

  viewButtonText: {
    color: COLORS.gold,
    fontWeight: "800",
    fontSize: 12,
  },
});