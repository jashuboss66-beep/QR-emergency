import React, { useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { useAuth } from "../hooks/useAuth";
import { COLORS } from "../utils/theme";

export default function RegisterScreen() {
  const { register } = useAuth();
  const router = useRouter();

  const [form, setForm] = useState({
    full_name: "",
    email: "",
    mobile_number: "",
    password: "",
    confirm_password: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleRegister = async () => {
    setError(null);
    if (form.password !== form.confirm_password) {
      setError("Passwords do not match.");
      return;
    }
    setSubmitting(true);
    try {
      await register(form);
      router.replace("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>Create Safety Account</Text>
        <Text style={styles.subtitle}>Generate your unique, consent-controlled emergency QR</Text>

        {error && <Text style={styles.error}>{error}</Text>}

        <Text style={styles.label}>Full Name</Text>
        <TextInput
          style={styles.input}
          value={form.full_name}
          onChangeText={(v) => setForm({ ...form, full_name: v })}
          placeholder="Aarav Sharma"
        />

        <Text style={styles.label}>Email Address</Text>
        <TextInput
          style={styles.input}
          autoCapitalize="none"
          keyboardType="email-address"
          value={form.email}
          onChangeText={(v) => setForm({ ...form, email: v })}
          placeholder="you@example.com"
        />

        <Text style={styles.label}>Mobile Number</Text>
        <TextInput
          style={styles.input}
          keyboardType="phone-pad"
          value={form.mobile_number}
          onChangeText={(v) => setForm({ ...form, mobile_number: v })}
          placeholder="+919876543210"
        />

        <Text style={styles.label}>Password</Text>
        <TextInput
          style={styles.input}
          secureTextEntry
          value={form.password}
          onChangeText={(v) => setForm({ ...form, password: v })}
          placeholder="Min 8 chars, 1 letter, 1 digit"
        />

        <Text style={styles.label}>Confirm Password</Text>
        <TextInput
          style={styles.input}
          secureTextEntry
          value={form.confirm_password}
          onChangeText={(v) => setForm({ ...form, confirm_password: v })}
          placeholder="Re-enter password"
        />

        <TouchableOpacity style={styles.btn} onPress={handleRegister} disabled={submitting}>
          {submitting ? (
            <ActivityIndicator color={COLORS.white} />
          ) : (
            <Text style={styles.btnText}>Register</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity onPress={() => router.replace("/login")} style={styles.linkWrap}>
          <Text style={styles.link}>Already registered? Sign In</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 20, justifyContent: "center" },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
  },
  title: { fontSize: 22, fontWeight: "800", color: COLORS.navy },
  subtitle: { fontSize: 13, color: COLORS.textSecondary, marginBottom: 4 },
  error: {
    backgroundColor: COLORS.emergencySoft,
    color: COLORS.emergency,
    padding: 10,
    borderRadius: 10,
    fontSize: 13,
  },
  label: { fontSize: 13, fontWeight: "700", color: COLORS.navy, marginTop: 4 },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
  },
  btn: {
    backgroundColor: COLORS.navy,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 10,
  },
  btnText: { color: COLORS.white, fontWeight: "700", fontSize: 15 },
  linkWrap: { alignItems: "center", marginTop: 8 },
  link: { color: COLORS.navy, fontWeight: "600", fontSize: 13 },
});
