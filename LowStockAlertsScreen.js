import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

import CustomHeader from "../components/CustomHeader";
import SectionHeader from "../components/SectionHeader";

export default function LowStockAlertsScreen({ navigation }) {
  return (
    <SafeAreaView style={styles.safeArea}>
      <CustomHeader
        title="Low Stock Alerts"
        subtitle="Inventory warnings"
        showMenu
        onMenuPress={() => navigation.openDrawer?.()}
        onNotificationPress={() => navigation.navigate("Notifications")}
      />

      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <SectionHeader title="Alert Summary" />

        <View style={styles.summaryRow}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Low Stock Products</Text>
            <Text style={styles.summaryValue}>6</Text>
          </View>

          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Critical Alerts</Text>
            <Text style={styles.dangerValue}>2</Text>
          </View>
        </View>

        <SectionHeader title="Critical Stock Alerts" />

        <AlertCard
          title="Imported Genetics"
          employee="Ali Raza"
          stock="3 Straws Left"
          status="Critical"
        />

        <AlertCard
          title="Embryos"
          employee="Bilal Ahmed"
          stock="1 Unit Left"
          status="Critical"
        />

        <SectionHeader title="Low Stock Products" />

        <View style={styles.card}>
          <StockRow title="Holstein Friesian" area="Usman Khan" qty="8 Straws" />
          <StockRow title="Organic Minerals" area="South Punjab" qty="6 Packs" />
          <StockRow title="Brahman Semen" area="Central Punjab" qty="9 Straws" />
        </View>

        <SectionHeader title="Recommended Actions" />

        <View style={styles.card}>
          <ActionBox
            title="Assign More Stock"
            text="Transfer inventory to employees with low stock."
          />

          <ActionBox
            title="Import New Inventory"
            text="Order new semen straws and embryos from suppliers."
          />

          <ActionBox
            title="Enable Instant Alerts"
            text="Notify admin automatically when stock goes below limit."
          />
        </View>

        <TouchableOpacity
          style={styles.button}
          onPress={() => navigation.navigate("AssignStock")}
        >
          <Text style={styles.buttonText}>Assign Stock Now</Text>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function AlertCard({ title, employee, stock, status }) {
  return (
    <View style={styles.alertCard}>
      <View style={styles.alertIcon}>
        <Ionicons name="warning" size={24} color="#FFFFFF" />
      </View>

      <View style={{ flex: 1 }}>
        <Text style={styles.productName}>{title}</Text>
        <Text style={styles.employeeName}>Employee: {employee}</Text>
        <Text style={styles.stockLeft}>{stock}</Text>
      </View>

      <View style={styles.criticalBadge}>
        <Text style={styles.badgeText}>{status}</Text>
      </View>
    </View>
  );
}

function StockRow({ title, area, qty }) {
  return (
    <View style={styles.stockRow}>
      <View>
        <Text style={styles.stockProduct}>{title}</Text>
        <Text style={styles.stockArea}>{area}</Text>
      </View>

      <Text style={styles.stockQty}>{qty}</Text>
    </View>
  );
}

function ActionBox({ title, text }) {
  return (
    <View style={styles.actionBox}>
      <Text style={styles.actionTitle}>{title}</Text>
      <Text style={styles.actionText}>{text}</Text>
    </View>
  );
}

const COLORS = {
  green: "#123D2A",
  gold: "#F6C343",
  white: "#FFFFFF",
  background: "#F4F6F3",
  danger: "#B3261E",
};

const styles = StyleSheet.create({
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
  },
  summaryCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    padding: 18,
    borderRadius: 22,
    elevation: 3,
    marginRight: 10,
  },
  summaryLabel: {
    color: "#777",
    fontSize: 12,
  },
  summaryValue: {
    color: COLORS.green,
    fontSize: 28,
    fontWeight: "900",
    marginTop: 8,
  },
  dangerValue: {
    color: COLORS.danger,
    fontSize: 28,
    fontWeight: "900",
    marginTop: 8,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 24,
    padding: 18,
    elevation: 3,
  },
  alertCard: {
    backgroundColor: "#FFF2CC",
    padding: 18,
    borderRadius: 24,
    marginBottom: 16,
    flexDirection: "row",
    alignItems: "center",
    elevation: 3,
  },
  alertIcon: {
    width: 54,
    height: 54,
    borderRadius: 18,
    backgroundColor: COLORS.danger,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 14,
  },
  productName: {
    color: COLORS.green,
    fontSize: 17,
    fontWeight: "900",
  },
  employeeName: {
    color: "#6B4E00",
    marginTop: 5,
    fontSize: 13,
  },
  stockLeft: {
    color: COLORS.danger,
    marginTop: 5,
    fontWeight: "900",
  },
  criticalBadge: {
    backgroundColor: COLORS.danger,
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 20,
  },
  badgeText: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: "900",
  },
  stockRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#EEF0EC",
  },
  stockProduct: {
    color: COLORS.green,
    fontWeight: "900",
  },
  stockArea: {
    color: "#777",
    marginTop: 4,
  },
  stockQty: {
    color: COLORS.danger,
    fontWeight: "900",
  },
  actionBox: {
    backgroundColor: COLORS.background,
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
  },
  actionTitle: {
    color: COLORS.green,
    fontWeight: "900",
  },
  actionText: {
    color: "#666",
    marginTop: 6,
    lineHeight: 20,
  },
  button: {
    backgroundColor: COLORS.green,
    marginTop: 20,
    padding: 18,
    borderRadius: 18,
  },
  buttonText: {
    color: COLORS.gold,
    textAlign: "center",
    fontWeight: "900",
    fontSize: 16,
  },
});