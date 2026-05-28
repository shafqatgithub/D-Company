import React, { useEffect, useState } from "react";

import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  ScrollView,
  ActivityIndicator,
  SafeAreaView,
  Image,
} from "react-native";

import CustomHeader from "../components/CustomHeader";
import { supabase } from "../lib/supabase";

export default function AddSaleScreen({
  navigation,
  route,
}) {
  const preSelectedProduct =
    route?.params?.product || null;

  const preSelectedAssignment =
    route?.params?.assignment || null;

  const [assignments, setAssignments] =
    useState([]);

  const [selectedProduct, setSelectedProduct] =
    useState(preSelectedAssignment);

  const [price, setPrice] =
    useState("");

  const [quantity, setQuantity] =
    useState("");

  const [customerName, setCustomerName] =
    useState("");

  const [customerPhone, setCustomerPhone] =
    useState("");

  const [location, setLocation] =
    useState("");

  const [notes, setNotes] =
    useState("");

  const [paymentStatus, setPaymentStatus] =
    useState("Paid");

  const [loading, setLoading] =
    useState(false);

  const [fetching, setFetching] =
    useState(true);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setFetching(true);

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) return;

      const { data: employeeData } =
        await supabase
          .from("employees")
          .select("*")
          .eq("email", user.email)
          .single();

      if (!employeeData) return;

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
          .eq(
            "employee_id",
            employeeData.id
          )
          .gt("remaining_quantity", 0)
          .order("id", {
            ascending: false,
          });

      if (error) {
        console.log(error);
        return;
      }

      setAssignments(data || []);

      if (
        preSelectedAssignment
      ) {
        setSelectedProduct(
          preSelectedAssignment
        );
      } else if (
        data?.length > 0
      ) {
        setSelectedProduct(data[0]);
      }
    } catch (err) {
      console.log(err);
    } finally {
      setFetching(false);
    }
  };

  const submitSale = async () => {
    if (
      !price ||
      !quantity ||
      !customerName ||
      !selectedProduct
    ) {
      Alert.alert(
        "Missing Fields",
        "Please fill all required fields."
      );
      return;
    }

    if (
      Number(price) <
      Number(
        selectedProduct.products
          ?.minimum_price
      )
    ) {
      Alert.alert(
        "Invalid Price",
        `Selling price minimum Rs. ${selectedProduct.products?.minimum_price} se kam nahi ho sakti.`
      );
      return;
    }

    if (
      Number(quantity) >
      Number(
        selectedProduct.remaining_quantity
      )
    ) {
      Alert.alert(
        "Insufficient Stock",
        "Requested quantity assigned stock se zyada hai."
      );
      return;
    }

    try {
      setLoading(true);

      const {
        error: saleError,
      } = await supabase
        .from("sales")
        .insert([
          {
            customer_name:
              customerName,

            product_id:
              selectedProduct
                .products?.id,

            quantity:
              Number(quantity),

            total_price:
              Number(price),

            payment_status:
              paymentStatus.toLowerCase(),
          },
        ]);

      if (saleError) {
        Alert.alert(
          "Sale Failed",
          saleError.message
        );
        return;
      }

      const remainingStock =
        Number(
          selectedProduct.remaining_quantity
        ) - Number(quantity);

      const {
        error: updateError,
      } = await supabase
        .from(
          "inventory_assignments"
        )
        .update({
          remaining_quantity:
            remainingStock,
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
            title:
              "New Sale Added",

            message: `${customerName} purchased ${quantity} ${selectedProduct.products?.name}`,

            type: "sale",

            status: "unread",
          },
        ]);

      Alert.alert(
        "Success",
        "Sale submitted successfully."
      );

      setPrice("");
      setQuantity("");
      setCustomerName("");
      setCustomerPhone("");
      setLocation("");
      setNotes("");
      setPaymentStatus("Paid");

      navigation.navigate(
        "SaleSuccess"
      );
    } catch (err) {
      Alert.alert(
        "Error",
        "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <View
        style={styles.loadingContainer}
      >
        <ActivityIndicator
          size="large"
          color="#123D2A"
        />
      </View>
    );
  }

  return (
    <SafeAreaView
      style={styles.safeArea}
    >
      <CustomHeader
        title="Add New Sale"
        subtitle="Create customer sale"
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
          <Text
            style={styles.sectionTitle}
          >
            Product Information
          </Text>

          <Text style={styles.label}>
            Assigned Product
          </Text>

          {assignments.length ===
          0 ? (
            <View
              style={styles.emptyBox}
            >
              <Text
                style={
                  styles.emptyText
                }
              >
                No assigned stock
                available. Ask admin
                to assign stock
                first.
              </Text>
            </View>
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={
                false
              }
            >
              {assignments.map(
                (item) => (
                  <TouchableOpacity
                    key={item.id}
                    style={[
                      styles.productChip,

                      selectedProduct
                        ?.id ===
                        item.id &&
                        styles.activeChip,
                    ]}
                    onPress={() =>
                      setSelectedProduct(
                        item
                      )
                    }
                  >
                    {item.products
                      ?.image_url ? (
                      <Image
                        source={{
                          uri: item
                            .products
                            ?.image_url,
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
                            ?.toUpperCase()}
                        </Text>
                      </View>
                    )}

                    <Text
                      style={[
                        styles.productChipText,

                        selectedProduct
                          ?.id ===
                          item.id &&
                          styles.activeChipText,
                      ]}
                    >
                      {
                        item.products
                          ?.name
                      }
                    </Text>
                  </TouchableOpacity>
                )
              )}
            </ScrollView>
          )}

          {selectedProduct && (
            <View
              style={
                styles.previewCard
              }
            >
              {selectedProduct
                .products
                ?.image_url && (
                <Image
                  source={{
                    uri: selectedProduct
                      .products
                      ?.image_url,
                  }}
                  style={
                    styles.previewImage
                  }
                />
              )}

              <Text
                style={
                  styles.previewTitle
                }
              >
                {
                  selectedProduct
                    .products?.name
                }
              </Text>

              <Text
                style={
                  styles.stockInfo
                }
              >
                Available Stock:{" "}
                {
                  selectedProduct.remaining_quantity
                }
              </Text>

              <Text
                style={
                  styles.stockInfo
                }
              >
                Minimum Price:
                Rs.{" "}
                {
                  selectedProduct
                    .products
                    ?.minimum_price
                }
              </Text>
            </View>
          )}

          <Text style={styles.label}>
            Quantity Sold
          </Text>

          <TextInput
            style={styles.input}
            placeholder="Enter quantity"
            keyboardType="number-pad"
            value={quantity}
            onChangeText={
              setQuantity
            }
          />

          <Text style={styles.label}>
            Selling Price
          </Text>

          <TextInput
            style={styles.input}
            placeholder="Enter selling price"
            keyboardType="number-pad"
            value={price}
            onChangeText={
              setPrice
            }
          />
        </View>

        <View style={styles.card}>
          <Text
            style={styles.sectionTitle}
          >
            Customer Information
          </Text>

          <Text style={styles.label}>
            Customer Name
          </Text>

          <TextInput
            style={styles.input}
            placeholder="Enter customer name"
            value={customerName}
            onChangeText={
              setCustomerName
            }
          />

          <Text style={styles.label}>
            Customer Phone
          </Text>

          <TextInput
            style={styles.input}
            placeholder="03XXXXXXXXX"
            keyboardType="phone-pad"
            value={customerPhone}
            onChangeText={
              setCustomerPhone
            }
          />

          <Text style={styles.label}>
            Customer Location
          </Text>

          <TextInput
            style={styles.input}
            placeholder="Village / City"
            value={location}
            onChangeText={
              setLocation
            }
          />
        </View>

        <View style={styles.card}>
          <Text
            style={styles.sectionTitle}
          >
            Payment & Notes
          </Text>

          <Text style={styles.label}>
            Payment Status
          </Text>

          <View
            style={styles.statusRow}
          >
            {[
              "Paid",
              "Partial",
              "Pending",
            ].map((item) => (
              <TouchableOpacity
                key={item}
                style={[
                  styles.statusBadge,

                  paymentStatus ===
                    item &&
                    styles.activeStatus,
                ]}
                onPress={() =>
                  setPaymentStatus(
                    item
                  )
                }
              >
                <Text
                  style={[
                    styles.statusText,

                    paymentStatus ===
                      item &&
                      styles.activeStatusText,
                  ]}
                >
                  {item}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>
            Notes
          </Text>

          <TextInput
            style={[
              styles.input,
              styles.notes,
            ]}
            placeholder="Optional notes"
            multiline
            value={notes}
            onChangeText={setNotes}
          />
        </View>

        <TouchableOpacity
          style={[
            styles.button,

            assignments.length ===
              0 &&
              styles.disabledButton,
          ]}
          onPress={submitSale}
          disabled={
            loading ||
            assignments.length ===
              0
          }
        >
          {loading ? (
            <ActivityIndicator
              color="#F6C343"
            />
          ) : (
            <Text
              style={
                styles.buttonText
              }
            >
              Submit Sale
            </Text>
          )}
        </TouchableOpacity>

        <Text style={styles.info}>
          Sale ke baad assigned
          stock automatically
          update ho jayega.
        </Text>

        <View
          style={{ height: 40 }}
        />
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
    justifyContent:
      "center",
    alignItems: "center",
  },

  safeArea: {
    flex: 1,
    backgroundColor:
      COLORS.background,
  },

  container: {
    flex: 1,
    padding: 20,
  },

  card: {
    backgroundColor:
      COLORS.white,
    borderRadius: 22,
    padding: 18,
    marginBottom: 18,
    elevation: 2,
  },

  sectionTitle: {
    color: COLORS.green,
    fontSize: 18,
    fontWeight: "900",
    marginBottom: 14,
  },

  label: {
    color: COLORS.green,
    fontWeight: "700",
    marginBottom: 8,
    marginTop: 10,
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

  notes: {
    height: 100,
    textAlignVertical:
      "top",
  },

  productChip: {
    backgroundColor:
      "#EEF0EC",
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 20,
    marginRight: 10,
    flexDirection: "row",
    alignItems: "center",
  },

  activeChip: {
    backgroundColor:
      COLORS.green,
  },

  productImage: {
    width: 36,
    height: 36,
    borderRadius: 12,
    marginRight: 8,
    backgroundColor: "#DDD",
  },

  productIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    marginRight: 8,
    backgroundColor:
      COLORS.green,
    justifyContent:
      "center",
    alignItems: "center",
  },

  productIconText: {
    color: COLORS.gold,
    fontWeight: "900",
  },

  productChipText: {
    color: COLORS.green,
    fontWeight: "800",
  },

  activeChipText: {
    color: COLORS.gold,
  },

  previewCard: {
    backgroundColor:
      "#FFF7E0",
    padding: 16,
    borderRadius: 18,
    marginTop: 18,
  },

  previewImage: {
    width: "100%",
    height: 180,
    borderRadius: 18,
    marginBottom: 12,
    backgroundColor: "#EEE",
  },

  previewTitle: {
    color: COLORS.green,
    fontSize: 18,
    fontWeight: "900",
    marginBottom: 10,
  },

  stockInfo: {
    color: "#666",
    marginTop: 4,
    fontWeight: "700",
  },

  statusRow: {
    flexDirection: "row",
    marginTop: 10,
    marginBottom: 10,
  },

  statusBadge: {
    backgroundColor:
      "#EEF0EC",
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 30,
    marginRight: 10,
  },

  activeStatus: {
    backgroundColor:
      COLORS.green,
  },

  statusText: {
    fontWeight: "800",
    color: COLORS.green,
  },

  activeStatusText: {
    color: COLORS.gold,
  },

  button: {
    backgroundColor:
      COLORS.green,
    padding: 18,
    borderRadius: 18,
    marginTop: 10,
    justifyContent:
      "center",
    alignItems: "center",
  },

  disabledButton: {
    opacity: 0.5,
  },

  buttonText: {
    color: COLORS.gold,
    textAlign: "center",
    fontSize: 17,
    fontWeight: "900",
  },

  info: {
    textAlign: "center",
    color: "#666",
    marginTop: 14,
    marginBottom: 40,
  },

  emptyBox: {
    backgroundColor:
      "#FFF2CC",
    padding: 16,
    borderRadius: 16,
  },

  emptyText: {
    color: "#6B4E00",
    lineHeight: 20,
    fontWeight: "700",
  },
});