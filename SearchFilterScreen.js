import React, { useEffect, useMemo, useState } from "react";

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  SafeAreaView,
} from "react-native";

import CustomHeader from "../components/CustomHeader";
import { supabase } from "../lib/supabase";

export default function SearchFilterScreen({
  navigation,
}) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const [products, setProducts] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [sales, setSales] = useState([]);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSearchData();
  }, []);

  const fetchSearchData = async () => {
    try {
      setLoading(true);

      const { data: productData } = await supabase
        .from("products")
        .select("*")
        .order("id", { ascending: false });

      const { data: employeeData } = await supabase
        .from("employees")
        .select("*")
        .order("id", { ascending: false });

      const { data: salesData } = await supabase
        .from("sales")
        .select(`
          *,
          products(name)
        `)
        .order("id", { ascending: false });

      setProducts(productData || []);
      setEmployees(employeeData || []);
      setSales(salesData || []);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  const results = useMemo(() => {
    const keyword = search.toLowerCase();

    const productResults = products
      .filter((item) => {
        if (filter !== "All" && filter !== "Products") return false;

        return (
          item.name?.toLowerCase().includes(keyword) ||
          item.breed?.toLowerCase().includes(keyword) ||
          item.category?.toLowerCase().includes(keyword)
        );
      })
      .map((item) => ({
        id: `product-${item.id}`,
        type: "Product",
        title: item.name,
        subtitle: `${item.stock || 0} stock • Rs. ${
          item.minimum_price || 0
        } minimum price`,
        raw: item,
      }));

    const employeeResults = employees
      .filter((item) => {
        if (filter !== "All" && filter !== "Employees") return false;

        return (
          item.full_name?.toLowerCase().includes(keyword) ||
          item.email?.toLowerCase().includes(keyword) ||
          item.role?.toLowerCase().includes(keyword)
        );
      })
      .map((item) => ({
        id: `employee-${item.id}`,
        type: "Employee",
        title: item.full_name,
        subtitle: `${item.role || "Employee"} • ${item.email || ""}`,
        raw: item,
      }));

    const saleResults = sales
      .filter((item) => {
        if (filter !== "All" && filter !== "Sales") return false;

        return (
          item.customer_name?.toLowerCase().includes(keyword) ||
          item.payment_status?.toLowerCase().includes(keyword) ||
          item.products?.name?.toLowerCase().includes(keyword)
        );
      })
      .map((item) => ({
        id: `sale-${item.id}`,
        type: "Sale",
        title: item.customer_name,
        subtitle: `${item.products?.name || "Product"} • Qty ${
          item.quantity
        } • Rs. ${item.total_price}`,
        raw: item,
      }));

    return [...productResults, ...employeeResults, ...saleResults];
  }, [search, filter, products, employees, sales]);

  const openResult = (item) => {
    if (item.type === "Product") {
      navigation.navigate("ProductDetail", {
        product: item.raw,
      });
      return;
    }

    if (item.type === "Employee") {
      navigation.navigate("EmployeeDetail", {
        employee: item.raw,
      });
      return;
    }

    if (item.type === "Sale") {
      navigation.navigate("SalesReport");
    }
  };

  const clearFilters = () => {
    setSearch("");
    setFilter("All");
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
        title="Search & Filters"
        subtitle="Find sales, employees and products"
        showBack
        onBackPress={() => navigation.goBack()}
        onNotificationPress={() => navigation.navigate("Notifications")}
      />

      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Search</Text>

          <TextInput
            style={styles.searchInput}
            placeholder="Search employee, product, customer..."
            value={search}
            onChangeText={setSearch}
          />

          <Text style={styles.sectionTitle}>Filters</Text>

          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {["All", "Products", "Employees", "Sales"].map((item) => (
              <TouchableOpacity
                key={item}
                style={[
                  styles.filterChip,
                  filter === item && styles.activeFilterChip,
                ]}
                onPress={() => setFilter(item)}
              >
                <Text
                  style={[
                    styles.filterText,
                    filter === item && styles.activeFilterText,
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

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>
            Search Results ({results.length})
          </Text>

          {results.length === 0 ? (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyText}>No results found.</Text>
            </View>
          ) : (
            results.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={styles.resultRow}
                activeOpacity={0.8}
                onPress={() => openResult(item)}
              >
                <View style={styles.resultLeft}>
                  <View
                    style={[
                      styles.typeBadge,
                      item.type === "Product"
                        ? styles.productBadge
                        : item.type === "Employee"
                        ? styles.employeeBadge
                        : styles.saleBadge,
                    ]}
                  >
                    <Text
                      style={[
                        styles.typeText,
                        item.type === "Product"
                          ? styles.productText
                          : item.type === "Employee"
                          ? styles.employeeText
                          : styles.saleText,
                      ]}
                    >
                      {item.type}
                    </Text>
                  </View>

                  <View style={{ flex: 1 }}>
                    <Text style={styles.resultTitle}>{item.title}</Text>
                    <Text style={styles.resultSubtitle}>{item.subtitle}</Text>
                  </View>
                </View>

                <Text style={styles.viewText}>View</Text>
              </TouchableOpacity>
            ))
          )}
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
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  loadingContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: "center",
    alignItems: "center",
  },

  container: {
    flex: 1,
  },

  card: {
    backgroundColor: COLORS.white,
    margin: 20,
    marginBottom: 0,
    padding: 20,
    borderRadius: 22,
    elevation: 2,
  },

  sectionTitle: {
    color: COLORS.green,
    fontSize: 20,
    fontWeight: "900",
    marginBottom: 14,
    marginTop: 6,
  },

  searchInput: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: "#E1E5DF",
    borderRadius: 16,
    padding: 15,
    fontSize: 15,
    marginBottom: 18,
    color: "#111",
  },

  filterChip: {
    backgroundColor: "#EEF0EC",
    paddingVertical: 11,
    paddingHorizontal: 18,
    borderRadius: 22,
    marginRight: 10,
  },

  activeFilterChip: {
    backgroundColor: COLORS.green,
  },

  filterText: {
    color: COLORS.green,
    fontWeight: "900",
  },

  activeFilterText: {
    color: COLORS.gold,
  },

  clearButton: {
    borderWidth: 1,
    borderColor: COLORS.green,
    padding: 16,
    borderRadius: 18,
    marginTop: 18,
  },

  clearText: {
    color: COLORS.green,
    textAlign: "center",
    fontWeight: "900",
  },

  resultRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#EEF0EC",
  },

  resultLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginRight: 10,
  },

  typeBadge: {
    width: 82,
    paddingVertical: 8,
    borderRadius: 16,
    marginRight: 12,
    alignItems: "center",
  },

  productBadge: {
    backgroundColor: "#FFF2CC",
  },

  employeeBadge: {
    backgroundColor: "#DFF5E8",
  },

  saleBadge: {
    backgroundColor: "#E6ECFF",
  },

  typeText: {
    fontSize: 11,
    fontWeight: "900",
  },

  productText: {
    color: "#9A6B00",
  },

  employeeText: {
    color: "#0B7A3B",
  },

  saleText: {
    color: "#1B3FA8",
  },

  resultTitle: {
    color: COLORS.green,
    fontWeight: "900",
    fontSize: 16,
  },

  resultSubtitle: {
    color: "#777",
    marginTop: 4,
    fontSize: 12,
  },

  viewText: {
    color: COLORS.green,
    fontWeight: "900",
  },

  emptyBox: {
    padding: 24,
    alignItems: "center",
  },

  emptyText: {
    color: "#777",
    fontWeight: "700",
  },
});