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
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
  RefreshControl,
  Alert,
  TextInput,
} from "react-native";

import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import * as FileSystem from "expo-file-system";

import CustomHeader from "../components/CustomHeader";
import SectionHeader from "../components/SectionHeader";
import StatCard from "../components/StatCard";
import { supabase } from "../lib/supabase";

export default function SalesReportScreen({ navigation }) {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [sales, setSales] = useState([]);

  const [search, setSearch] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState("All");

  useEffect(() => {
    fetchReports();

    const channel = supabase
      .channel("reports-live")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "sales",
        },
        () => fetchReports()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchReports = async () => {
    try {
      setLoading(true);

      const { data, error } = await supabase
        .from("sales")
        .select(`
          *,
          products(name, image_url)
        `)
        .order("id", { ascending: false });

      if (error) {
        console.log(error.message);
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

  const filteredSales = useMemo(() => {
    const today = new Date();

    return sales.filter((item) => {
      const keyword = search.toLowerCase();
      const saleDate = new Date(item.created_at);

      const matchSearch =
        item.customer_name?.toLowerCase().includes(keyword) ||
        item.payment_status?.toLowerCase().includes(keyword) ||
        item.products?.name?.toLowerCase().includes(keyword);

      const matchPayment =
        paymentFilter === "All" ||
        item.payment_status === paymentFilter.toLowerCase();

      let matchDate = true;

      if (dateFilter === "Today") {
        matchDate = saleDate.toDateString() === today.toDateString();
      }

      if (dateFilter === "This Month") {
        matchDate =
          saleDate.getMonth() === today.getMonth() &&
          saleDate.getFullYear() === today.getFullYear();
      }

      return matchSearch && matchPayment && matchDate;
    });
  }, [sales, search, paymentFilter, dateFilter]);

  const summary = useMemo(() => {
    const today = new Date();

    const todaySales = sales.reduce((sum, item) => {
      const date = new Date(item.created_at);
      return date.toDateString() === today.toDateString()
        ? sum + Number(item.total_price || 0)
        : sum;
    }, 0);

    const monthlySales = sales.reduce((sum, item) => {
      const date = new Date(item.created_at);
      return date.getMonth() === today.getMonth() &&
        date.getFullYear() === today.getFullYear()
        ? sum + Number(item.total_price || 0)
        : sum;
    }, 0);

    const revenue = filteredSales.reduce(
      (sum, item) => sum + Number(item.total_price || 0),
      0
    );

    const pending = filteredSales.reduce(
      (sum, item) =>
        item.payment_status === "pending"
          ? sum + Number(item.total_price || 0)
          : sum,
      0
    );

    const totalQty = filteredSales.reduce(
      (sum, item) => sum + Number(item.quantity || 0),
      0
    );

    return {
      todaySales,
      monthlySales,
      revenue,
      pending,
      totalQty,
      records: filteredSales.length,
    };
  }, [sales, filteredSales]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchReports();
  }, []);

  const clearFilters = () => {
    setSearch("");
    setPaymentFilter("All");
    setDateFilter("All");
  };

  const exportPDF = async () => {
    try {
      setExporting(true);

      const rows = filteredSales
        .map(
          (item, index) => `
          <tr>
            <td>${index + 1}</td>
            <td>${item.customer_name || ""}</td>
            <td>${item.products?.name || "Product"}</td>
            <td>${item.quantity || 0}</td>
            <td>Rs. ${item.total_price || 0}</td>
            <td>${item.payment_status || ""}</td>
            <td>${new Date(item.created_at).toLocaleString()}</td>
          </tr>
        `
        )
        .join("");

      const html = `
        <html>
          <head>
            <style>
              body {
                font-family: Arial;
                padding: 24px;
                color: #123D2A;
              }

              h1 {
                color: #123D2A;
                margin-bottom: 4px;
              }

              .subtitle {
                color: #666;
                margin-bottom: 20px;
              }

              .summary {
                display: flex;
                flex-wrap: wrap;
                gap: 10px;
                margin-bottom: 22px;
              }

              .box {
                border: 1px solid #ddd;
                border-radius: 10px;
                padding: 12px;
                width: 45%;
              }

              .label {
                color: #777;
                font-size: 12px;
              }

              .value {
                font-size: 18px;
                font-weight: bold;
                margin-top: 5px;
              }

              table {
                width: 100%;
                border-collapse: collapse;
                margin-top: 15px;
              }

              th {
                background: #123D2A;
                color: #F6C343;
                padding: 10px;
                font-size: 12px;
              }

              td {
                border: 1px solid #ddd;
                padding: 9px;
                font-size: 12px;
              }
            </style>
          </head>

          <body>
            <h1>D Company Sales Report</h1>
            <div class="subtitle">
              Generated: ${new Date().toLocaleString()}
            </div>

            <div class="summary">
              <div class="box">
                <div class="label">Today Sales</div>
                <div class="value">Rs. ${summary.todaySales}</div>
              </div>

              <div class="box">
                <div class="label">Monthly Sales</div>
                <div class="value">Rs. ${summary.monthlySales}</div>
              </div>

              <div class="box">
                <div class="label">Filtered Revenue</div>
                <div class="value">Rs. ${summary.revenue}</div>
              </div>

              <div class="box">
                <div class="label">Pending Amount</div>
                <div class="value">Rs. ${summary.pending}</div>
              </div>

              <div class="box">
                <div class="label">Records</div>
                <div class="value">${summary.records}</div>
              </div>

              <div class="box">
                <div class="label">Sold Quantity</div>
                <div class="value">${summary.totalQty}</div>
              </div>
            </div>

            <h2>Sales Activity</h2>

            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Customer</th>
                  <th>Product</th>
                  <th>Qty</th>
                  <th>Total</th>
                  <th>Payment</th>
                  <th>Date</th>
                </tr>
              </thead>

              <tbody>
                ${rows}
              </tbody>
            </table>
          </body>
        </html>
      `;

      const { uri } = await Print.printToFileAsync({
        html,
      });

      await Sharing.shareAsync(uri, {
        mimeType: "application/pdf",
        dialogTitle: "Share Sales Report PDF",
        UTI: "com.adobe.pdf",
      });
    } catch (err) {
      Alert.alert("Export Failed", err.message);
    } finally {
      setExporting(false);
    }
  };

  const exportExcel = async () => {
    try {
      setExporting(true);

      const header =
        "Customer,Product,Quantity,Total Price,Payment Status,Date\n";

      const rows = filteredSales
        .map((item) => {
          const customer = `"${item.customer_name || ""}"`;
          const product = `"${item.products?.name || "Product"}"`;
          const quantity = item.quantity || 0;
          const total = item.total_price || 0;
          const payment = item.payment_status || "";
          const date = new Date(item.created_at).toLocaleString();

          return `${customer},${product},${quantity},${total},${payment},"${date}"`;
        })
        .join("\n");

      const csv = header + rows;

      const fileUri =
        FileSystem.documentDirectory + "sales_report.csv";

      await FileSystem.writeAsStringAsync(fileUri, csv, {
        encoding: FileSystem.EncodingType.UTF8,
      });

      await Sharing.shareAsync(fileUri, {
        mimeType: "text/csv",
        dialogTitle: "Share Sales Report CSV",
      });
    } catch (err) {
      Alert.alert("Export Failed", err.message);
    } finally {
      setExporting(false);
    }
  };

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
        title="Sales Reports"
        subtitle="Live analytics & reports"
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
        <SectionHeader title="Report Summary" />

        <View style={styles.statsRow}>
          <StatCard
            title="Today Sales"
            value={`Rs. ${summary.todaySales}`}
            icon="cash"
          />
          <StatCard
            title="Monthly Sales"
            value={`Rs. ${summary.monthlySales}`}
            icon="bar-chart"
          />
        </View>

        <View style={styles.statsRow}>
          <StatCard
            title="Revenue"
            value={`Rs. ${summary.revenue}`}
            icon="trending-up"
          />
          <StatCard
            title="Pending"
            value={`Rs. ${summary.pending}`}
            icon="wallet"
          />
        </View>

        <View style={styles.statsRow}>
          <StatCard
            title="Records"
            value={`${summary.records}`}
            icon="document-text"
          />
          <StatCard
            title="Sold Qty"
            value={`${summary.totalQty}`}
            icon="cube"
          />
        </View>

        <SectionHeader title="Search & Filters" />

        <View style={styles.card}>
          <TextInput
            style={styles.searchInput}
            placeholder="Search customer, product, payment..."
            value={search}
            onChangeText={setSearch}
          />

          <Text style={styles.filterTitle}>Date</Text>

          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {["All", "Today", "This Month"].map((item) => (
              <TouchableOpacity
                key={item}
                style={[
                  styles.filterChip,
                  dateFilter === item && styles.activeChip,
                ]}
                onPress={() => setDateFilter(item)}
              >
                <Text
                  style={[
                    styles.filterText,
                    dateFilter === item && styles.activeChipText,
                  ]}
                >
                  {item}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <Text style={styles.filterTitle}>Payment</Text>

          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {["All", "Paid", "Partial", "Pending"].map((item) => (
              <TouchableOpacity
                key={item}
                style={[
                  styles.filterChip,
                  paymentFilter === item && styles.activeChip,
                ]}
                onPress={() => setPaymentFilter(item)}
              >
                <Text
                  style={[
                    styles.filterText,
                    paymentFilter === item && styles.activeChipText,
                  ]}
                >
                  {item}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <TouchableOpacity style={styles.clearButton} onPress={clearFilters}>
            <Text style={styles.clearText}>Clear Filters</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.exportRow}>
          <TouchableOpacity
            style={styles.exportButton}
            onPress={exportPDF}
            disabled={exporting}
          >
            <Text style={styles.exportText}>
              {exporting ? "Exporting..." : "Export PDF"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.exportButtonGold}
            onPress={exportExcel}
            disabled={exporting}
          >
            <Text style={styles.exportTextGold}>
              {exporting ? "Exporting..." : "Export CSV"}
            </Text>
          </TouchableOpacity>
        </View>

        <SectionHeader
          title="Sales Activity"
          actionText={`${filteredSales.length} Records`}
        />

        {filteredSales.length === 0 ? (
          <View style={styles.card}>
            <Text style={styles.emptyText}>No sales data available.</Text>
          </View>
        ) : (
          filteredSales.map((item) => (
            <View key={item.id} style={styles.saleCard}>
              <View style={styles.saleTop}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.employee}>{item.customer_name}</Text>

                  <Text style={styles.product}>
                    {item.products?.name || "Product"}
                  </Text>
                </View>

                <View
                  style={[
                    styles.statusBadge,
                    item.payment_status === "paid"
                      ? styles.paidBadge
                      : item.payment_status === "partial"
                      ? styles.partialBadge
                      : styles.pendingBadge,
                  ]}
                >
                  <Text
                    style={[
                      styles.statusText,
                      item.payment_status === "paid"
                        ? styles.paidText
                        : item.payment_status === "partial"
                        ? styles.partialText
                        : styles.pendingText,
                    ]}
                  >
                    {item.payment_status}
                  </Text>
                </View>
              </View>

              <View style={styles.saleInfoRow}>
                <Text style={styles.saleInfo}>{item.quantity} Straws</Text>
                <Text style={styles.salePrice}>Rs. {item.total_price}</Text>
              </View>

              <Text style={styles.date}>
                {new Date(item.created_at).toLocaleString()}
              </Text>
            </View>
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

  card: {
    backgroundColor: COLORS.white,
    borderRadius: 24,
    padding: 18,
    elevation: 3,
  },

  searchInput: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: "#E1E5DF",
    borderRadius: 16,
    padding: 15,
    fontSize: 15,
    color: "#111",
    marginBottom: 14,
  },

  filterTitle: {
    color: COLORS.green,
    fontWeight: "900",
    marginTop: 8,
    marginBottom: 10,
  },

  filterChip: {
    backgroundColor: "#EEF0EC",
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 22,
    marginRight: 10,
    marginBottom: 8,
  },

  activeChip: {
    backgroundColor: COLORS.green,
  },

  filterText: {
    color: COLORS.green,
    fontWeight: "900",
  },

  activeChipText: {
    color: COLORS.gold,
  },

  clearButton: {
    borderWidth: 1,
    borderColor: COLORS.green,
    padding: 15,
    borderRadius: 18,
    marginTop: 12,
  },

  clearText: {
    color: COLORS.green,
    textAlign: "center",
    fontWeight: "900",
  },

  exportRow: {
    flexDirection: "row",
    marginTop: 18,
  },

  exportButton: {
    flex: 1,
    backgroundColor: COLORS.green,
    padding: 16,
    borderRadius: 18,
    marginRight: 8,
  },

  exportButtonGold: {
    flex: 1,
    backgroundColor: COLORS.gold,
    padding: 16,
    borderRadius: 18,
    marginLeft: 8,
  },

  exportText: {
    color: COLORS.gold,
    textAlign: "center",
    fontWeight: "900",
  },

  exportTextGold: {
    color: COLORS.green,
    textAlign: "center",
    fontWeight: "900",
  },

  saleCard: {
    backgroundColor: COLORS.white,
    borderRadius: 24,
    padding: 18,
    marginBottom: 16,
    elevation: 3,
  },

  saleTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  employee: {
    color: COLORS.green,
    fontWeight: "900",
    fontSize: 17,
  },

  product: {
    color: "#777",
    marginTop: 5,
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

  paidBadge: {
    backgroundColor: "#DFF5E8",
  },

  partialBadge: {
    backgroundColor: "#FFF2CC",
  },

  pendingBadge: {
    backgroundColor: "#FFE1E1",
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

  saleInfoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 16,
  },

  saleInfo: {
    color: "#777",
    fontWeight: "700",
  },

  salePrice: {
    color: COLORS.green,
    fontWeight: "900",
  },

  date: {
    color: "#999",
    marginTop: 12,
    fontSize: 12,
  },

  emptyText: {
    textAlign: "center",
    color: "#777",
    fontWeight: "700",
  },
});