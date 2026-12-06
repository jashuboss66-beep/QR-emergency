import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { useAuth } from "../hooks/useAuth";
import { mobileApi } from "../services/api";
import type { ProfileData } from "../types";
import { COLORS } from "../utils/theme";

const CONSENT_FIELDS: Array<{ key: keyof ProfileData; label: string }> = [
  { key: "consent_show_age", label: "Show Calculated Age" },
  { key: "consent_show_gender", label: "Show Gender" },
  { key: "consent_show_mobile", label: "Show Personal Mobile" },
  { key: "consent_show_blood_group", label: "Show Blood Group" },
  { key: "consent_show_address", label: "Show Street Address" },
  { key: "consent_show_city_state", label: "Show City & State" },
  { key: "consent_show_allergies", label: "Show Medical Allergies" },
  { key: "consent_show_conditions", label: "Show Medical Conditions" },
  { key: "consent_show_notes", label: "Show Medical Notes" },
  { key: "consent_show_contacts", label: "Show Emergency Contacts" },
];

export default function ProfileScreen() {
  const { user, refreshUser } = useAuth();
  const router = useRouter();

  const [form, setForm] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      router.replace("/login");
      return;
    }
    mobileApi
      .getProfile()
      .then(setForm)
      .catch((e) => setErr(e instanceof Error ? e.message : "Failed to load profile."))
      .finally(() => setLoading(false));
  }, [user, router]);

  const handleSave = async () => {
    if (!form) return;
    setErr(null);
    setMsg(null);
    setSaving(true);
    try {
      const updated = await mobileApi.updateProfile({
        full_name: form.full_name,
        mobile_number: form.mobile_number,
        date_of_birth: form.date_of_birth || null,
        gender: form.gender || null,
        blood_group: form.blood_group || null,
        address: form.address || null,
        city: form.city || null,
        state: form.state || null,
        allergies: form.allergies || null,
        medical_conditions: form.medical_conditions || null,
        medical_notes: form.medical_notes || null,
        consent_show_photo: form.consent_show_photo,
        consent_show_age: form.consent_show_age,
        consent_show_gender: form.consent_show_gender,
        consent_show_mobile: form.consent_show_mobile,
        consent_show_blood_group: form.consent_show_blood_group,
        consent_show_address: form.consent_show_address,
        consent_show_city_state: form.consent_show_city_state,
        consent_show_allergies: form.consent_show_allergies,
        consent_show_conditions: form.consent_show_conditions,
        consent_show_notes: form.consent_show_notes,
        consent_show_contacts: form.consent_show_contacts,
      });
      setForm(updated);
      await refreshUser();
      setMsg("Profile & consent preferences saved.");
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Failed to save profile.");
    } finally {
      setSaving(false);
    }
  };

  if (loading || !form) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.navy} />
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {err && <Text style={styles.error}>{err}</Text>}
      {msg && <Text style={styles.success}>{msg}</Text>}

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Personal Details</Text>
        <Text style={styles.label}>Full Name</Text>
        <TextInput
          style={styles.input}
          value={form.full_name}
          onChangeText={(v) => setForm({ ...form, full_name: v })}
        />

        <Text style={styles.label}>Mobile Number</Text>
        <TextInput
          style={styles.input}
          keyboardType="phone-pad"
          value={form.mobile_number}
          onChangeText={(v) => setForm({ ...form, mobile_number: v })}
        />

        <Text style={styles.label}>
          Date of Birth (YYYY-MM-DD){form.age !== null ? ` • Age: ${form.age}` : ""}
        </Text>
        <TextInput
          style={styles.input}
          placeholder="1998-05-15"
          value={form.date_of_birth ?? ""}
          onChangeText={(v) => setForm({ ...form, date_of_birth: v || null })}
        />

        <Text style={styles.label}>Blood Group (e.g. O+, A-, AB+)</Text>
        <TextInput
          style={styles.input}
          placeholder="O+"
          autoCapitalize="characters"
          value={form.blood_group ?? ""}
          onChangeText={(v) => setForm({ ...form, blood_group: v || null })}
        />

        <Text style={styles.label}>City</Text>
        <TextInput
          style={styles.input}
          value={form.city ?? ""}
          onChangeText={(v) => setForm({ ...form, city: v || null })}
        />

        <Text style={styles.label}>State</Text>
        <TextInput
          style={styles.input}
          value={form.state ?? ""}
          onChangeText={(v) => setForm({ ...form, state: v || null })}
        />

        <Text style={styles.label}>Medical Allergies</Text>
        <TextInput
          style={[styles.input, { minHeight: 60 }]}
          multiline
          value={form.allergies ?? ""}
          onChangeText={(v) => setForm({ ...form, allergies: v || null })}
        />

        <Text style={styles.label}>Existing Medical Conditions</Text>
        <TextInput
          style={[styles.input, { minHeight: 60 }]}
          multiline
          value={form.medical_conditions ?? ""}
          onChangeText={(v) => setForm({ ...form, medical_conditions: v || null })}
        />

        <Text style={styles.label}>Important Medical Notes</Text>
        <TextInput
          style={[styles.input, { minHeight: 60 }]}
          multiline
          value={form.medical_notes ?? ""}
          onChangeText={(v) => setForm({ ...form, medical_notes: v || null })}
        />
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Consent Visibility Controls</Text>
        <Text style={styles.hint}>
          Only enabled fields are shown when someone scans your emergency QR code.
        </Text>
        {CONSENT_FIELDS.map((item) => (
          <View key={item.key} style={styles.switchRow}>
            <Text style={styles.switchLabel}>{item.label}</Text>
            <Switch
              value={Boolean(form[item.key])}
              onValueChange={(val) => setForm({ ...form, [item.key]: val })}
              trackColor={{ false: "#CBD5E1", true: COLORS.safe }}
            />
          </View>
        ))}
      </View>

      <TouchableOpacity style={styles.saveBtn} onPress={handleSave} disabled={saving}>
        {saving ? (
          <ActivityIndicator color={COLORS.white} />
        ) : (
          <Text style={styles.saveBtnText}>Save Profile &amp; Consent</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  container: { padding: 16, gap: 14, paddingBottom: 36 },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
  },
  sectionTitle: { fontSize: 16, fontWeight: "800", color: COLORS.navy },
  hint: { fontSize: 12, color: COLORS.textSecondary, marginBottom: 4 },
  label: { fontSize: 12, fontWeight: "700", color: COLORS.navy, marginTop: 4 },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  switchRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  switchLabel: { fontSize: 14, color: COLORS.textPrimary },
  saveBtn: {
    backgroundColor: COLORS.navy,
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: "center",
  },
  saveBtnText: { color: COLORS.white, fontWeight: "700", fontSize: 15 },
  error: {
    backgroundColor: COLORS.emergencySoft,
    color: COLORS.emergency,
    padding: 12,
    borderRadius: 10,
  },
  success: {
    backgroundColor: COLORS.safeSoft,
    color: COLORS.safe,
    padding: 12,
    borderRadius: 10,
    fontWeight: "600",
  },
});
