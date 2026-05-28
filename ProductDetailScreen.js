import React, { useEffect, useState } from "react";

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
  Image,
} from "react-native";

import CustomHeader from "../components/CustomHeader";
import SectionHeader from "../components/SectionHeader";
import { supabase } from "../lib/supabase";

export default function ProductDetailScreen({ navigation, route }) {
  const product = route?.params?.product;

  const [loading, setLoading] = useState(true);
  const [sales, setSales] = useState([]);
  const [assignments, setAssignments] = useState([]);

  useEffect(() => {
    if (product?.id) {
      fetchProductDetails();
    }
  }, [product]);

  const fetchProductDetails = async () => {
    try {
      setLoading(true);

      const { data: salesData } = await supabase
        .from("sales")
        .select("*")
        .eq("product_id", product.id)
        .order("id", { ascending: false });

      const { data: assignmentData } = await supabase
        .from("inventory_assignments")
        .select(`
          *,
          employees(full_name)
        `)
        .eq("product_id", product.id)
        .order("id", { ascending: false });

      setSales(salesData || []);
      setAssignments(assignmentData || []);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  if (!product) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <CustomHeader
          title="Product Detail"
          subtitle="No product selected"
          showBack
          onBackPress={() => navigation.goBack()}
          showNotification={false}
        />

        <View style={styles.emptyCard}>
          <Text style={styles.emptyText}>No product found.</Text>
        </View>
      </SafeAreaView>
    );
  }

  const totalSold = sales.reduce(
    (sum, item) => sum + Number(item.quantity || 0),
    0
  );

  const totalRevenue = sales.reduce(
    (sum, item) => sum + Number(item.total_price || 0),
    0
  );

  const assignedStock = assignments.reduce(
    (sum, item) => sum + Number(item.assigned_quantity || 0),
    0
  );

  const remainingAssigned = assignments.reduce(
    (sum, item) => sum + Number(item.remaining_quantity || 0),
    0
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
        title="Product Detail"
        subtitle="Inventory & sales overview"
        showBack
        onBackPress={() => navigation.goBack()}
        showNotification={false}
      />

      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.imageCard}>
          {product.image_url ? (
            <Image source={{ uri: product.image_url }} style={styles.productImage} />
          ) : (
            <View style={styles.noImageBox}>
              <Text style={styles.noImageText}>
                {product.name?.charAt(0)?.toUpperCase() || "P"}
              </Text>
            </View>
          )}

          <Text style={styles.productName}>{product.name}</Text>

          <Text style={styles.productSub}>
            {product.breed || product.category || "Product"}
          </Text>

          <View
            style={[
              styles.statusBadge,
              product.stock <= 10 ? styles.lowBadge : styles.goodBadge,
            ]}
          >
            <Text
              style={[
                styles.statusText,
                product.stock <= 10 ? styles.lowText : styles.goodText,
              ]}
            >
              {product.stock <= 10 ? "Low Stock" : "In Stock"}
            </Text>
          </View>
        </View>

        <SectionHeader title="Product Stats" />

        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Company Stock</Text>
            <Text style={styles.statValue}>{product.stock || 0}</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Minimum Price</Text>
            <Text style={styles.statValue}>Rs. {product.minimum_price || 0}</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Total Sold</Text>
            <Text style={styles.statValue}>{totalSold}</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Revenue</Text>
            <Text style={styles.statValue}>Rs. {totalRevenue}</Text>
          </View>
        </View>

        <SectionHeader title="Assignment Summary" />

        <View style={styles.card}>
          <InfoRow title="Assigned Stock" value={`${assignedStock}`} />
          <InfoRow title="Remaining Assigned" value={`${remainingAssigned}`} />
          <InfoRow title="Total Assignments" value={`${assignments.length}`} />
        </View>

        <SectionHeader title="Description" />

        <View style={styles.card}>
          <Text style={styles.description}>
            {product.description || "No description available."}
          </Text>
        </View>

        <SectionHeader title="Recent Assignments" actionText={`${assignments.length}`} />

        <View style={styles.card}>
          {assignments.length === 0 ? (
            <Text style={styles.emptyText}>No assignments found.</Text>
          ) : (
            assignments.slice(0, 5).map((item) => (
              <View key={item.id} style={styles.listRow}>
                <View>
                  <Text style={styles.listTitle}>
                    {item.employees?.full_name || "Employee"}
                  </Text>
                  <Text style={styles.listSub}>
                    Remaining: {item.remaining_quantity}
                  </Text>
                </View>

                <Text style={styles.listValue}>{item.assigned_quantity}</Text>
              </View>
            ))
          )}
        </View>

        <SectionHeader title="Recent Sales" actionText={`${sales.length}`} />

        <View style={styles.card}>
          {sales.length === 0 ? (
            <Text style={styles.emptyText}>No sales found.</Text>
          ) : (
            sales.slice(0, 5).map((item) => (
              <View key={item.id} style={styles.listRow}>
                <View>
                  <Text style={styles.listTitle}>{item.customer_name}</Text>
                  <Text style={styles.listSub}>
                    Qty: {item.quantity} • {item.payment_status}
                  </Text>
                </View>

                <Text style={styles.listValue}>Rs. {item.total_price}</Text>
              </View>
            ))
          )}
        </View>

        <TouchableOpacity
          style={styles.editButton}
          onPress={() => navigation.navigate("EditProduct", { product })}
        >
          <Text style={styles.editButtonText}>Edit Product</Text>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function InfoRow({ title, value }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoTitle}>{title}</Text>
      <Text style={styles.infoValue}>{value}</Text>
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
    paddingHorizontal: 18,
  },

  imageCard: {
    backgroundColor: COLORS.white,
    borderRadius: 24,
    padding: 18,
    marginTop: 18,
    alignItems: "center",
    elevation: 3,
  },

  productImage: {
    width: "100%",
    height: 220,
    borderRadius: 22,
    backgroundColor: "#EEF0EC",
  },

  noImageBox: {
    width: "100%",
    height: 220,
    borderRadius: 22,
    backgroundColor: COLORS.green,
    justifyContent: "center",
    alignItems: "center",
  },

  noImageText: {
    color: COLORS.gold,
    fontSize: 60,
    fontWeight: "900",
  },

  productName: {
    color: COLORS.green,
    fontSize: 24,
    fontWeight: "900",
    marginTop: 16,
  },

  productSub: {
    color: "#777",
    marginTop: 6,
    fontWeight: "700",
  },

  statusBadge: {
    marginTop: 14,
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 22,
  },

  goodBadge: {
    backgroundColor: "#DFF5E8",
  },

  lowBadge: {
    backgroundColor: "#FFE1E1",
  },

  statusText: {
    fontWeight: "900",
  },

  goodText: {
    color: "#0B7A3B",
  },

  lowText: {
    color: "#B3261E",
  },

  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },

  statCard: {
    backgroundColor: COLORS.white,
    width: "48%",
    padding: 18,
    borderRadius: 20,
    elevation: 2,
  },

  statLabel: {
    color: "#777",
    fontSize: 12,
    fontWeight: "700",
  },

  statValue: {
    color: COLORS.green,
    fontSize: 22,
    fontWeight: "900",
    marginTop: 8,
  },

  card: {
    backgroundColor: COLORS.white,
    borderRadius: 22,
    padding: 18,
    elevation: 2,
  },

  description: {
    color: "#555",
    lineHeight: 22,
    fontWeight: "600",
  },

  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: "#EEF0EC",
    paddingVertical: 14,
  },

  infoTitle: {
    color: COLORS.green,
    fontWeight: "800",
  },

  infoValue: {
    color: COLORS.green,
    fontWeight: "900",
  },

  listRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: "#EEF0EC",
    paddingVertical: 14,
  },

  listTitle: {
    color: COLORS.green,
    fontWeight: "900",
    fontSize: 15,
  },

  listSub: {
    color: "#777",
    marginTop: 4,
    fontSize: 12,
  },

  listValue: {
    color: COLORS.green,
    fontWeight: "900",
  },

  emptyCard: {
    backgroundColor: COLORS.white,
    margin: 20,
    padding: 24,
    borderRadius: 20,
    alignItems: "center",
  },

  emptyText: {
    color: "#777",
    textAlign: "center",
    fontWeight: "700",
  },

  editButton: {
    backgroundColor: COLORS.green,
    padding: 17,
    borderRadius: 18,
    marginTop: 20,
  },

  editButtonText: {
    color: COLORS.gold,
    textAlign: "center",
    fontWeight: "900",
    fontSize: 16,
  },
});