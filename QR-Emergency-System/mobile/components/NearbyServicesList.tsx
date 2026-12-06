import React, { useState } from "react";
import {
  ActivityIndicator,
  Linking,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import * as Location from "expo-location";
import { Ionicons } from "@expo/vector-icons";
import { mobileApi } from "../services/api";
import type { NearbyServicesResponse } from "../types";
import { COLORS } from "../utils/theme";

export default function NearbyServicesList({
  serviceType,
}: {
  serviceType: "hospital" | "police";
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<NearbyServicesResponse | null>(null);

  const label = serviceType === "hospital" ? "Hospitals" : "Police Stations";

  const fetchServices = async () => {
    setError(null);
    setLoading(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setError(
          "Location permission was denied. Enable location access in your Android settings to locate nearby services. Your location is never stored."
        );
        setLoading(false);
        return;
      }

      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const res =
        serviceType === "hospital"
          ? await mobileApi.getNearbyHospitals(pos.coords.latitude, pos.coords.longitude)
          : await mobileApi.getNearbyPolice(pos.coords.latitude, pos.coords.longitude);
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : `Failed to fetch nearby ${label.toLowerCase()}.`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[
          styles.primaryBtn,
          { backgroundColor: serviceType === "hospital" ? COLORS.emergency : COLORS.navy },
        ]}
        onPress={fetchServices}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color={COLORS.white} />
        ) : (
          <Ionicons
            name={serviceType === "hospital" ? "medkit" : "shield"}
            size={18}
            color={COLORS.white}
          />
        )}
        <Text style={styles.primaryBtnText}>
          {loading ? `Searching nearby ${label.toLowerCase()}...` : `Find Nearby ${label}`}
        </Text>
      </TouchableOpacity>

      {error && (
        <View style={styles.errorBox}>
          <Ionicons name="alert-circle" size={18} color={COLORS.emergency} />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      {data && (
        <View style={styles.results}>
          <View style={styles.metaBar}>
            <Text style={styles.metaText}>
              {data.count} found via {data.provider}
            </Text>
            <TouchableOpacity onPress={() => Linking.openURL(data.fallback_maps_url)}>
              <Text style={styles.linkText}>Open in Maps</Text>
            </TouchableOpacity>
          </View>

          {data.notice && <Text style={styles.noticeText}>{data.notice}</Text>}

          {data.services.map((svc, idx) => (
            <View key={`${svc.name}-${idx}`} style={styles.card}>
              <View style={styles.cardTop}>
                <Text style={styles.svcName}>{svc.name}</Text>
                <Text style={styles.distanceBadge}>{svc.distance_km} km</Text>
              </View>
              <Text style={styles.address}>{svc.address}</Text>
              <Text style={styles.phoneNote}>
                {svc.phone && svc.phone_verified
                  ? `Verified Phone: ${svc.phone}`
                  : "Phone number not verified in directory"}
              </Text>

              <View style={styles.actions}>
                <TouchableOpacity
                  style={styles.dirBtn}
                  onPress={() => Linking.openURL(svc.directions_url)}
                >
                  <Ionicons name="navigate" size={15} color={COLORS.white} />
                  <Text style={styles.btnText}>Directions</Text>
                </TouchableOpacity>

                {svc.phone && svc.phone_verified && (
                  <TouchableOpacity
                    style={styles.callBtn}
                    onPress={() => Linking.openURL(`tel:${svc.phone}`)}
                  >
                    <Ionicons name="call" size={15} color={COLORS.white} />
                    <Text style={styles.btnText}>Call</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 12 },
  primaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
  },
  primaryBtnText: { color: COLORS.white, fontWeight: "700", fontSize: 15 },
  errorBox: {
    flexDirection: "row",
    gap: 8,
    backgroundColor: COLORS.emergencySoft,
    borderColor: COLORS.emergencyBorder,
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
  },
  errorText: { flex: 1, color: COLORS.emergency, fontSize: 13 },
  results: { gap: 10 },
  metaBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 4,
  },
  metaText: { fontSize: 12, color: COLORS.textSecondary },
  linkText: { fontSize: 12, fontWeight: "700", color: COLORS.navy },
  noticeText: {
    backgroundColor: "#FFFBEB",
    color: "#92400E",
    padding: 12,
    borderRadius: 10,
    fontSize: 13,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 6,
  },
  cardTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", gap: 8 },
  svcName: { flex: 1, fontSize: 15, fontWeight: "700", color: COLORS.navy },
  distanceBadge: {
    backgroundColor: COLORS.navySoft,
    color: COLORS.navy,
    fontWeight: "700",
    fontSize: 12,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 99,
  },
  address: { fontSize: 13, color: COLORS.textSecondary },
  phoneNote: { fontSize: 12, color: COLORS.safe, fontWeight: "600" },
  actions: { flexDirection: "row", gap: 8, marginTop: 6 },
  dirBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: COLORS.navy,
    paddingVertical: 10,
    borderRadius: 10,
  },
  callBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: COLORS.safe,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
  },
  btnText: { color: COLORS.white, fontWeight: "700", fontSize: 13 },
});
