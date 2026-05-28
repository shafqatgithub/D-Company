import React, {
  useEffect,
  useState,
  useCallback,
  useMemo,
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
import SectionHeader from "../components/SectionHeader";
import StatCard from "../components/StatCard";
import { supabase } from "../lib/supabase";

export default function AnalyticsScreen({ navigation }) {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [sales, setSales] = useState([]);
  const [products, setProducts] = useState([]);

  useEffect(() => {
    fetchAnalytics();

    const channel = supabase
      .channel("analytics-live")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "sales",
        },
        () => fetchAnalytics()
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "products",
        },
        () => fetchAnalytics()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);

      const { data: salesData, error: salesError } = await supabase
        .from("sales")
        .select(`
          *,
          products(name)
        `)
        .order("id", { ascending: false });

      if (salesError) {
        console.log(salesError.message);
        return;
      }

      const { data: productData, error: productError } = await supabase
        .from("products")
        .select("*")
        .order("id", { ascending: true });

      if (productError) {
        console.log(productError.message);
        return;
      }

      setSales(salesData || []);
      setProducts(productData || []);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const analytics = useMemo(() => {
    const today = new Date();

    const totalRevenue = sales.reduce(
      (sum, item) => sum + Number(item.total_price || 0),
      0
    );

    const todayRevenue = sales.reduce((sum, item) => {
      const date = new Date(item.created_at);

      return date.toDateString() === today.toDateString()
        ? sum + Number(item.total_price || 0)
        : sum;
    }, 0);

    const monthlyRevenue = sales.reduce((sum, item) => {
      const date = new Date(item.created_at);

      return date.getMonth() === today.getMonth() &&
        date.getFullYear() === today.getFullYear()
        ? sum + Number(item.total_price || 0)
        : sum;
    }, 0);

    const totalQty = sales.reduce(
      (sum, item) => sum + Number(item.quantity || 0),
      0
    );

    const lowStock = products.filter(
      (item) => Number(item.stock || 0) <= 10
    ).length;

    const productMap = {};

    sales.forEach((sale) => {
      const name = sale.products?.name || "Unknown";

      if (!productMap[name]) {
        productMap[name] = {
          qty: 0,
          revenue: 0,
        };
      }

      productMap[name].qty += Number(sale.quantity || 0);
      productMap[name].revenue += Number(sale.total_price || 0);
    });

    const productPerformance = Object.entries(productMap)
      .map(([name, data]) => ({
        name,
        qty: data.qty,
        revenue: data.revenue,
      }))
      .sort((a, b) => b.qty - a.qty);

    const bestProduct = productPerformance[0]?.name || "N/A";

    const paidAmount = sales.reduce(
      (sum, item) =>
        item.payment_status === "paid"
          ? sum + Number(item.total_price || 0)
          : sum,
      0
    );

    const pendingAmount = sales.reduce(
      (sum, item) =>
        item.payment_status === "pending"
          ? sum + Number(item.total_price || 0)
          : sum,
      0
    );

    const partialAmount = sales.reduce(
      (sum, item) =>
        item.payment_status === "partial"
          ? sum + Number(item.total_price || 0)
          : sum,
      0
    );

    const monthNames = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];

    const monthlyMap = {};

    sales.forEach((sale) => {
      const date = new Date(sale.created_at);
      const month = monthNames[date.getMonth()];

      if (!monthlyMap[month]) {
        monthlyMap[month] = 0;
      }

      monthlyMap[month] += Number(sale.total_price || 0);
    });

    const monthlyData = Object.entries(monthlyMap).map(([month, value]) => ({
      month,
      value,
    }));

    return {
      totalRevenue,
      todayRevenue,
      monthlyRevenue,
      totalSales: sales.length,
      totalProducts: products.length,
      totalQty,
      lowStock,
      bestProduct,
      productPerformance,
      paidAmount,
      pendingAmount,
      partialAmount,
      monthlyData,
    };
  }, [sales, products]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchAnalytics();
  }, []);

  const maxValue = Math.max(
    ...analytics.monthlyData.map((x) => x.value),
    1
  );

  const totalProductQty = Math.max(
    analytics.productPerformance.reduce((sum, item) => sum + item.qty, 0),
    1
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#123D2A" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <CustomHeader
        title="Analytics"
        subtitle="Live business insights"
        showMenu
        onMenuPress={() => navigation.openDrawer?.()}
        onNotificationPress={() => navigation.navigate("Notifications")}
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
        <SectionHeader title="Growth Overview" />

        <View style={styles.statsRow}>
          <StatCard
            title="Revenue"
            value={`Rs. ${analytics.totalRevenue}`}
            icon="trending-up"
          />

          <StatCard
            title="Today"
            value={`Rs. ${analytics.todayRevenue}`}
            icon="cash"
          />
        </View>

        <View style={styles.statsRow}>
          <StatCard
            title="Monthly"
            value={`Rs. ${analytics.monthlyRevenue}`}
            icon="bar-chart"
          />

          <StatCard
            title="Sales"
            value={`${analytics.totalSales}`}
            icon="stats-chart"
          />
        </View>

        <View style={styles.statsRow}>
          <StatCard
            title="Sold Qty"
            value={`${analytics.totalQty}`}
            icon="cube"
          />

          <StatCard
            title="Low Stock"
            value={`${analytics.lowStock}`}
            icon="warning"
          />
        </View>

        <SectionHeader title="Best Product" />

        <View style={styles.highlightCard}>
          <Text style={styles.highlightLabel}>Top Selling Product</Text>
          <Text style={styles.highlightValue}>{analytics.bestProduct}</Text>
        </View>

        <SectionHeader title="Monthly Revenue" />

        <View style={styles.chartCard}>
          {analytics.monthlyData.length === 0 ? (
            <Text style={styles.emptyText}>No sales data available.</Text>
          ) : (
            analytics.monthlyData.map((item, index) => {
              const height = (item.value / maxValue) * 120;

              return (
                <View key={index} style={styles.barWrapper}>
                  <View style={[styles.bar, { height }]} />

                  <Text style={styles.barLabel}>{item.month}</Text>
                </View>
              );
            })
          )}
        </View>

        <SectionHeader title="Product Performance" />

        <View style={styles.card}>
          {analytics.productPerformance.length === 0 ? (
            <Text style={styles.emptyText}>No product sales yet.</Text>
          ) : (
            analytics.productPerformance.map((item, index) => {
              const percentage = Math.round((item.qty / totalProductQty) * 100);

              return (
                <ProgressItem
                  key={index}
                  title={item.name}
                  value={`${percentage}%`}
                  subtitle={`${item.qty} sold • Rs. ${item.revenue}`}
                />
              );
            })
          )}
        </View>

        <SectionHeader title="Payment Summary" />

        <View style={styles.card}>
          <ReportRow title="Paid Amount" value={`Rs. ${analytics.paidAmount}`} />
          <ReportRow
            title="Pending Amount"
            value={`Rs. ${analytics.pendingAmount}`}
            danger
          />
          <ReportRow
            title="Partial Amount"
            value={`Rs. ${analytics.partialAmount}`}
            warning
          />
        </View>

        <SectionHeader title="Inventory Overview" />

        <View style={styles.card}>
          <ReportRow
            title="Total Products"
            value={`${analytics.totalProducts}`}
          />

          <ReportRow
            title="Low Stock Products"
            value={`${analytics.lowStock}`}
            danger
          />

          <ReportRow
            title="Total Sales Records"
            value={`${analytics.totalSales}`}
          />

          <ReportRow
            title="Total Revenue"
            value={`Rs. ${analytics.totalRevenue}`}
          />
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function ProgressItem({ title, value, subtitle }) {
  return (
    <View style={styles.progressItem}>
      <View style={styles.progressTop}>
        <View style={{ flex: 1 }}>
          <Text style={styles.progressTitle}>{title}</Text>
          <Text style={styles.progressSubtitle}>{subtitle}</Text>
        </View>

        <Text style={styles.progressValue}>{value}</Text>
      </View>

      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: value }]} />
      </View>
    </View>
  );
}

function ReportRow({ title, value, danger, warning }) {
  return (
    <View style={styles.reportRow}>
      <Text style={styles.reportTitle}>{title}</Text>

      <Text
        style={[
          styles.reportValue,
          danger && styles.dangerText,
          warning && styles.warningText,
        ]}
      >
        {value}
      </Text>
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

  statsRow: {
    flexDirection: "row",
    marginTop: 4,
  },

  highlightCard: {
    backgroundColor: COLORS.green,
    padding: 22,
    borderRadius: 24,
    elevation: 3,
  },

  highlightLabel: {
    color: COLORS.gold,
    fontWeight: "800",
    fontSize: 13,
  },

  highlightValue: {
    color: COLORS.white,
    fontSize: 22,
    fontWeight: "900",
    marginTop: 8,
  },

  chartCard: {
    height: 190,
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    backgroundColor: COLORS.white,
    borderRadius: 24,
    padding: 18,
    elevation: 3,
  },

  barWrapper: {
    alignItems: "center",
  },

  bar: {
    width: 26,
    backgroundColor: COLORS.green,
    borderRadius: 14,
  },

  barLabel: {
    color: "#777",
    marginTop: 8,
    fontSize: 11,
    fontWeight: "700",
  },

  card: {
    backgroundColor: COLORS.white,
    borderRadius: 24,
    padding: 18,
    elevation: 3,
  },

  progressItem: {
    marginBottom: 18,
  },

  progressTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },

  progressTitle: {
    color: COLORS.green,
    fontWeight: "900",
  },

  progressSubtitle: {
    color: "#777",
    marginTop: 4,
    fontSize: 12,
    fontWeight: "700",
  },

  progressValue: {
    color: COLORS.green,
    fontWeight: "900",
  },

  progressTrack: {
    height: 10,
    backgroundColor: "#EEF0EC",
    borderRadius: 10,
    overflow: "hidden",
  },

  progressFill: {
    height: 10,
    backgroundColor: COLORS.gold,
    borderRadius: 10,
  },

  reportRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#EEF0EC",
  },

  reportTitle: {
    color: COLORS.green,
    fontWeight: "800",
  },

  reportValue: {
    color: COLORS.green,
    fontWeight: "900",
  },

  dangerText: {
    color: "#B3261E",
  },

  warningText: {
    color: "#9A6B00",
  },

  emptyText: {
    textAlign: "center",
    color: "#777",
    fontWeight: "700",
  },
});