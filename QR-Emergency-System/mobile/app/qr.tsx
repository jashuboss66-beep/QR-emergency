import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";
import { useRouter } from "expo-router";
import { useAuth } from "../hooks/useAuth";
import { mobileApi } from "../services/api";
import type { QRCodeData } from "../types";
import { COLORS } from "../utils/theme";

export default function MyQRScreen() {
  const { user } = useAuth();
  const router = useRouter();

  const [qr, setQr] = useState<QRCodeData | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      router.replace("/login");
      return;
    }
    mobileApi
      .getMyQR()
      .then(setQr)
      .catch((e) => setErr(e instanceof Error ? e.message : "Failed to load QR code."))
      .finally(() => setLoading(false));
  }, [user, router]);

  const handleRegenerate = async () => {
    setErr(null);
    setMsg(null);
    setBusy(true);
    try {
      const next = await mobileApi.regenerateQR();
      setQr(next);
      setMsg("New QR generated. Old QR codes are now revoked.");
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Failed to regenerate QR.");
    } finally {
      setBusy(false);
    }
  };

  const handleDeactivate = async () => {
    setErr(null);
    setMsg(null);
    setBusy(true);
    try {
      const updated = await mobileApi.deactivateQR();
      setQr(updated);
      setMsg("QR code deactivated.");
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Failed to deactivate QR.");
    } finally {
      setBusy(false);
    }
  };

  const handleSharePNG = async () => {
    if (!qr?.image_base64) return;
    try {
      const base64Body = qr.image_base64.replace(/^data:image\/png;base64,/, "");
      const fileUri = `${FileSystem.cacheDirectory}emergency-qr.png`;
      await FileSystem.writeAsStringAsync(fileUri, base64Body, {
        encoding: FileSystem.EncodingType.Base64,
      });
      await Sharing.shareAsync(fileUri, { mimeType: "image/png" });
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Unable to share QR image.");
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
      {msg && <Text style={styles.success}>{msg}</Text>}

      <View style={styles.card}>
        <Text style={styles.status}>
          Status: {qr?.status?.toUpperCase()} &bull; Scans: {qr?.scan_count ?? 0}
        </Text>

        {qr?.status === "active" && qr.image_base64 ? (
          <View style={styles.qrFrame}>
            <Image source={{ uri: qr.image_base64 }} style={styles.qrImage} />
            <Text style={styles.ownerName}>{user?.full_name}</Text>
            <Text style={styles.caption}>Emergency Personal Safety ID</Text>
          </View>
        ) : (
          <Text style={styles.inactiveNotice}>
            Your QR code is currently {qr?.status}. Tap Regenerate New QR to activate a fresh code.
          </Text>
        )}

        <Text style={styles.urlText}>{qr?.qr_url}</Text>

        <View style={styles.btnGroup}>
          {qr?.status === "active" && (
            <TouchableOpacity style={styles.navyBtn} onPress={handleSharePNG}>
              <Text style={styles.btnText}>Save / Share QR PNG</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity style={styles.safeBtn} onPress={handleRegenerate} disabled={busy}>
            <Text style={styles.btnText}>Regenerate New QR</Text>
          </TouchableOpacity>
          {qr?.status === "active" && (
            <TouchableOpacity style={styles.redBtn} onPress={handleDeactivate} disabled={busy}>
              <Text style={styles.btnText}>Deactivate QR</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  container: { padding: 16, gap: 12 },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    gap: 14,
  },
  status: { fontSize: 13, fontWeight: "700", color: COLORS.navy },
  qrFrame: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: COLORS.navy,
    alignItems: "center",
  },
  qrImage: { width: 220, height: 220 },
  ownerName: { fontSize: 16, fontWeight: "800", color: COLORS.navy, marginTop: 8 },
  caption: { fontSize: 12, color: COLORS.textSecondary },
  inactiveNotice: { textAlign: "center", color: COLORS.textSecondary, paddingVertical: 20 },
  urlText: { fontSize: 11, color: COLORS.textSecondary, textAlign: "center" },
  btnGroup: { width: "100%", gap: 10 },
  navyBtn: { backgroundColor: COLORS.navy, paddingVertical: 13, borderRadius: 12, alignItems: "center" },
  safeBtn: { backgroundColor: COLORS.safe, paddingVertical: 13, borderRadius: 12, alignItems: "center" },
  redBtn: { backgroundColor: COLORS.emergency, paddingVertical: 13, borderRadius: 12, alignItems: "center" },
  btnText: { color: COLORS.white, fontWeight: "700", fontSize: 14 },
  error: { backgroundColor: COLORS.emergencySoft, color: COLORS.emergency, padding: 12, borderRadius: 10 },
  success: { backgroundColor: COLORS.safeSoft, color: COLORS.safe, padding: 12, borderRadius: 10 },
});
