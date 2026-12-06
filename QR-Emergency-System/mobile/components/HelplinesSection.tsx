import React from "react";
import { Linking, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { HelplineItem } from "../types";
import { COLORS } from "../utils/theme";

const DEFAULT_HELPLINES: HelplineItem[] = [
  {
    name: "National Emergency Response (ERSS)",
    number: "112",
    category: "All Emergencies",
    description: "Unified pan-India emergency number for police, fire, and ambulance assistance.",
    verified: true,
  },
  {
    name: "Ambulance Emergency Service",
    number: "108",
    category: "Ambulance",
    description: "Emergency medical ambulance service (verify local state availability).",
    verified: true,
  },
  {
    name: "Police Emergency",
    number: "100",
    category: "Police",
    description: "Direct police control room helpline in India.",
    verified: true,
  },
  {
    name: "Fire & Rescue Services",
    number: "101",
    category: "Fire",
    description: "Emergency fire brigade and rescue helpline.",
    verified: true,
  },
];

export default function HelplinesSection({ helplines }: { helplines?: HelplineItem[] }) {
  const list = helplines && helplines.length > 0 ? helplines : DEFAULT_HELPLINES;

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Ionicons name="call" size={20} color={COLORS.emergency} />
        <Text style={styles.title}>Verified Emergency Helplines (India)</Text>
      </View>
      <Text style={styles.subtitle}>Tap any verified number to open your mobile dialer.</Text>

      {list.map((h) => (
        <View key={`${h.number}-${h.name}`} style={styles.row}>
          <View style={styles.info}>
            <Text style={styles.name}>{h.name}</Text>
            <Text style={styles.desc}>{h.description}</Text>
          </View>
          <TouchableOpacity
            style={styles.callBtn}
            onPress={() => Linking.openURL(`tel:${h.number}`)}
          >
            <Ionicons name="call" size={16} color={COLORS.white} />
            <Text style={styles.callText}>{h.number}</Text>
          </TouchableOpacity>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
  },
  header: { flexDirection: "row", alignItems: "center", gap: 8 },
  title: { fontSize: 16, fontWeight: "700", color: COLORS.navy },
  subtitle: { fontSize: 12, color: COLORS.textSecondary },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: COLORS.background,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
  },
  info: { flex: 1 },
  name: { fontSize: 14, fontWeight: "700", color: COLORS.navy },
  desc: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  callBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: COLORS.emergency,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
  },
  callText: { color: COLORS.white, fontWeight: "800", fontSize: 14 },
});
