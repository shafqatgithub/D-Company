import React, { useEffect, useState } from "react";

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  SafeAreaView,
} from "react-native";

import CustomHeader from "../components/CustomHeader";
import { supabase } from "../lib/supabase";

export default function EmployeeDetailScreen({
  navigation,
  route,
}) {
  const employee = route?.params?.employee;

  const [loading, setLoading] =
    useState(true);

  const [assignments, setAssignments] =
    useState([]);

  useEffect(() => {
    if (employee?.id) {
      fetchEmployeeData();
    } else {
      setLoading(false);
    }
  }, [employee]);

  const fetchEmployeeData = async () => {
    try {
      setLoading(true);

      const { data, error } =
        await supabase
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
          .eq("employee_id", employee.id)
          .order("id", {
            ascending: false,
          });

      if (error) {
        console.log(error.message);
        return;
      }

      setAssignments(data || []);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  if (!employee) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <CustomHeader
          title="Employee Detail"
          subtitle="No employee selected"
          showBack
          onBackPress={() =>
            navigation.goBack()
          }
          showNotification={false}
        />

        <View style={styles.emptyCard}>
          <Text style={styles.emptyText}>
            No employee data found.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const initials =
    employee.full_name
      ?.split(" ")
      .map((n) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "EM";

  const totalAssigned =
    assignments.reduce(
      (sum, item) =>
        sum +
        Number(
          item.assigned_quantity || 0
        ),
      0
    );

  const totalRemaining =
    assignments.reduce(
      (sum, item) =>
        sum +
        Number(
          item.remaining_quantity || 0
        ),
      0
    );

  const totalSold =
    totalAssigned - totalRemaining;

  const lowStockItems =
    assignments.filter(
      (item) =>
        Number(
          item.remaining_quantity || 0
        ) <= 10
    );

  const performance =
    totalAssigned > 0
      ? Math.round(
          (totalSold / totalAssigned) *
            100
        )
      : 0;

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
        title="Employee Detail"
        subtitle="Performance & stock overview"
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
      >
        <View style={styles.headerCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {initials}
            </Text>
          </View>

          <Text style={styles.name}>
            {employee.full_name}
          </Text>

          <Text style={styles.role}>
            {employee.role || "Employee"}
          </Text>

          <Text style={styles.email}>
            {employee.email}
          </Text>

          <View style={styles.statusBadge}>
            <Text style={styles.statusText}>
              Active
            </Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>
            Employee Information
          </Text>

          <InfoRow
            label="Name"
            value={employee.full_name}
          />

          <InfoRow
            label="Email"
            value={employee.email}
          />

          <InfoRow
            label="Role"
            value={employee.role || "Employee"}
          />

          <InfoRow
            label="Employee ID"
            value={`EMP-${employee.id}`}
          />
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>
              Assigned Stock
            </Text>
            <Text style={styles.statValue}>
              {totalAssigned}
            </Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statLabel}>
              Remaining
            </Text>
            <Text style={styles.statValue}>
              {totalRemaining}
            </Text>
          </View>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>
              Sold Qty
            </Text>
            <Text style={styles.statValue}>
              {totalSold}
            </Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statLabel}>
              Performance
            </Text>
            <Text style={styles.statValue}>
              {performance}%
            </Text>
          </View>
        </View>

        {lowStockItems.length > 0 && (
          <View style={styles.alertBox}>
            <Text style={styles.alertTitle}>
              Low Stock Warning
            </Text>

            <Text style={styles.alertText}>
              {lowStockItems.length} assigned
              product(s) are below stock
              limit.
            </Text>
          </View>
        )}

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>
            Product-wise Stock
          </Text>

          {assignments.length === 0 ? (
            <Text style={styles.emptyText}>
              No stock assigned yet.
            </Text>
          ) : (
            assignments.map((item) => (
              <View
                key={item.id}
                style={styles.productRow}
              >
                <View>
                  <Text
                    style={
                      styles.productName
                    }
                  >
                    {
                      item.products?.name
                    }
                  </Text>

                  <Text
                    style={
                      styles.productSub
                    }
                  >
                    Assigned:{" "}
                    {
                      item.assigned_quantity
                    }
                  </Text>
                </View>

                <Text
                  style={[
                    styles.productQty,
                    Number(
                      item.remaining_quantity
                    ) <= 10 &&
                      styles.lowQty,
                  ]}
                >
                  {
                    item.remaining_quantity
                  }{" "}
                  left
                </Text>
              </View>
            ))
          )}
        </View>

        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() =>
            navigation.navigate(
              "AssignStock"
            )
          }
        >
          <Text
            style={
              styles.primaryButtonText
            }
          >
            Assign More Stock
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={() =>
            navigation.navigate(
              "SalesReport"
            )
          }
        >
          <Text
            style={
              styles.secondaryButtonText
            }
          >
            View Sales Reports
          </Text>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function InfoRow({ label, value }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.label}>
        {label}
      </Text>

      <Text
        style={styles.value}
        numberOfLines={1}
      >
        {value || "N/A"}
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
  safeArea: {
    flex: 1,
    backgroundColor:
      COLORS.background,
  },

  loadingContainer: {
    flex: 1,
    backgroundColor:
      COLORS.background,
    justifyContent: "center",
    alignItems: "center",
  },

  container: {
    flex: 1,
  },

  headerCard: {
    backgroundColor: COLORS.green,
    margin: 20,
    padding: 24,
    borderRadius: 28,
    alignItems: "center",
  },

  avatar: {
    width: 90,
    height: 90,
    borderRadius: 30,
    backgroundColor: COLORS.gold,
    justifyContent: "center",
    alignItems: "center",
  },

  avatarText: {
    color: COLORS.green,
    fontSize: 30,
    fontWeight: "900",
  },

  name: {
    color: COLORS.white,
    fontSize: 26,
    fontWeight: "900",
    marginTop: 14,
    textAlign: "center",
  },

  role: {
    color: "#DDE8DF",
    marginTop: 6,
    textTransform: "capitalize",
  },

  email: {
    color: "#DDE8DF",
    marginTop: 6,
    fontSize: 12,
  },

  statusBadge: {
    backgroundColor: "#DFF5E8",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    marginTop: 14,
  },

  statusText: {
    color: "#0B7A3B",
    fontWeight: "900",
  },

  card: {
    backgroundColor: COLORS.white,
    marginHorizontal: 20,
    marginBottom: 18,
    padding: 20,
    borderRadius: 22,
    elevation: 2,
  },

  sectionTitle: {
    color: COLORS.green,
    fontSize: 20,
    fontWeight: "900",
    marginBottom: 16,
  },

  infoRow: {
    flexDirection: "row",
    justifyContent:
      "space-between",
    marginBottom: 14,
  },

  label: {
    color: "#777",
    flex: 1,
  },

  value: {
    color: COLORS.green,
    fontWeight: "800",
    flex: 1,
    textAlign: "right",
  },

  statsRow: {
    flexDirection: "row",
    gap: 12,
    marginHorizontal: 20,
    marginBottom: 14,
  },

  statCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    padding: 18,
    borderRadius: 20,
    elevation: 2,
  },

  statLabel: {
    color: "#777",
    fontSize: 12,
  },

  statValue: {
    color: COLORS.green,
    fontSize: 22,
    fontWeight: "900",
    marginTop: 8,
  },

  alertBox: {
    backgroundColor: "#FFF2CC",
    marginHorizontal: 20,
    marginBottom: 18,
    padding: 18,
    borderRadius: 18,
    borderLeftWidth: 5,
    borderLeftColor: COLORS.gold,
  },

  alertTitle: {
    color: COLORS.green,
    fontWeight: "900",
    fontSize: 16,
  },

  alertText: {
    color: "#6B4E00",
    marginTop: 6,
    fontWeight: "700",
  },

  productRow: {
    flexDirection: "row",
    justifyContent:
      "space-between",
    backgroundColor:
      COLORS.background,
    padding: 14,
    borderRadius: 14,
    marginBottom: 10,
  },

  productName: {
    color: COLORS.green,
    fontWeight: "800",
  },

  productSub: {
    color: "#777",
    marginTop: 4,
    fontSize: 12,
  },

  productQty: {
    color: COLORS.green,
    fontWeight: "900",
  },

  lowQty: {
    color: "#B3261E",
  },

  primaryButton: {
    backgroundColor: COLORS.green,
    marginHorizontal: 20,
    padding: 17,
    borderRadius: 18,
    marginTop: 6,
  },

  primaryButtonText: {
    color: COLORS.gold,
    textAlign: "center",
    fontWeight: "900",
    fontSize: 16,
  },

  secondaryButton: {
    borderWidth: 1,
    borderColor: COLORS.green,
    marginHorizontal: 20,
    padding: 17,
    borderRadius: 18,
    marginTop: 14,
  },

  secondaryButtonText: {
    color: COLORS.green,
    textAlign: "center",
    fontWeight: "900",
  },

  emptyCard: {
    backgroundColor: COLORS.white,
    margin: 20,
    padding: 25,
    borderRadius: 22,
    alignItems: "center",
  },

  emptyText: {
    color: "#777",
    fontWeight: "700",
    textAlign: "center",
  },
});