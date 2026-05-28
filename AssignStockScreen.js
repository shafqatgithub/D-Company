import React, {
  useEffect,
  useState,
} from "react";

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  SafeAreaView,
  Image,
} from "react-native";

import CustomHeader from "../components/CustomHeader";
import { supabase } from "../lib/supabase";

export default function AssignStockScreen({
  navigation,
}) {
  const [employees, setEmployees] =
    useState([]);

  const [products, setProducts] =
    useState([]);

  const [assignments, setAssignments] =
    useState([]);

  const [selectedEmployee, setSelectedEmployee] =
    useState(null);

  const [selectedProduct, setSelectedProduct] =
    useState(null);

  const [quantity, setQuantity] =
    useState("");

  const [loading, setLoading] =
    useState(true);

  const [assigning, setAssigning] =
    useState(false);

  useEffect(() => {
    fetchData();

    const channel = setupRealtime();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);

      const {
        data: employeeData,
      } = await supabase
        .from("employees")
        .select("*")
        .eq("role", "salesman");

      const {
        data: productData,
      } = await supabase
        .from("products")
        .select("*")
        .order("id", {
          ascending: true,
        });

      const {
        data: assignmentData,
      } = await supabase
        .from("inventory_assignments")
        .select(`
          *,
          employees(full_name),
          products(name, image_url)
        `)
        .order("id", {
          ascending: false,
        });

      setEmployees(employeeData || []);
      setProducts(productData || []);
      setAssignments(assignmentData || []);

      if (employeeData?.length > 0) {
        setSelectedEmployee(
          employeeData[0]
        );
      }

      if (productData?.length > 0) {
        setSelectedProduct(productData[0]);
      }
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  const setupRealtime = () => {
    return supabase
      .channel("assignments-live")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "inventory_assignments",
        },
        () => {
          fetchData();
        }
      )
      .subscribe();
  };

  const assignStock = async () => {
    if (
      !selectedEmployee ||
      !selectedProduct ||
      !quantity
    ) {
      Alert.alert(
        "Missing Fields",
        "Please complete all fields."
      );
      return;
    }

    if (
      Number(quantity) >
      Number(selectedProduct.stock)
    ) {
      Alert.alert(
        "Insufficient Stock",
        "Company stock is insufficient."
      );
      return;
    }

    try {
      setAssigning(true);

      const { error: assignError } =
        await supabase
          .from(
            "inventory_assignments"
          )
          .insert([
            {
              employee_id:
                selectedEmployee.id,

              product_id:
                selectedProduct.id,

              assigned_quantity:
                Number(quantity),

              remaining_quantity:
                Number(quantity),
            },
          ]);

      if (assignError) {
        Alert.alert(
          "Assignment Failed",
          assignError.message
        );
        return;
      }

      const remainingCompanyStock =
        Number(selectedProduct.stock) -
        Number(quantity);

      const { error: updateError } =
        await supabase
          .from("products")
          .update({
            stock:
              remainingCompanyStock,

            status:
              remainingCompanyStock <=
              10
                ? "low_stock"
                : "in_stock",
          })
          .eq("id", selectedProduct.id);

      if (updateError) {
        Alert.alert(
          "Stock Update Failed",
          updateError.message
        );
        return;
      }

      await supabase
        .from("notifications")
        .insert([
          {
            title: "Stock Assigned",
            message: `${quantity} ${selectedProduct.name} assigned to ${selectedEmployee.full_name}`,
            type: "stock",
            status: "unread",
          },
        ]);

      Alert.alert(
        "Success",
        "Stock assigned successfully."
      );

      setQuantity("");

      fetchData();
    } catch (err) {
      Alert.alert(
        "Error",
        "Something went wrong."
      );
    } finally {
      setAssigning(false);
    }
  };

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
        title="Assign Stock"
        subtitle="Inventory distribution"
        showBack
        onBackPress={() =>
          navigation.goBack()
        }
        showNotification={false}
      />

      <ScrollView
        style={styles.container}
        showsVerticalScrollIndicator={
          false
        }
      >
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>
            Employee
          </Text>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={
              false
            }
          >
            {employees.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={[
                  styles.selectChip,

                  selectedEmployee?.id ===
                    item.id &&
                    styles.activeChip,
                ]}
                onPress={() =>
                  setSelectedEmployee(
                    item
                  )
                }
              >
                <Text
                  style={[
                    styles.chipText,

                    selectedEmployee?.id ===
                      item.id &&
                      styles.activeChipText,
                  ]}
                >
                  {item.full_name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <Text style={styles.sectionTitle}>
            Product / Breed
          </Text>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={
              false
            }
          >
            {products.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={[
                  styles.productChip,

                  selectedProduct?.id ===
                    item.id &&
                    styles.activeProductChip,
                ]}
                onPress={() =>
                  setSelectedProduct(
                    item
                  )
                }
              >
                {item.image_url ? (
                  <Image
                    source={{
                      uri: item.image_url,
                    }}
                    style={
                      styles.productChipImage
                    }
                  />
                ) : (
                  <View
                    style={
                      styles.productPlaceholder
                    }
                  >
                    <Text
                      style={
                        styles.productPlaceholderText
                      }
                    >
                      {item.name?.charAt(0)}
                    </Text>
                  </View>
                )}

                <Text
                  style={[
                    styles.chipText,

                    selectedProduct?.id ===
                      item.id &&
                      styles.activeChipText,
                  ]}
                >
                  {item.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <Text style={styles.label}>
            Quantity to Assign
          </Text>

          <TextInput
            style={styles.input}
            placeholder="Enter quantity"
            keyboardType="number-pad"
            value={quantity}
            onChangeText={setQuantity}
          />

          <View style={styles.infoBox}>
            <Text style={styles.infoTitle}>
              Current Information
            </Text>

            {selectedProduct?.image_url && (
              <Image
                source={{
                  uri: selectedProduct.image_url,
                }}
                style={styles.selectedImage}
              />
            )}

            <Text style={styles.infoText}>
              Product:{" "}
              {selectedProduct?.name}
            </Text>

            <Text style={styles.infoText}>
              Company stock:{" "}
              {selectedProduct?.stock || 0}
            </Text>

            <Text style={styles.infoText}>
              Minimum price: Rs.{" "}
              {selectedProduct?.minimum_price ||
                0}
            </Text>

            <Text style={styles.infoText}>
              Employee:{" "}
              {selectedEmployee?.full_name}
            </Text>
          </View>

          <TouchableOpacity
            style={styles.button}
            onPress={assignStock}
            disabled={assigning}
          >
            {assigning ? (
              <ActivityIndicator
                color="#F6C343"
              />
            ) : (
              <Text
                style={styles.buttonText}
              >
                Assign Stock
              </Text>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.historyCard}>
          <Text style={styles.sectionTitle}>
            Recent Assignments
          </Text>

          {assignments.length === 0 ? (
            <Text style={styles.emptyText}>
              No assignments available.
            </Text>
          ) : (
            assignments.map((item) => (
              <View
                key={item.id}
                style={styles.historyRow}
              >
                <View style={styles.historyLeft}>
                  {item.products?.image_url ? (
                    <Image
                      source={{
                        uri: item.products
                          .image_url,
                      }}
                      style={
                        styles.historyImage
                      }
                    />
                  ) : (
                    <View
                      style={
                        styles.historyIcon
                      }
                    >
                      <Text
                        style={
                          styles.historyIconText
                        }
                      >
                        P
                      </Text>
                    </View>
                  )}

                  <View>
                    <Text
                      style={
                        styles.employee
                      }
                    >
                      {
                        item.employees
                          ?.full_name
                      }
                    </Text>

                    <Text
                      style={styles.product}
                    >
                      {
                        item.products?.name
                      }
                    </Text>
                  </View>
                </View>

                <Text style={styles.qty}>
                  {
                    item.assigned_quantity
                  }{" "}
                  Straws
                </Text>
              </View>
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
  },

  card: {
    backgroundColor: COLORS.white,
    margin: 20,
    padding: 20,
    borderRadius: 22,
    elevation: 2,
  },

  sectionTitle: {
    color: COLORS.green,
    fontSize: 19,
    fontWeight: "900",
    marginBottom: 14,
    marginTop: 10,
  },

  selectChip: {
    backgroundColor: "#EEF0EC",
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 20,
    marginRight: 10,
    marginBottom: 10,
  },

  productChip: {
    backgroundColor: "#EEF0EC",
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 20,
    marginRight: 10,
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "center",
  },

  activeChip: {
    backgroundColor: COLORS.green,
  },

  activeProductChip: {
    backgroundColor: COLORS.green,
  },

  chipText: {
    color: COLORS.green,
    fontWeight: "800",
  },

  activeChipText: {
    color: COLORS.gold,
  },

  productChipImage: {
    width: 34,
    height: 34,
    borderRadius: 12,
    marginRight: 8,
    backgroundColor: "#DDD",
  },

  productPlaceholder: {
    width: 34,
    height: 34,
    borderRadius: 12,
    marginRight: 8,
    backgroundColor: COLORS.green,
    justifyContent: "center",
    alignItems: "center",
  },

  productPlaceholderText: {
    color: COLORS.gold,
    fontWeight: "900",
  },

  label: {
    color: COLORS.green,
    fontWeight: "800",
    marginBottom: 8,
    marginTop: 14,
  },

  input: {
    backgroundColor:
      COLORS.background,
    borderWidth: 1,
    borderColor: "#E1E5DF",
    borderRadius: 15,
    padding: 15,
    fontSize: 15,
    color: "#111",
  },

  infoBox: {
    backgroundColor: "#FFF2CC",
    padding: 16,
    borderRadius: 16,
    marginTop: 18,
  },

  selectedImage: {
    width: "100%",
    height: 150,
    borderRadius: 16,
    marginBottom: 12,
    backgroundColor: "#EEE",
  },

  infoTitle: {
    color: COLORS.green,
    fontWeight: "900",
    marginBottom: 8,
  },

  infoText: {
    color: "#6B4E00",
    marginBottom: 5,
    fontWeight: "700",
  },

  button: {
    backgroundColor: COLORS.green,
    padding: 18,
    borderRadius: 18,
    marginTop: 22,
    justifyContent: "center",
    alignItems: "center",
  },

  buttonText: {
    color: COLORS.gold,
    textAlign: "center",
    fontWeight: "900",
    fontSize: 16,
  },

  historyCard: {
    backgroundColor: COLORS.white,
    marginHorizontal: 20,
    marginBottom: 30,
    padding: 20,
    borderRadius: 22,
    elevation: 2,
  },

  historyRow: {
    flexDirection: "row",
    justifyContent:
      "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#EEF0EC",
    paddingVertical: 14,
  },

  historyLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },

  historyImage: {
    width: 46,
    height: 46,
    borderRadius: 15,
    marginRight: 12,
    backgroundColor: "#EEE",
  },

  historyIcon: {
    width: 46,
    height: 46,
    borderRadius: 15,
    marginRight: 12,
    backgroundColor: COLORS.green,
    justifyContent: "center",
    alignItems: "center",
  },

  historyIconText: {
    color: COLORS.gold,
    fontWeight: "900",
  },

  employee: {
    color: COLORS.green,
    fontSize: 16,
    fontWeight: "900",
  },

  product: {
    color: "#777",
    marginTop: 4,
  },

  qty: {
    color: COLORS.green,
    fontWeight: "900",
  },

  emptyText: {
    color: "#777",
    textAlign: "center",
    paddingVertical: 20,
  },
});