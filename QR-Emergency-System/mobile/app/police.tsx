import React from "react";
import { ScrollView, StyleSheet, Text } from "react-native";
import NearbyServicesList from "../components/NearbyServicesList";
import HelplinesSection from "../components/HelplinesSection";
import { COLORS } from "../utils/theme";

export default function PoliceScreen() {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.desc}>
        Find verified nearby police stations using your device GPS. Your location is never stored.
      </Text>
      <NearbyServicesList serviceType="police" />
      <HelplinesSection />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 14, paddingBottom: 32 },
  desc: { fontSize: 13, color: COLORS.textSecondary },
});
