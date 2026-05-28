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
  Image,
} from "react-native";

import CustomHeader from "../components/CustomHeader";
import SectionHeader from "../components/SectionHeader";

import { supabase } from "../lib/supabase";

export default function MyStockScreen({
  navigation,
}) {
  const [stockData, setStockData] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  useEffect(() => {
    fetchAssignedStock();

    const channel = setupRealtime();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchAssignedStock =
    async () => {
      try {
        setLoading(true);

        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user) return;

        const {
          data: employeeData,
        } = await supabase
          .from("employees")
          .select("*")
          .eq("email", user.email)
          .single();

        if (!employeeData) return;

        const {
          data: assignments,
          error,
        } = await supabase
          .from(
            "inventory_assignments"
          )
          .select(`
          *,
          products(
            id,
            name,
            minimum_price,
            image_url
          )
        `)
          .eq(
            "employee_id",
            employeeData.id
          )
          .order("id", {
            ascending: false,
          });

        if (error) {
          console.log(error);
          return;
        }

        setStockData(
          assignments || []
        );
      } catch (err) {
        console.log(err);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    };

  const setupRealtime = () => {
    return supabase
      .channel("my-stock-live")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table:
            "inventory_assignments",
        },
        () => {
          fetchAssignedStock();
        }
      )
      .subscribe();
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);

    fetchAssignedStock();
  }, []);

  const totalStock =
    stockData.reduce(
      (sum, item) =>
        sum +
        Number(
          item.remaining_quantity || 0
        ),
      0
    );

  const lowItems = stockData.filter(
    (item) =>
      item.remaining_quantity <= 10
  ).length;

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
        title="My Stock"
        subtitle="Assigned inventory"
        showBack
        onBackPress={() =>
          navigation.goBack()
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
        <SectionHeader
          title="Current Inventory"
          actionText={`${stockData.length} Products`}
        />

        {stockData.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>
              No assigned stock available.
            </Text>
          </View>
        ) : (
          stockData.map((item) => {
            const quantity =
              item.remaining_quantity;

            const status =
              quantity <= 10
                ? "Low"
                : quantity <= 20
                ? "Medium"
                : "Good";

            return (
              <View
                key={item.id}
                style={styles.stockCard}
              >
                <View
                  style={styles.topRow}
                >
                  <View
                    style={
                      styles.productInfoRow
                    }
                  >
                    {item.products
                      ?.image_url ? (
                      <Image
                        source={{
                          uri: item.products
                            .image_url,
                        }}
                        style={
                          styles.productImage
                        }
                      />
                    ) : (
                      <View
                        style={
                          styles.productIcon
                        }
                      >
                        <Text
                          style={
                            styles.productIconText
                          }
                        >
                          {item.products?.name
                            ?.charAt(0)
                            ?.toUpperCase() ||
                            "P"}
                        </Text>
                      </View>
                    )}

                    <View style={{ flex: 1 }}>
                      <Text
                        style={
                          styles.productName
                        }
                      >
                        {
                          item.products
                            ?.name
                        }
                      </Text>

                      <Text
                        style={
                          styles.stockLabel
                        }
                      >
                        Available Quantity
                      </Text>
                    </View>
                  </View>

                  <View
                    style={[
                      styles.statusBadge,

                      status === "Low"
                        ? styles.lowBadge
                        : status ===
                          "Medium"
                        ? styles.mediumBadge
                        : styles.goodBadge,
                    ]}
                  >
                    <Text
                      style={
                        styles.statusText
                      }
                    >
                      {status}
                    </Text>
                  </View>
                </View>

                <Text
                  style={styles.quantity}
                >
                  {quantity} Straws
                </Text>

                <Text
                  style={
                    styles.priceText
                  }
                >
                  Minimum Price: Rs.{" "}
                  {
                    item.products
                      ?.minimum_price
                  }
                </Text>

                <View
                  style={
                    styles.progressBackground
                  }
                >
                  <View
                    style={[
                      styles.progressFill,

                      {
                        width:
                          status ===
                          "Low"
                            ? "25%"
                            : status ===
                              "Medium"
                            ? "55%"
                            : "85%",
                      },
                    ]}
                  />
                </View>

                <TouchableOpacity
                  style={
                    styles.sellButton
                  }
                  activeOpacity={0.85}
                  onPress={() =>
                    navigation.navigate(
                      "AddSale",
                      {
                        product:
                          item.products,
                        assignment: item,
                      }
                    )
                  }
                >
                  <Text
                    style={
                      styles.sellButtonText
                    }
                  >
                    Add Sale
                  </Text>
                </TouchableOpacity>
              </View>
            );
          })
        )}

        <SectionHeader title="Stock Summary" />

        <View style={styles.summaryCard}>
          <View
            style={styles.summaryItem}
          >
            <Text
              style={
                styles.summaryValue
              }
            >
              {totalStock}
            </Text>

            <Text
              style={
                styles.summaryLabel
              }
            >
              Total Stock
            </Text>
          </View>

          <View
            style={
              styles.summaryDivider
            }
          />

          <View
            style={styles.summaryItem}
          >
            <Text
              style={
                styles.summaryValue
              }
            >
              {lowItems}
            </Text>

            <Text
              style={
                styles.summaryLabel
              }
            >
              Low Items
            </Text>
          </View>

          <View
            style={
              styles.summaryDivider
            }
          />

          <View
            style={styles.summaryItem}
          >
            <Text
              style={
                styles.summaryValue
              }
            >
              {stockData.length}
            </Text>

            <Text
              style={
                styles.summaryLabel
              }
            >
              Products
            </Text>
          </View>
        </View>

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

  stockCard: {
    backgroundColor: COLORS.white,
    borderRadius: 24,
    padding: 18,
    marginBottom: 16,
    elevation: 3,
  },

  topRow: {
    flexDirection: "row",
    justifyContent:
      "space-between",
    alignItems: "center",
  },

  productInfoRow: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginRight: 10,
  },

  productImage: {
    width: 56,
    height: 56,
    borderRadius: 18,
    marginRight: 12,
    backgroundColor: "#EEF0EC",
  },

  productIcon: {
    width: 56,
    height: 56,
    borderRadius: 18,
    marginRight: 12,
    backgroundColor: COLORS.green,
    justifyContent: "center",
    alignItems: "center",
  },

  productIconText: {
    color: COLORS.gold,
    fontSize: 20,
    fontWeight: "900",
  },

  productName: {
    color: COLORS.green,
    fontSize: 18,
    fontWeight: "900",
  },

  stockLabel: {
    color: "#777",
    marginTop: 5,
    fontSize: 13,
  },

  quantity: {
    color: COLORS.green,
    fontSize: 26,
    fontWeight: "900",
    marginTop: 18,
  },

  priceText: {
    color: "#777",
    marginTop: 8,
    fontWeight: "700",
  },

  progressBackground: {
    height: 10,
    backgroundColor: "#E5E5E5",
    borderRadius: 20,
    marginTop: 16,
    overflow: "hidden",
  },

  progressFill: {
    height: 10,
    backgroundColor: COLORS.gold,
    borderRadius: 20,
  },

  sellButton: {
    backgroundColor: COLORS.green,
    paddingVertical: 14,
    borderRadius: 16,
    marginTop: 20,
  },

  sellButtonText: {
    color: COLORS.gold,
    textAlign: "center",
    fontSize: 15,
    fontWeight: "900",
  },

  statusBadge: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
  },

  goodBadge: {
    backgroundColor: "#DDF5E4",
  },

  mediumBadge: {
    backgroundColor: "#FFF1D6",
  },

  lowBadge: {
    backgroundColor: "#FFE1E1",
  },

  statusText: {
    fontWeight: "800",
    color: COLORS.green,
    fontSize: 12,
  },

  summaryCard: {
    backgroundColor: COLORS.green,
    borderRadius: 24,
    padding: 20,
    flexDirection: "row",
    justifyContent:
      "space-between",
    alignItems: "center",
  },

  summaryItem: {
    flex: 1,
    alignItems: "center",
  },

  summaryValue: {
    color: COLORS.gold,
    fontSize: 28,
    fontWeight: "900",
  },

  summaryLabel: {
    color: COLORS.white,
    marginTop: 6,
    fontSize: 13,
  },

  summaryDivider: {
    width: 1,
    height: 45,
    backgroundColor:
      "rgba(255,255,255,0.2)",
  },

  emptyCard: {
    backgroundColor: COLORS.white,
    borderRadius: 22,
    padding: 30,
    alignItems: "center",
    marginBottom: 20,
  },

  emptyText: {
    color: "#777",
    fontSize: 14,
  },
});