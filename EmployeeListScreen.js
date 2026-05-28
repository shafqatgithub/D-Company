import React, { useEffect, useState, useCallback } from "react";

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
  RefreshControl,
  TextInput,
} from "react-native";

import CustomHeader from "../components/CustomHeader";
import SectionHeader from "../components/SectionHeader";
import { supabase } from "../lib/supabase";

export default function EmployeeListScreen({ navigation }) {
  const [employees, setEmployees] = useState([]);
  const [performance, setPerformance] = useState({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchEmployees();

    const channel = supabase
      .channel("employees-live")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "employees",
        },
        () => fetchEmployees()
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "inventory_assignments",
        },
        () => fetchEmployees()
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "sales",
        },
        () => fetchEmployees()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchEmployees = async () => {
    try {
      setLoading(true);

      const { data: employeeData, error: employeeError } = await supabase
        .from("employees")
        .select("*")
        .order("id", { ascending: true });

      if (employeeError) {
        console.log(employeeError.message);
        return;
      }

      const { data: assignmentData } = await supabase
        .from("inventory_assignments")
        .select("*");

      const { data: salesData } = await supabase
        .from("sales")
        .select("*");

      const perf = {};

      employeeData?.forEach((emp) => {
        const empAssignments =
          assignmentData?.filter((item) => item.employee_id === emp.id) || [];

        const assignedStock = empAssignments.reduce(
          (sum, item) => sum + Number(item.assigned_quantity || 0),
          0
        );

        const remainingStock = empAssignments.reduce(
          (sum, item) => sum + Number(item.remaining_quantity || 0),
          0
        );

        const soldQty = assignedStock - remainingStock;

        perf[emp.id] = {
          assignedStock,
          remainingStock,
          soldQty,
          estimatedSales: salesData?.length || 0,
        };
      });

      setEmployees(employeeData || []);
      setPerformance(perf);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchEmployees();
  }, []);

  const filteredEmployees = employees.filter((item) => {
    const keyword = search.toLowerCase();

    return (
      item.full_name?.toLowerCase().includes(keyword) ||
      item.email?.toLowerCase().includes(keyword) ||
      item.role?.toLowerCase().includes(keyword)
    );
  });

  const totalStaff = employees.length;

  const totalRemainingStock = Object.values(performance).reduce(
    (sum, item) => sum + Number(item.remainingStock || 0),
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
        title="Employees"
        subtitle="Sales team & distributors"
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
        <View style={styles.topActions}>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => navigation.navigate("CreateEmployee")}
          >
            <Text style={styles.primaryButtonText}>+ Create Employee</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={() => navigation.navigate("Analytics")}
          >
            <Text style={styles.secondaryButtonText}>Performance</Text>
          </TouchableOpacity>
        </View>

        <SectionHeader title="Employee Summary" />

        <View style={styles.summaryRow}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryValue}>{totalStaff}</Text>
            <Text style={styles.summaryLabel}>Total Staff</Text>
          </View>

          <View style={styles.summaryCard}>
            <Text style={styles.summaryValue}>{totalRemainingStock}</Text>
            <Text style={styles.summaryLabel}>Team Stock</Text>
          </View>
        </View>

        <SectionHeader title="Search Employee" />

        <TextInput
          style={styles.searchInput}
          placeholder="Search name, email, role..."
          value={search}
          onChangeText={setSearch}
        />

        <SectionHeader
          title="Team Members"
          actionText={`${filteredEmployees.length} Members`}
        />

        {filteredEmployees.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>No employees found.</Text>
          </View>
        ) : (
          filteredEmployees.map((item) => {
            const perf = performance[item.id] || {};
            const initials =
              item.full_name
                ?.split(" ")
                .map((n) => n[0])
                .join("")
                .slice(0, 2)
                .toUpperCase() || "EM";

            const isLowStock = Number(perf.remainingStock || 0) <= 10;

            return (
              <TouchableOpacity
                key={item.id}
                style={styles.card}
                activeOpacity={0.9}
                onPress={() =>
                  navigation.navigate("EmployeeDetail", {
                    employee: item,
                  })
                }
              >
                <View style={styles.topRow}>
                  <View style={styles.avatar}>
                    <Text style={styles.avatarText}>{initials}</Text>
                  </View>

                  <View style={{ flex: 1 }}>
                    <Text style={styles.name}>{item.full_name}</Text>

                    <Text style={styles.role}>
                      {item.role || "Employee"} • {item.email}
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.badge,
                      isLowStock ? styles.lowBadge : styles.activeBadge,
                    ]}
                  >
                    <Text
                      style={[
                        styles.badgeText,
                        isLowStock ? styles.lowText : styles.activeText,
                      ]}
                    >
                      {isLowStock ? "Low Stock" : "Active"}
                    </Text>
                  </View>
                </View>

                <View style={styles.statsRow}>
                  <View style={styles.statBox}>
                    <Text style={styles.statLabel}>Assigned Stock</Text>
                    <Text style={styles.statValue}>
                      {perf.assignedStock || 0}
                    </Text>
                  </View>

                  <View style={styles.statBox}>
                    <Text style={styles.statLabel}>Remaining Stock</Text>
                    <Text style={styles.statValue}>
                      {perf.remainingStock || 0}
                    </Text>
                  </View>
                </View>

                <View style={styles.statsRow}>
                  <View style={styles.statBox}>
                    <Text style={styles.statLabel}>Sold Quantity</Text>
                    <Text style={styles.statValue}>{perf.soldQty || 0}</Text>
                  </View>

                  <View style={styles.statBox}>
                    <Text style={styles.statLabel}>Performance</Text>
                    <Text style={styles.statValue}>
                      {(perf.assignedStock || 0) > 0
                        ? `${Math.round(
                            ((perf.soldQty || 0) /
                              Number(perf.assignedStock || 1)) *
                              100
                          )}%`
                        : "0%"}
                    </Text>
                  </View>
                </View>

                <View style={styles.progressBackground}>
                  <View
                    style={[
                      styles.progressFill,
                      {
                        width:
                          (perf.assignedStock || 0) > 0
                            ? `${Math.min(
                                Math.round(
                                  ((perf.soldQty || 0) /
                                    Number(perf.assignedStock || 1)) *
                                    100
                                ),
                                100
                              )}%`
                            : "5%",
                      },
                    ]}
                  />
                </View>

                <View style={styles.buttonRow}>
                  <TouchableOpacity
                    style={styles.profileButton}
                    onPress={() =>
                      navigation.navigate("EmployeeDetail", {
                        employee: item,
                      })
                    }
                  >
                    <Text style={styles.profileButtonText}>View Profile</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.stockButton}
                    onPress={() => navigation.navigate("AssignStock")}
                  >
                    <Text style={styles.stockButtonText}>Assign Stock</Text>
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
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

  topActions: {
    flexDirection: "row",
    marginTop: 12,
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
  },

  summaryRow: {
    flexDirection: "row",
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

  searchInput: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: "#E1E5DF",
    borderRadius: 16,
    padding: 15,
    fontSize: 15,
    marginBottom: 18,
    color: "#111",
  },

  card: {
    backgroundColor: COLORS.white,
    borderRadius: 24,
    padding: 18,
    marginBottom: 18,
    elevation: 3,
  },

  topRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  avatar: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: COLORS.green,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 14,
  },

  avatarText: {
    color: COLORS.gold,
    fontWeight: "900",
    fontSize: 18,
  },

  name: {
    color: COLORS.green,
    fontSize: 17,
    fontWeight: "900",
  },

  role: {
    color: "#777",
    marginTop: 5,
    fontSize: 12,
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

  activeBadge: {
    backgroundColor: "#DFF5E8",
  },

  lowBadge: {
    backgroundColor: "#FFE1E1",
  },

  activeText: {
    color: "#0B7A3B",
  },

  lowText: {
    color: "#B3261E",
  },

  statsRow: {
    flexDirection: "row",
    marginTop: 18,
  },

  statBox: {
    flex: 1,
    backgroundColor: "#F4F6F3",
    padding: 16,
    borderRadius: 18,
    marginRight: 10,
  },

  statLabel: {
    color: "#777",
    fontSize: 12,
  },

  statValue: {
    color: COLORS.green,
    fontSize: 17,
    fontWeight: "900",
    marginTop: 6,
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

  buttonRow: {
    flexDirection: "row",
    marginTop: 20,
  },

  profileButton: {
    flex: 1,
    backgroundColor: COLORS.green,
    paddingVertical: 14,
    borderRadius: 16,
    marginRight: 8,
  },

  profileButtonText: {
    color: COLORS.gold,
    textAlign: "center",
    fontWeight: "900",
  },

  stockButton: {
    flex: 1,
    backgroundColor: "#FFF2CC",
    paddingVertical: 14,
    borderRadius: 16,
    marginLeft: 8,
  },

  stockButtonText: {
    color: "#9A6B00",
    textAlign: "center",
    fontWeight: "900",
  },

  emptyCard: {
    backgroundColor: COLORS.white,
    padding: 28,
    borderRadius: 22,
    alignItems: "center",
    elevation: 2,
  },

  emptyText: {
    color: "#777",
    fontWeight: "700",
  },
});