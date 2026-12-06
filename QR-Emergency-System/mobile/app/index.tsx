import React, { useEffect } from "react";
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../hooks/useAuth";
import { COLORS } from "../utils/theme";

export default function SplashScreen() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.replace("/dashboard");
    }
  }, [loading, user, router]);

  return (
    <View style={styles.container}>
      <View style={styles.logoCircle}>
        <Ionicons name="shield-checkmark" size={52} color={COLORS.white} />
      </View>
      <Text style={styles.title}>QR Safety ID</Text>
      <Text style={styles.subtitle}>
        Consent-First Emergency Medical Information &amp; Assistance
      </Text>

      {loading ? (
        <ActivityIndicator size="large" color={COLORS.white} style={{ marginTop: 32 }} />
      ) : (
        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.scanBtn}
            onPress={() => router.push("/scan")}
          >
            <Ionicons name="qr-code-outline" size={20} color={COLORS.white} />
            <Text style={styles.scanBtnText}>Scan Emergency QR</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.loginBtn}
            onPress={() => router.push("/login")}
          >
            <Text style={styles.loginBtnText}>Sign In to My Account</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.registerLink}
            onPress={() => router.push("/register")}
          >
            <Text style={styles.registerLinkText}>New user? Create Safety Account</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.navy,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  logoCircle: {
    width: 96,
    height: 96,
    borderRadius: 28,
    backgroundColor: COLORS.emergency,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  title: { fontSize: 30, fontWeight: "800", color: COLORS.white },
  subtitle: {
    fontSize: 14,
    color: "#CBD5E1",
    textAlign: "center",
    marginTop: 8,
    maxWidth: 280,
  },
  actions: { width: "100%", marginTop: 36, gap: 12 },
  scanBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: COLORS.emergency,
    paddingVertical: 15,
    borderRadius: 14,
  },
  scanBtnText: { color: COLORS.white, fontWeight: "800", fontSize: 16 },
  loginBtn: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.white,
    paddingVertical: 15,
    borderRadius: 14,
  },
  loginBtnText: { color: COLORS.navy, fontWeight: "800", fontSize: 15 },
  registerLink: { alignItems: "center", paddingVertical: 8 },
  registerLinkText: { color: "#E2E8F0", fontSize: 14, fontWeight: "600" },
});
