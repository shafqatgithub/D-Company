import React, { useState } from "react";

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
} from "react-native";

import { useAuth } from "../context/AuthContext";

export default function LoginScreen({ navigation }) {
  const { signIn } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert("Missing Fields", "Please enter email and password.");
      return;
    }

    try {
      setLoading(true);

      const { error } = await signIn(email, password);

      if (error) {
        Alert.alert("Login Failed", error.message);
        return;
      }

      navigation.replace("RoleSelection");
    } catch (err) {
      Alert.alert("Error", "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Logo */}
      <View style={styles.logoBox}>
        <Text style={styles.logoText}>D</Text>
      </View>

      {/* Title */}
      <Text style={styles.title}>D Company</Text>

      <Text style={styles.subtitle}>
        Sales & Inventory Management
      </Text>

      {/* Form */}
      <View style={styles.formCard}>
        <Text style={styles.formTitle}>
          Login Account
        </Text>

        {/* Email */}
        <Text style={styles.label}>Email</Text>

        <TextInput
          style={styles.input}
          placeholder="Enter email"
          placeholderTextColor="#8A8A8A"
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
        />

        {/* Password */}
        <Text style={styles.label}>Password</Text>

        <TextInput
          style={styles.input}
          placeholder="Enter password"
          placeholderTextColor="#8A8A8A"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        {/* Button */}
        <TouchableOpacity
          style={styles.button}
          onPress={handleLogin}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#F6C343" />
          ) : (
            <Text style={styles.buttonText}>
              Login
            </Text>
          )}
        </TouchableOpacity>

        {/* Demo Credentials */}
        <View style={styles.demoBox}>
          <Text style={styles.demoTitle}>
            Demo Credentials
          </Text>

          <Text style={styles.demoText}>
            admin@dcompany.com
          </Text>

          <Text style={styles.demoText}>
            12345678
          </Text>
        </View>

        <Text style={styles.note}>
          Admin / Sales Staff Access
        </Text>
      </View>

      <Text style={styles.footer}>
        Livestock Genetics • Semen Distribution
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#123D2A",
    padding: 24,
    justifyContent: "center",
  },

  logoBox: {
    width: 86,
    height: 86,
    borderRadius: 28,
    backgroundColor: "#F6C343",
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "center",
    marginBottom: 18,
  },

  logoText: {
    color: "#123D2A",
    fontSize: 48,
    fontWeight: "900",
  },

  title: {
    color: "#FFFFFF",
    fontSize: 34,
    fontWeight: "900",
    textAlign: "center",
  },

  subtitle: {
    color: "#DDE8DF",
    fontSize: 14,
    textAlign: "center",
    marginTop: 6,
    marginBottom: 28,
  },

  formCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 26,
    padding: 22,
    elevation: 6,
  },

  formTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: "#123D2A",
    marginBottom: 18,
  },

  label: {
    color: "#123D2A",
    fontWeight: "700",
    marginBottom: 8,
    marginTop: 10,
  },

  input: {
    backgroundColor: "#F4F6F3",
    borderWidth: 1,
    borderColor: "#E1E5DF",
    borderRadius: 16,
    padding: 15,
    fontSize: 15,
    color: "#111",
  },

  button: {
    backgroundColor: "#123D2A",
    padding: 17,
    borderRadius: 18,
    marginTop: 22,
    justifyContent: "center",
    alignItems: "center",
  },

  buttonText: {
    color: "#F6C343",
    textAlign: "center",
    fontSize: 17,
    fontWeight: "900",
  },

  demoBox: {
    backgroundColor: "#F4F6F3",
    borderRadius: 18,
    padding: 14,
    marginTop: 18,
  },

  demoTitle: {
    color: "#123D2A",
    fontWeight: "900",
    marginBottom: 6,
  },

  demoText: {
    color: "#555",
    fontSize: 13,
    marginTop: 2,
  },

  note: {
    textAlign: "center",
    color: "#777",
    marginTop: 14,
    fontSize: 13,
  },

  footer: {
    color: "#DDE8DF",
    textAlign: "center",
    marginTop: 26,
    fontSize: 13,
  },
});