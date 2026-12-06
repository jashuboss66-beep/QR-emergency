import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { ApiError, getApiBaseUrl, mobileApi } from "../../services/api";
import type { PublicEmergencyProfile } from "../../types";
import HelplinesSection from "../../components/HelplinesSection";
import { COLORS } from "../../utils/theme";

export default function EmergencyProfileScreen() {
  const { token } = useLocalSearchParams<{ token: string }>();
  const router = useRouter();

  const [profile, setProfile] = useState<PublicEmergencyProfile | null>(null);
  const [baseUrl, setBaseUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getApiBaseUrl().then(setBaseUrl);
    if (!token) return;
    mobileApi
      .getEmergencyProfile(token)
      .then(setProfile)
      .catch((err) => {
        if (err instanceof ApiError) {
          setError(err.message);
        } else {
          setError("Unable to load emergency profile.");
        }
      })
      .finally(() => setLoading(false));
  }, [token]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.emergency} />
      </View>
    );
  }

  if (error || !profile) {
    return (
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.errorCard}>
          <Ionicons name="alert-circle" size={40} color={COLORS.emergency} />
          <Text style={styles.errorTitle}>Emergency QR Unavailable</Text>
          <Text style={styles.errorMsg}>{error || "Invalid or deactivated QR code."}</Text>
          <TouchableOpacity style={styles.call112Btn} onPress={() => Linking.openURL("tel:112")}>
            <Text style={styles.btnText}>Call 112 National Emergency</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.navyBtn} onPress={() => router.replace("/scan")}>
            <Text style={styles.btnText}>Scan Another QR</Text>
          </TouchableOpacity>
        </View>
        <HelplinesSection />
      </ScrollView>
    );
  }

  const primaryContact = profile.emergency_contacts[0];

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* Urgent Header */}
      <View style={styles.banner}>
        <Text style={styles.bannerTitle}>EMERGENCY MEDICAL ID</Text>
        <TouchableOpacity style={styles.call112Btn} onPress={() => Linking.openURL("tel:112")}>
          <Ionicons name="call" size={16} color={COLORS.white} />
          <Text style={styles.btnText}>Call 112 Helpline</Text>
        </TouchableOpacity>
      </View>

      {/* Identity Card */}
      <View style={styles.card}>
        <View style={styles.identityRow}>
          {profile.profile_photo_url && baseUrl ? (
            <Image
              source={{ uri: `${baseUrl}${profile.profile_photo_url}` }}
              style={styles.avatar}
            />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Ionicons name="person" size={34} color={COLORS.navy} />
            </View>
          )}
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>{profile.full_name}</Text>
            <View style={styles.badges}>
              {profile.blood_group && (
                <Text style={styles.bloodBadge}>Blood: {profile.blood_group}</Text>
              )}
              {profile.age !== null && <Text style={styles.ageBadge}>Age: {profile.age}</Text>}
            </View>
            {(profile.city || profile.state) && (
              <Text style={styles.meta}>
                {[profile.city, profile.state].filter(Boolean).join(", ")}
              </Text>
            )}
          </View>
        </View>

        {primaryContact && (
          <TouchableOpacity
            style={styles.safeBtn}
            onPress={() => Linking.openURL(`tel:${primaryContact.mobile_number}`)}
          >
            <Ionicons name="call" size={18} color={COLORS.white} />
            <Text style={styles.btnText}>
              Call Emergency Contact ({primaryContact.name})
            </Text>
          </TouchableOpacity>
        )}

        <View style={styles.serviceBtns}>
          <TouchableOpacity style={styles.navyBtnHalf} onPress={() => router.push("/hospitals")}>
            <Text style={styles.btnText}>Nearby Hospital</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.navyBtnHalf} onPress={() => router.push("/police")}>
            <Text style={styles.btnText}>Nearby Police</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Medical Info */}
      <View style={styles.allergyCard}>
        <Text style={styles.allergyTitle}>Medical Allergies</Text>
        <Text style={styles.bodyText}>{profile.allergies || "None shared or recorded"}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Conditions &amp; Notes</Text>
        <Text style={styles.bodyText}>
          Conditions: {profile.medical_conditions || "None shared"}
        </Text>
        {profile.medical_notes && (
          <Text style={styles.bodyText}>Notes: {profile.medical_notes}</Text>
        )}
      </View>

      {/* Contacts */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Emergency Contacts</Text>
        {profile.emergency_contacts.length === 0 ? (
          <Text style={styles.meta}>No emergency contacts shared.</Text>
        ) : (
          profile.emergency_contacts.map((c) => (
            <View key={c.id} style={styles.contactRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.contactName}>
                  #{c.priority} {c.name}
                </Text>
                <Text style={styles.meta}>
                  {c.relationship_type} &bull; {c.mobile_number}
                </Text>
              </View>
              <TouchableOpacity
                style={styles.callSmallBtn}
                onPress={() => Linking.openURL(`tel:${c.mobile_number}`)}
              >
                <Ionicons name="call" size={16} color={COLORS.white} />
                <Text style={styles.btnText}>Call</Text>
              </TouchableOpacity>
            </View>
          ))
        )}
      </View>

      <HelplinesSection helplines={profile.helplines} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  container: { padding: 16, gap: 12, paddingBottom: 36 },
  banner: {
    backgroundColor: COLORS.emergency,
    borderRadius: 16,
    padding: 16,
    gap: 10,
  },
  bannerTitle: { color: COLORS.white, fontWeight: "800", fontSize: 15, textAlign: "center" },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
  },
  identityRow: { flexDirection: "row", gap: 14, alignItems: "center" },
  avatar: { width: 72, height: 72, borderRadius: 16 },
  avatarPlaceholder: {
    width: 72,
    height: 72,
    borderRadius: 16,
    backgroundColor: COLORS.navySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  name: { fontSize: 20, fontWeight: "800", color: COLORS.navy },
  badges: { flexDirection: "row", gap: 8, marginTop: 4, flexWrap: "wrap" },
  bloodBadge: {
    backgroundColor: COLORS.emergency,
    color: COLORS.white,
    fontWeight: "800",
    fontSize: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    overflow: "hidden",
  },
  ageBadge: {
    backgroundColor: COLORS.navySoft,
    color: COLORS.navy,
    fontWeight: "700",
    fontSize: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    overflow: "hidden",
  },
  meta: { fontSize: 12, color: COLORS.textSecondary, marginTop: 4 },
  safeBtn: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    backgroundColor: COLORS.safe,
    paddingVertical: 14,
    borderRadius: 12,
  },
  serviceBtns: { flexDirection: "row", gap: 8 },
  navyBtnHalf: {
    flex: 1,
    backgroundColor: COLORS.navy,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
  },
  call112Btn: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#991B1B",
    paddingVertical: 12,
    borderRadius: 10,
  },
  navyBtn: {
    backgroundColor: COLORS.navy,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
    alignItems: "center",
  },
  btnText: { color: COLORS.white, fontWeight: "700", fontSize: 13 },
  allergyCard: {
    backgroundColor: COLORS.emergencySoft,
    borderColor: COLORS.emergencyBorder,
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    gap: 4,
  },
  allergyTitle: { fontSize: 15, fontWeight: "800", color: COLORS.emergency },
  sectionTitle: { fontSize: 15, fontWeight: "800", color: COLORS.navy },
  bodyText: { fontSize: 14, color: COLORS.textPrimary },
  contactRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.background,
    borderRadius: 12,
    padding: 12,
    gap: 8,
  },
  contactName: { fontSize: 14, fontWeight: "700", color: COLORS.navy },
  callSmallBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: COLORS.safe,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 10,
  },
  errorCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 20,
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    borderColor: COLORS.emergencyBorder,
  },
  errorTitle: { fontSize: 18, fontWeight: "800", color: COLORS.navy },
  errorMsg: { fontSize: 13, color: COLORS.textSecondary, textAlign: "center" },
});
