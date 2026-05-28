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

export default function AddProductScreen({
  navigation,
}) {
  const [productName, setProductName] = useState("");
  const [breedType, setBreedType] = useState("");
  const [category, setCategory] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [stock, setStock] = useState("");
  const [description, setDescription] = useState("");

  const [image, setImage] = useState(null);

  const [loading, setLoading] = useState(false);
  const [uploadingImage, setUploadingImage] =
    useState(false);

  // PICK IMAGE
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
      setImage(result.assets[0].uri);
    }
  };

  // UPLOAD IMAGE
  const uploadProductImage = async () => {
    if (!image) return null;

    try {
      setUploadingImage(true);

      const fileExt = image
        .split(".")
        .pop();

      const fileName = `${Date.now()}.${fileExt}`;

      const filePath = `products/${fileName}`;

      const response = await fetch(image);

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
    } catch (err) {
      Alert.alert(
        "Image Upload Failed",
        err.message
      );
      return null;
    } finally {
      setUploadingImage(false);
    }
  };

  const saveProduct = async () => {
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

      // Upload image first
      const imageUrl =
        await uploadProductImage();

      const { error } = await supabase
        .from("products")
        .insert([
          {
            name: productName,
            breed: breedType,
            category: category || "General",
            stock: Number(stock),
            minimum_price: Number(minPrice),
            description: description,
            image_url: imageUrl,
            status:
              Number(stock) <= 10
                ? "low_stock"
                : "in_stock",
          },
        ]);

      if (error) {
        Alert.alert(
          "Insert Failed",
          error.message
        );
        return;
      }

      Alert.alert(
        "Success",
        "Product added successfully."
      );

      setProductName("");
      setBreedType("");
      setCategory("");
      setMinPrice("");
      setStock("");
      setDescription("");
      setImage(null);

      navigation.goBack();
    } catch (err) {
      Alert.alert(
        "Error",
        "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <CustomHeader
        title="Add Product"
        subtitle="Create inventory item"
        showBack
        onBackPress={() =>
          navigation.goBack()
        }
        showNotification={false}
      />

      <ScrollView
        style={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>
            Product Details
          </Text>

          {/* Product Name */}
          <Text style={styles.label}>
            Product Name
          </Text>

          <TextInput
            style={styles.input}
            placeholder="Brahman Semen"
            value={productName}
            onChangeText={setProductName}
          />

          {/* Breed */}
          <Text style={styles.label}>
            Breed Type
          </Text>

          <TextInput
            style={styles.input}
            placeholder="Brahman / Holstein"
            value={breedType}
            onChangeText={setBreedType}
          />

          {/* Category */}
          <Text style={styles.label}>
            Category
          </Text>

          <TextInput
            style={styles.input}
            placeholder="Semen / Genetics"
            value={category}
            onChangeText={setCategory}
          />

          {/* Price */}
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

          {/* Stock */}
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

          {/* Description */}
          <Text style={styles.label}>
            Description
          </Text>

          <TextInput
            style={[styles.input, styles.notes]}
            placeholder="Write product description"
            multiline
            value={description}
            onChangeText={setDescription}
          />

          {/* Upload Image */}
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

          {uploadingImage && (
            <ActivityIndicator
              size="small"
              color="#F6C343"
              style={{ marginTop: 12 }}
            />
          )}
        </View>

        {/* Save Button */}
        <TouchableOpacity
          style={styles.saveButton}
          onPress={saveProduct}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator
              color="#F6C343"
            />
          ) : (
            <Text style={styles.saveButtonText}>
              Save Product
            </Text>
          )}
        </TouchableOpacity>

        {/* Cancel */}
        <TouchableOpacity
          style={styles.cancelButton}
          onPress={() =>
            navigation.goBack()
          }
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
    margin: 20,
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
    padding: 22,
    borderRadius: 18,
    marginTop: 18,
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
    height: 200,
    borderRadius: 14,
  },

  saveButton: {
    backgroundColor: COLORS.green,
    marginHorizontal: 20,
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
});