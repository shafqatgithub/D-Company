import React, { useState } from "react";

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

import * as ImagePicker from "expo-image-picker";

import CustomHeader from "../components/CustomHeader";
import { supabase } from "../lib/supabase";

export default function EditProductScreen({
  navigation,
  route,
}) {
  const product = route?.params?.product;

  const [productName, setProductName] = useState(
    product?.name || ""
  );
  const [breedType, setBreedType] = useState(
    product?.breed || ""
  );
  const [category, setCategory] = useState(
    product?.category || ""
  );
  const [minPrice, setMinPrice] = useState(
    String(product?.minimum_price || "")
  );
  const [stock, setStock] = useState(
    String(product?.stock || "")
  );
  const [description, setDescription] = useState(
    product?.description || ""
  );

  const [image, setImage] = useState(
    product?.image_url || null
  );
  const [newLocalImage, setNewLocalImage] =
    useState(null);

  const [loading, setLoading] = useState(false);

  const pickImage = async () => {
    const permission =
      await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert(
        "Permission Required",
        "Please allow gallery access."
      );
      return;
    }

    const result =
      await ImagePicker.launchImageLibraryAsync({
        mediaTypes:
          ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.7,
      });

    if (!result.canceled) {
      setNewLocalImage(result.assets[0].uri);
      setImage(result.assets[0].uri);
    }
  };

  const uploadNewImage = async () => {
    if (!newLocalImage) {
      return image;
    }

    const fileExt =
      newLocalImage.split(".").pop() || "jpg";

    const fileName = `${Date.now()}.${fileExt}`;
    const filePath = `products/${fileName}`;

    const response = await fetch(newLocalImage);
    const blob = await response.blob();

    const { error } = await supabase.storage
      .from("product-images")
      .upload(filePath, blob, {
        contentType: "image/jpeg",
        upsert: false,
      });

    if (error) {
      throw error;
    }

    const { data } = supabase.storage
      .from("product-images")
      .getPublicUrl(filePath);

    return data.publicUrl;
  };

  const updateProduct = async () => {
    if (
      !productName ||
      !breedType ||
      !minPrice ||
      !stock
    ) {
      Alert.alert(
        "Missing Fields",
        "Please fill all required fields."
      );
      return;
    }

    try {
      setLoading(true);

      const finalImageUrl = await uploadNewImage();

      const { error } = await supabase
        .from("products")
        .update({
          name: productName,
          breed: breedType,
          category: category || "General",
          stock: Number(stock),
          minimum_price: Number(minPrice),
          description: description,
          image_url: finalImageUrl,
          status:
            Number(stock) <= 10
              ? "low_stock"
              : "in_stock",
        })
        .eq("id", product.id);

      if (error) {
        Alert.alert("Update Failed", error.message);
        return;
      }

      Alert.alert(
        "Success",
        "Product updated successfully."
      );

      navigation.goBack();
    } catch (err) {
      Alert.alert(
        "Error",
        err.message || "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  const removeImage = () => {
    Alert.alert(
      "Remove Image",
      "Do you want to remove product image?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Remove",
          style: "destructive",
          onPress: () => {
            setImage(null);
            setNewLocalImage(null);
          },
        },
      ]
    );
  };

  if (!product) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <CustomHeader
          title="Edit Product"
          subtitle="No product selected"
          showBack
          onBackPress={() => navigation.goBack()}
          showNotification={false}
        />

        <View style={styles.emptyBox}>
          <Text style={styles.emptyText}>
            No product data found.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <CustomHeader
        title="Edit Product"
        subtitle="Update inventory item"
        showBack
        onBackPress={() => navigation.goBack()}
        showNotification={false}
      />

      <ScrollView
        style={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>
            Product Image
          </Text>

          <TouchableOpacity
            style={styles.imageBox}
            onPress={pickImage}
          >
            {image ? (
              <Image
                source={{ uri: image }}
                style={styles.previewImage}
              />
            ) : (
              <Text style={styles.imageText}>
                + Upload Product Image
              </Text>
            )}
          </TouchableOpacity>

          {image && (
            <TouchableOpacity
              style={styles.removeImageButton}
              onPress={removeImage}
            >
              <Text style={styles.removeImageText}>
                Remove Image
              </Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>
            Product Details
          </Text>

          <Text style={styles.label}>Product Name</Text>
          <TextInput
            style={styles.input}
            placeholder="Brahman Semen"
            value={productName}
            onChangeText={setProductName}
          />

          <Text style={styles.label}>Breed Type</Text>
          <TextInput
            style={styles.input}
            placeholder="Brahman / Holstein"
            value={breedType}
            onChangeText={setBreedType}
          />

          <Text style={styles.label}>Category</Text>
          <TextInput
            style={styles.input}
            placeholder="Semen / Genetics"
            value={category}
            onChangeText={setCategory}
          />

          <Text style={styles.label}>
            Minimum Selling Price
          </Text>
          <TextInput
            style={styles.input}
            placeholder="5000"
            keyboardType="number-pad"
            value={minPrice}
            onChangeText={setMinPrice}
          />

          <Text style={styles.label}>
            Available Stock Quantity
          </Text>
          <TextInput
            style={styles.input}
            placeholder="Enter stock quantity"
            keyboardType="number-pad"
            value={stock}
            onChangeText={setStock}
          />

          <Text style={styles.label}>Description</Text>
          <TextInput
            style={[styles.input, styles.notes]}
            placeholder="Write product description"
            multiline
            value={description}
            onChangeText={setDescription}
          />
        </View>

        <TouchableOpacity
          style={styles.saveButton}
          onPress={updateProduct}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#F6C343" />
          ) : (
            <Text style={styles.saveButtonText}>
              Update Product
            </Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.cancelButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.cancelButtonText}>
            Cancel
          </Text>
        </TouchableOpacity>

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

  container: {
    flex: 1,
  },

  card: {
    backgroundColor: COLORS.white,
    marginHorizontal: 20,
    marginTop: 20,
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

  label: {
    color: COLORS.green,
    fontWeight: "800",
    marginBottom: 8,
    marginTop: 12,
  },

  input: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: "#E1E5DF",
    borderRadius: 15,
    padding: 15,
    fontSize: 15,
    color: "#111",
  },

  notes: {
    height: 110,
    textAlignVertical: "top",
  },

  imageBox: {
    backgroundColor: "#FFF2CC",
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: COLORS.gold,
    padding: 18,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },

  imageText: {
    color: COLORS.green,
    textAlign: "center",
    fontWeight: "900",
  },

  previewImage: {
    width: "100%",
    height: 220,
    borderRadius: 14,
    backgroundColor: "#EEE",
  },

  removeImageButton: {
    backgroundColor: "#FFE1E1",
    padding: 13,
    borderRadius: 14,
    marginTop: 12,
  },

  removeImageText: {
    color: "#B3261E",
    textAlign: "center",
    fontWeight: "900",
  },

  saveButton: {
    backgroundColor: COLORS.green,
    marginHorizontal: 20,
    marginTop: 20,
    padding: 18,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
  },

  saveButtonText: {
    color: COLORS.gold,
    textAlign: "center",
    fontWeight: "900",
    fontSize: 16,
  },

  cancelButton: {
    marginHorizontal: 20,
    marginTop: 12,
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.green,
  },

  cancelButtonText: {
    color: COLORS.green,
    textAlign: "center",
    fontWeight: "900",
  },

  emptyBox: {
    backgroundColor: COLORS.white,
    margin: 20,
    padding: 30,
    borderRadius: 20,
    alignItems: "center",
  },

  emptyText: {
    color: "#777",
    fontWeight: "700",
  },
});