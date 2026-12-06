import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../hooks/useAuth";
import { mobileApi } from "../services/api";
import type { EmergencyContact, ProfileData, QRCodeData } from "../types";
import { COLORS } from "../utils/theme";

export default function DashboardScreen() {
  const { user, logout } = useAuth();
  const router = useRouter();

  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [qr, setQr] = useState<QRCodeData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [p, c, q] = await Promise.all([
        mobileApi.getProfile(),
        mobileApi.getContacts(),
        mobileApi.getMyQR(),
      ]);
      setProfile(p);
      setContacts(c);
      setQr(q);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (!user) {
      router.replace("/login");
      return;
    }
    loadData();
  }, [user, loadData, router]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.navy} />
      </View>
    );
  }

  const completion = profile?.profile_completion_percentage ?? 0;

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => {
            setRefreshing(true);
            loadData();
          }}
        />
      }
    >
      {/* Welcome Card */}
      <View style={styles.card}>
        <View style={styles.rowBetween}>
          <View>
            <Text style={styles.welcome}>Welcome, {user?.full_name}</Text>
            <Text style={styles.email}>{user?.email}</Text>
          </View>
          <TouchableOpacity onPress={() => router.push("/settings")}>
            <Ionicons name="settings-outline" size={24} color={COLORS.navy} />
          </TouchableOpacity>
        </View>

        <View style={styles.progressHeader}>
          <Text style={styles.progressLabel}>Profile Completion</Text>
          <Text style={styles.progressValue}>{completion}%</Text>
        </View>
        <View style={styles.progressTrack}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${completion}%`,
                backgroundColor: completion >= 80 ? COLORS.safe : COLORS.navy,
              },
            ]}
          />
        </View>
      </View>

      {/* Quick Action Buttons */}
      <View style={styles.grid}>
        <TouchableOpacity
          style={[styles.actionTile, { backgroundColor: COLORS.emergency }]}
          onPress={() => router.push("/scan")}
        >
          <Ionicons name="scan" size={24} color={COLORS.white} />
          <Text style={styles.tileTextWhite}>Scan QR Code</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionTile, { backgroundColor: COLORS.navy }]}
          onPress={() => router.push("/qr")}
        >
          <Ionicons name="qr-code" size={24} color={COLORS.white} />
          <Text style={styles.tileTextWhite}>My QR Code</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionTileLight}
          onPress={() => router.push("/hospitals")}
        >
          <Ionicons name="medkit" size={22} color={COLORS.emergency} />
          <Text style={styles.tileTextDark}>Nearby Hospitals</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionTileLight}
          onPress={() => router.push("/police")}
        >
          <Ionicons name="shield" size={22} color={COLORS.navy} />
          <Text style={styles.tileTextDark}>Police Stations</Text>
        </TouchableOpacity>
      </View>

      {/* QR Status Preview */}
      <View style={styles.card}>
        <View style={styles.rowBetween}>
          <Text style={styles.cardTitle}>My Safety QR Status</Text>
          <Text
            style={[
              styles.badge,
              {
                backgroundColor: qr?.status === "active" ? COLORS.safeSoft : COLORS.emergencySoft,
                color: qr?.status === "active" ? COLORS.safe : COLORS.emergency,
              },
            ]}
          >
            {qr?.status === "active" ? "Active" : qr?.status ?? "Inactive"}
          </Text>
        </View>

        {qr?.status === "active" && qr.image_base64 && (
          <Image source={{ uri: qr.image_base64 }} style={styles.qrPreview} />
        )}

        <TouchableOpacity style={styles.outlineBtn} onPress={() => router.push("/qr")}>
          <Text style={styles.outlineBtnText}>Manage / Share / Regenerate QR</Text>
        </TouchableOpacity>
      </View>

      {/* Personal & Contacts Summary */}
      <View style={styles.card}>
        <View style={styles.rowBetween}>
          <Text style={styles.cardTitle}>Personal Medical Summary</Text>
          <TouchableOpacity onPress={() => router.push("/profile")}>
            <Text style={styles.editLink}>Edit</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.summaryLine}>
          Blood Group: <Text style={styles.bold}>{profile?.blood_group || "Not set"}</Text>
        </Text>
        <Text style={styles.summaryLine}>
          Allergies: <Text style={styles.bold}>{profile?.allergies || "None recorded"}</Text>
        </Text>
        <Text style={styles.summaryLine}>
          Emergency Contacts: <Text style={styles.bold}>{contacts.length}</Text>
        </Text>
        <TouchableOpacity style={styles.outlineBtn} onPress={() => router.push("/contacts")}>
          <Text style={styles.outlineBtnText}>Manage Emergency Contacts</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={styles.logoutBtn}
        onPress={async () => {
          await logout();
          router.replace("/login");
        }}
      >
        <Ionicons name="log-out-outline" size={18} color={COLORS.emergency} />
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  container: { padding: 16, gap: 14, paddingBottom: 32 },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
  },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  welcome: { fontSize: 18, fontWeight: "800", color: COLORS.navy },
  email: { fontSize: 12, color: COLORS.textSecondary },
  progressHeader: { flexDirection: "row", justifyContent: "space-between", marginTop: 4 },
  progressLabel: { fontSize: 13, fontWeight: "700", color: COLORS.navy },
  progressValue: { fontSize: 13, fontWeight: "800", color: COLORS.navy },
  progressTrack: { height: 10, borderRadius: 99, backgroundColor: "#E2E8F0", overflow: "hidden" },
  progressFill: { height: "100%", borderRadius: 99 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  actionTile: {
    width: "48%",
    borderRadius: 14,
    padding: 16,
    alignItems: "center",
    gap: 8,
  },
  actionTileLight: {
    width: "48%",
    borderRadius: 14,
    padding: 16,
    alignItems: "center",
    gap: 8,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  tileTextWhite: { color: COLORS.white, fontWeight: "700", fontSize: 13 },
  tileTextDark: { color: COLORS.navy, fontWeight: "700", fontSize: 13 },
  cardTitle: { fontSize: 16, fontWeight: "700", color: COLORS.navy },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 99,
    fontSize: 12,
    fontWeight: "700",
    overflow: "hidden",
  },
  qrPreview: { width: 160, height: 160, alignSelf: "center" },
  outlineBtn: {
    borderWidth: 1,
    borderColor: COLORS.navy,
    borderRadius: 10,
    paddingVertical: 11,
    alignItems: "center",
  },
  outlineBtnText: { color: COLORS.navy, fontWeight: "700", fontSize: 13 },
  editLink: { color: COLORS.navy, fontWeight: "700", fontSize: 13 },
  summaryLine: { fontSize: 13, color: COLORS.textSecondary },
  bold: { color: COLORS.navy, fontWeight: "700" },
  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: COLORS.emergencySoft,
    borderWidth: 1,
    borderColor: COLORS.emergencyBorder,
  },
  logoutText: { color: COLORS.emergency, fontWeight: "700", fontSize: 14 },
});
