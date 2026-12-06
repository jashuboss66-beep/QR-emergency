import React, { useState } from "react";
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { useRouter } from "expo-router";
import { extractQrToken } from "../utils/qrParser";
import { COLORS } from "../utils/theme";

export default function ScanQRScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [manualInput, setManualInput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handleBarcode = ({ data }: { data: string }) => {
    if (scanned) return;
    const token = extractQrToken(data);
    if (!token) {
      setError("Scanned QR is not a recognized QR Safety ID link.");
      return;
    }
    setScanned(true);
    router.push(`/emergency/${encodeURIComponent(token)}`);
  };

  const handleManualOpen = () => {
    const token = extractQrToken(manualInput);
    if (!token) {
      setError("Enter a valid QR emergency URL or token.");
      return;
    }
    router.push(`/emergency/${encodeURIComponent(token)}`);
  };

  return (
    <View style={styles.container}>
      {!permission ? (
        <Text style={styles.info}>Checking camera permissions...</Text>
      ) : !permission.granted ? (
        <View style={styles.permCard}>
          <Text style={styles.permTitle}>Camera Permission Needed</Text>
          <Text style={styles.permDesc}>
            Allow camera access to scan emergency QR codes directly.
          </Text>
          <TouchableOpacity style={styles.btn} onPress={requestPermission}>
            <Text style={styles.btnText}>Grant Camera Permission</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.cameraBox}>
          <CameraView
            style={StyleSheet.absoluteFillObject}
            facing="back"
            barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
            onBarcodeScanned={scanned ? undefined : handleBarcode}
          />
          <View style={styles.reticle} />
        </View>
      )}

      {scanned && (
        <TouchableOpacity style={styles.rescanBtn} onPress={() => setScanned(false)}>
          <Text style={styles.btnText}>Scan Again</Text>
        </TouchableOpacity>
      )}

      {error && <Text style={styles.error}>{error}</Text>}

      <View style={styles.manualCard}>
        <Text style={styles.manualTitle}>Or Enter QR Token Manually</Text>
        <TextInput
          style={styles.input}
          placeholder="Paste emergency URL or token"
          value={manualInput}
          onChangeText={setManualInput}
          autoCapitalize="none"
        />
        <TouchableOpacity style={styles.btn} onPress={handleManualOpen}>
          <Text style={styles.btnText}>Open Emergency Profile</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 14 },
  info: { textAlign: "center", color: COLORS.textSecondary, marginTop: 20 },
  permCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
  },
  permTitle: { fontSize: 16, fontWeight: "700", color: COLORS.navy },
  permDesc: { fontSize: 13, color: COLORS.textSecondary },
  cameraBox: {
    height: 300,
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: "#000",
    alignItems: "center",
    justifyContent: "center",
  },
  reticle: {
    width: 190,
    height: 190,
    borderWidth: 2,
    borderColor: COLORS.white,
    borderRadius: 16,
  },
  rescanBtn: {
    backgroundColor: COLORS.navy,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
  },
  manualCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
  },
  manualTitle: { fontSize: 14, fontWeight: "700", color: COLORS.navy },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  btn: {
    backgroundColor: COLORS.navy,
    paddingVertical: 13,
    borderRadius: 10,
    alignItems: "center",
  },
  btnText: { color: COLORS.white, fontWeight: "700", fontSize: 14 },
  error: {
    backgroundColor: COLORS.emergencySoft,
    color: COLORS.emergency,
    padding: 12,
    borderRadius: 10,
    fontSize: 13,
  },
});
