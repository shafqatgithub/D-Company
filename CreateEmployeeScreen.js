import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
} from "react-native";

export default function CreateEmployeeScreen() {
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [phone, setPhone] = useState("");
  const [area, setArea] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const createEmployee = () => {
    if (!name || !role || !phone || !area || !username || !password) {
      Alert.alert("Missing Fields", "Please fill all required fields.");
      return;
    }

    Alert.alert("Employee Created", "Employee account has been created successfully.");
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Create Employee</Text>
        <Text style={styles.subtitle}>Add sales staff or distributor account</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Employee Information</Text>

        <Text style={styles.label}>Full Name</Text>
        <TextInput
          style={styles.input}
          placeholder="Ali Raza"
          value={name}
          onChangeText={setName}
        />

        <Text style={styles.label}>Role</Text>
        <TextInput
          style={styles.input}
          placeholder="Salesman / Distributor / Manager"
          value={role}
          onChangeText={setRole}
        />

        <Text style={styles.label}>Phone Number</Text>
        <TextInput
          style={styles.input}
          placeholder="0300 1234567"
          keyboardType="phone-pad"
          value={phone}
          onChangeText={setPhone}
        />

        <Text style={styles.label}>Assigned Area</Text>
        <TextInput
          style={styles.input}
          placeholder="South Punjab"
          value={area}
          onChangeText={setArea}
        />
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Login Credentials</Text>

        <Text style={styles.label}>Username</Text>
        <TextInput
          style={styles.input}
          placeholder="ali.raza"
          autoCapitalize="none"
          value={username}
          onChangeText={setUsername}
        />

        <Text style={styles.label}>Password</Text>
        <TextInput
          style={styles.input}
          placeholder="Create password"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        <View style={styles.noteBox}>
          <Text style={styles.noteTitle}>Access Rule</Text>
          <Text style={styles.noteText}>
            Employee can only see his own stock, sales and history.
          </Text>
        </View>
      </View>

      <TouchableOpacity style={styles.saveButton} onPress={createEmployee}>
        <Text style={styles.saveButtonText}>Create Employee Account</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.cancelButton}>
        <Text style={styles.cancelButtonText}>Cancel</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F4F6F3" },
  header: {
    backgroundColor: "#123D2A",
    paddingTop: 55,
    paddingBottom: 30,
    paddingHorizontal: 24,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  title: { color: "#FFFFFF", fontSize: 30, fontWeight: "900" },
  subtitle: { color: "#DDE8DF", marginTop: 6 },
  card: {
    backgroundColor: "#FFFFFF",
    margin: 20,
    marginBottom: 0,
    padding: 20,
    borderRadius: 22,
    elevation: 2,
  },
  sectionTitle: {
    color: "#123D2A",
    fontSize: 20,
    fontWeight: "900",
    marginBottom: 16,
  },
  label: {
    color: "#123D2A",
    fontWeight: "800",
    marginBottom: 8,
    marginTop: 12,
  },
  input: {
    backgroundColor: "#F4F6F3",
    borderWidth: 1,
    borderColor: "#E1E5DF",
    borderRadius: 15,
    padding: 15,
    fontSize: 15,
    color: "#111",
  },
  noteBox: {
    backgroundColor: "#FFF2CC",
    padding: 16,
    borderRadius: 16,
    marginTop: 18,
  },
  noteTitle: {
    color: "#123D2A",
    fontWeight: "900",
  },
  noteText: {
    color: "#6B4E00",
    marginTop: 6,
    lineHeight: 20,
  },
  saveButton: {
    backgroundColor: "#123D2A",
    marginHorizontal: 20,
    marginTop: 22,
    padding: 18,
    borderRadius: 18,
  },
  saveButtonText: {
    color: "#F6C343",
    textAlign: "center",
    fontWeight: "900",
    fontSize: 16,
  },
  cancelButton: {
    marginHorizontal: 20,
    marginTop: 12,
    marginBottom: 40,
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#123D2A",
  },
  cancelButtonText: {
    color: "#123D2A",
    textAlign: "center",
    fontWeight: "900",
  },
});