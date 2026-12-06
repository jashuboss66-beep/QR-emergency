import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../hooks/useAuth";
import { mobileApi } from "../services/api";
import type { EmergencyContact } from "../types";
import { COLORS } from "../utils/theme";

export default function ContactsScreen() {
  const { user } = useAuth();
  const router = useRouter();

  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [relationship, setRelationship] = useState("");
  const [mobile, setMobile] = useState("");
  const [priority, setPriority] = useState("1");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) {
      router.replace("/login");
      return;
    }
    mobileApi
      .getContacts()
      .then(setContacts)
      .catch((e) => setErr(e instanceof Error ? e.message : "Failed to load contacts."))
      .finally(() => setLoading(false));
  }, [user, router]);

  const handleAdd = async () => {
    setErr(null);
    setSaving(true);
    try {
      const created = await mobileApi.createContact({
        name: name.trim(),
        relationship_type: relationship.trim(),
        mobile_number: mobile.trim(),
        priority: Number(priority) || 1,
      });
      setContacts((prev) =>
        [...prev, created].sort((a, b) => a.priority - b.priority || a.id - b.id)
      );
      setName("");
      setRelationship("");
      setMobile("");
      setPriority("1");
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Failed to add contact.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await mobileApi.deleteContact(id);
      setContacts((prev) => prev.filter((c) => c.id !== id));
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Failed to delete contact.");
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.navy} />
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {err && <Text style={styles.error}>{err}</Text>}

      <View style={styles.card}>
        <Text style={styles.title}>Add Emergency Contact</Text>
        <TextInput
          style={styles.input}
          placeholder="Contact Person Name"
          value={name}
          onChangeText={setName}
        />
        <TextInput
          style={styles.input}
          placeholder="Relationship (e.g. Father, Spouse)"
          value={relationship}
          onChangeText={setRelationship}
        />
        <TextInput
          style={styles.input}
          placeholder="Mobile Number (+919876543210)"
          keyboardType="phone-pad"
          value={mobile}
          onChangeText={setMobile}
        />
        <TextInput
          style={styles.input}
          placeholder="Priority (1 = highest)"
          keyboardType="number-pad"
          value={priority}
          onChangeText={setPriority}
        />
        <TouchableOpacity style={styles.addBtn} onPress={handleAdd} disabled={saving}>
          <Text style={styles.btnText}>{saving ? "Adding..." : "Add Contact"}</Text>
        </TouchableOpacity>
      </View>

      {contacts.map((c) => (
        <View key={c.id} style={styles.contactCard}>
          <View style={{ flex: 1 }}>
            <Text style={styles.contactName}>
              #{c.priority} {c.name}
            </Text>
            <Text style={styles.contactMeta}>
              {c.relationship_type} &bull; {c.mobile_number}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.callBtn}
            onPress={() => Linking.openURL(`tel:${c.mobile_number}`)}
          >
            <Ionicons name="call" size={16} color={COLORS.white} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.delBtn} onPress={() => handleDelete(c.id)}>
            <Ionicons name="trash" size={16} color={COLORS.emergency} />
          </TouchableOpacity>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  container: { padding: 16, gap: 12, paddingBottom: 32 },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
  },
  title: { fontSize: 16, fontWeight: "800", color: COLORS.navy },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  addBtn: {
    backgroundColor: COLORS.navy,
    paddingVertical: 13,
    borderRadius: 10,
    alignItems: "center",
  },
  btnText: { color: COLORS.white, fontWeight: "700" },
  contactCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
  },
  contactName: { fontSize: 15, fontWeight: "700", color: COLORS.navy },
  contactMeta: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  callBtn: {
    backgroundColor: COLORS.safe,
    padding: 10,
    borderRadius: 10,
  },
  delBtn: {
    backgroundColor: COLORS.emergencySoft,
    padding: 10,
    borderRadius: 10,
  },
  error: {
    backgroundColor: COLORS.emergencySoft,
    color: COLORS.emergency,
    padding: 12,
    borderRadius: 10,
  },
});
