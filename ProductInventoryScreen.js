import React, { useEffect, useMemo, useState } from "react";

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
  Image,
  Alert,
  TextInput,
} from "react-native";

import CustomHeader from "../components/CustomHeader";
import SectionHeader from "../components/SectionHeader";
import { supabase } from "../lib/supabase";

export default function ProductInventoryScreen({ navigation }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    fetchProducts();

    const channel = supabase
      .channel("products-live")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "products",
        },
        () => fetchProducts()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);

      const { data, error } = await supabase
        .from("products")
        .select("*")
        .order("id", { ascending: true });

      if (error) {
        console.log("Products fetch error:", error.message);
        return;
      }

      setProducts(data || []);
    } catch (err) {
      console.log("Products fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  const filteredProducts = useMemo(() => {
    return products.filter((item) => {
      const keyword = search.toLowerCase();

      const matchSearch =
        item.name?.toLowerCase().includes(keyword) ||
        item.breed?.toLowerCase().includes(keyword) ||
        item.category?.toLowerCase().includes(keyword);

      const isLowStock =
        item.status === "low_stock" || Number(item.stock || 0) <= 10;

      const matchFilter =
        filter === "All" ||
        (filter === "Low Stock" && isLowStock) ||
        (filter === "In Stock" && !isLowStock);

      return matchSearch && matchFilter;
    });
  }, [products, search, filter]);

  const deleteProduct = async (productId) => {
    Alert.alert(
      "Delete Product",
      "Are you sure you want to delete this product?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            const { error } = await supabase
              .from("products")
              .delete()
              .eq("id", productId);

            if (error) {
              Alert.alert("Delete Failed", error.message);
              return;
            }

            fetchProducts();
          },
        },
      ]
    );
  };

  const totalStock = products.reduce(
    (sum, item) => sum + Number(item.stock || 0),
    0
  );

  const lowStockCount = products.filter(
    (item) => item.status === "low_stock" || Number(item.stock || 0) <= 10
  ).length;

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
        title="Inventory"
        subtitle="Products & stock management"
        showMenu
        onMenuPress={() => navigation.openDrawer?.()}
        onNotificationPress={() => navigation.navigate("Notifications")}
      />

      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.topButtonsRow}>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => navigation.navigate("AddProduct")}
          >
            <Text style={styles.primaryButtonText}>+ Add Product</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={() => navigation.navigate("AssignStock")}
          >
            <Text style={styles.secondaryButtonText}>Assign Stock</Text>
          </TouchableOpacity>
        </View>

        <SectionHeader title="Inventory Summary" />

        <View style={styles.summaryRow}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryValue}>{totalStock}</Text>
            <Text style={styles.summaryLabel}>Total Stock</Text>
          </View>

          <View style={styles.summaryCard}>
            <Text style={styles.summaryValue}>{products.length}</Text>
            <Text style={styles.summaryLabel}>Products</Text>
          </View>
        </View>

        <View style={styles.summaryRow}>
          <View style={styles.summaryCardGold}>
            <Text style={styles.summaryValueGreen}>{lowStockCount}</Text>
            <Text style={styles.summaryLabelGreen}>Low Stock</Text>
          </View>

          <View style={styles.summaryCardGold}>
            <Text style={styles.summaryValueGreen}>{filteredProducts.length}</Text>
            <Text style={styles.summaryLabelGreen}>Showing</Text>
          </View>
        </View>

        <SectionHeader title="Search & Filters" />

        <View style={styles.filterCard}>
          <TextInput
            style={styles.searchInput}
            placeholder="Search product, breed, category..."
            value={search}
            onChangeText={setSearch}
          />

          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {["All", "In Stock", "Low Stock"].map((item) => (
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
        </View>

        <SectionHeader
          title="Available Products"
          actionText={`${filteredProducts.length} Items`}
        />

        {filteredProducts.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>No products found.</Text>
          </View>
        ) : (
          filteredProducts.map((item, index) => {
            const isLowStock =
              item.status === "low_stock" || Number(item.stock || 0) <= 10;

            return (
              <View key={item.id} style={styles.card}>
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={() =>
                    navigation.navigate("ProductDetail", { product: item })
                  }
                >
                  <View style={styles.topRow}>
                    {item.image_url ? (
                      <Image
                        source={{ uri: item.image_url }}
                        style={styles.productImage}
                      />
                    ) : (
                      <View style={styles.iconBox}>
                        <Text style={styles.iconText}>{index + 1}</Text>
                      </View>
                    )}

                    <View style={{ flex: 1 }}>
                      <Text style={styles.productName}>{item.name}</Text>
                      <Text style={styles.breedText}>
                        {item.breed || item.category || "Product"}
                      </Text>
                    </View>

                    <View
                      style={[
                        styles.badge,
                        isLowStock ? styles.lowBadge : styles.goodBadge,
                      ]}
                    >
                      <Text
                        style={[
                          styles.badgeText,
                          isLowStock ? styles.lowText : styles.goodText,
                        ]}
                      >
                        {isLowStock ? "Low Stock" : "In Stock"}
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>

                <View style={styles.infoRow}>
                  <View style={styles.infoBox}>
                    <Text style={styles.infoLabel}>Available Stock</Text>
                    <Text style={styles.infoValue}>{item.stock}</Text>
                  </View>

                  <View style={styles.infoBox}>
                    <Text style={styles.infoLabel}>Minimum Price</Text>
                    <Text style={styles.infoValue}>
                      Rs. {item.minimum_price}
                    </Text>
                  </View>
                </View>

                <View style={styles.progressBackground}>
                  <View
                    style={[
                      styles.progressFill,
                      {
                        width:
                          item.stock < 10
                            ? "20%"
                            : item.stock < 30
                            ? "45%"
                            : "85%",
                      },
                    ]}
                  />
                </View>

                <View style={styles.actionRow}>
                  <TouchableOpacity
                    style={styles.detailButton}
                    onPress={() =>
                      navigation.navigate("ProductDetail", { product: item })
                    }
                  >
                    <Text style={styles.detailText}>Detail</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.editButton}
                    onPress={() =>
                      navigation.navigate("EditProduct", { product: item })
                    }
                  >
                    <Text style={styles.editText}>Edit</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.deleteButton}
                    onPress={() => deleteProduct(item.id)}
                  >
                    <Text style={styles.deleteText}>Delete</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })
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

  topButtonsRow: {
    flexDirection: "row",
    marginTop: 12,
    marginBottom: 6,
  },

  primaryButton: {
    flex: 1,
    backgroundColor: COLORS.gold,
    paddingVertical: 16,
    borderRadius: 18,
    marginRight: 8,
  },

  primaryButtonText: {
    color: COLORS.green,
    textAlign: "center",
    fontWeight: "900",
    fontSize: 14,
  },

  secondaryButton: {
    flex: 1,
    backgroundColor: COLORS.green,
    paddingVertical: 16,
    borderRadius: 18,
    marginLeft: 8,
  },

  secondaryButtonText: {
    color: COLORS.gold,
    textAlign: "center",
    fontWeight: "900",
    fontSize: 14,
  },

  summaryRow: {
    flexDirection: "row",
    marginBottom: 10,
  },

  summaryCard: {
    flex: 1,
    backgroundColor: COLORS.green,
    padding: 20,
    borderRadius: 22,
    marginRight: 10,
  },

  summaryCardGold: {
    flex: 1,
    backgroundColor: COLORS.gold,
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

  summaryValueGreen: {
    color: COLORS.green,
    fontSize: 24,
    fontWeight: "900",
  },

  summaryLabelGreen: {
    color: COLORS.green,
    marginTop: 8,
    fontSize: 13,
    fontWeight: "700",
  },

  filterCard: {
    backgroundColor: COLORS.white,
    borderRadius: 22,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
  },

  searchInput: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: "#E1E5DF",
    borderRadius: 15,
    padding: 15,
    fontSize: 15,
    color: "#111",
    marginBottom: 14,
  },

  filterChip: {
    backgroundColor: "#EEF0EC",
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 20,
    marginRight: 10,
  },

  activeFilterChip: {
    backgroundColor: COLORS.green,
  },

  filterText: {
    color: COLORS.green,
    fontWeight: "800",
  },

  activeFilterText: {
    color: COLORS.gold,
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

  iconText: {
    color: COLORS.gold,
    fontSize: 20,
    fontWeight: "900",
  },

  productImage: {
    width: 58,
    height: 58,
    borderRadius: 18,
    marginRight: 14,
    backgroundColor: "#EEF0EC",
  },

  productName: {
    color: COLORS.green,
    fontSize: 17,
    fontWeight: "900",
  },

  breedText: {
    color: "#777",
    marginTop: 5,
    fontSize: 13,
  },

  badge: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
  },

  badgeText: {
    fontSize: 11,
    fontWeight: "900",
  },

  goodBadge: {
    backgroundColor: "#DFF5E8",
  },

  lowBadge: {
    backgroundColor: "#FFE1E1",
  },

  goodText: {
    color: "#0B7A3B",
  },

  lowText: {
    color: "#B3261E",
  },

  infoRow: {
    flexDirection: "row",
    marginTop: 18,
  },

  infoBox: {
    flex: 1,
    backgroundColor: "#F4F6F3",
    padding: 16,
    borderRadius: 18,
    marginRight: 10,
  },

  infoLabel: {
    color: "#777",
    fontSize: 12,
  },

  infoValue: {
    color: COLORS.green,
    fontSize: 18,
    fontWeight: "900",
    marginTop: 7,
  },

  progressBackground: {
    height: 10,
    backgroundColor: "#E5E5E5",
    borderRadius: 20,
    marginTop: 18,
    overflow: "hidden",
  },

  progressFill: {
    height: 10,
    backgroundColor: COLORS.gold,
    borderRadius: 20,
  },

  actionRow: {
    flexDirection: "row",
    marginTop: 20,
  },

  detailButton: {
    flex: 1,
    backgroundColor: "#FFF2CC",
    paddingVertical: 14,
    borderRadius: 16,
    marginRight: 6,
  },

  detailText: {
    color: "#9A6B00",
    textAlign: "center",
    fontWeight: "900",
  },

  editButton: {
    flex: 1,
    backgroundColor: COLORS.green,
    paddingVertical: 14,
    borderRadius: 16,
    marginHorizontal: 6,
  },

  editText: {
    color: COLORS.gold,
    textAlign: "center",
    fontWeight: "900",
  },

  deleteButton: {
    flex: 1,
    backgroundColor: "#FFE1E1",
    paddingVertical: 14,
    borderRadius: 16,
    marginLeft: 6,
  },

  deleteText: {
    color: "#B3261E",
    textAlign: "center",
    fontWeight: "900",
  },

  emptyCard: {
    backgroundColor: COLORS.white,
    padding: 25,
    borderRadius: 22,
    alignItems: "center",
    elevation: 2,
  },

  emptyText: {
    color: "#777",
    fontWeight: "700",
  },
});