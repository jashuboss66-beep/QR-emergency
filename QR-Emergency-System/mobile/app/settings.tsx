import React, { useEffect, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { useAuth } from "../hooks/useAuth";
import { getApiBaseUrl, setApiBaseUrlOverride } from "../services/api";
import { COLORS } from "../utils/theme";

export default function SettingsScreen() {
  const { user, logout } = useAuth();
  const router = useRouter();

  const [apiUrl, setApiUrl] = useState("");
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    getApiBaseUrl().then(setApiUrl);
  }, []);

  const handleSaveUrl = async () => {
    await setApiBaseUrlOverride(apiUrl);
    setSavedMsg("Backend API URL updated.");
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>Backend API Configuration</Text>
        <Text style={styles.desc}>
          Default for Android Emulator is http://10.0.2.2:8000. On a physical phone, set your
          computer&apos;s LAN IP (e.g. http://192.168.1.10:8000).
        </Text>
        <TextInput
          style={styles.input}
          value={apiUrl}
          onChangeText={setApiUrl}
          autoCapitalize="none"
          placeholder="http://10.0.2.2:8000"
        />
        {savedMsg && <Text style={styles.success}>{savedMsg}</Text>}
        <TouchableOpacity style={styles.btn} onPress={handleSaveUrl}>
          <Text style={styles.btnText}>Save API Endpoint</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <Text style={styles.title}>Privacy &amp; Safety</Text>
        <Text style={styles.desc}>
          Your QR code contains only an unguessable token. Personal and medical details are shared
          strictly according to your consent toggles, and scanner GPS coordinates are never stored.
        </Text>
      </View>

      {user && (
        <TouchableOpacity
          style={styles.logoutBtn}
          onPress={async () => {
            await logout();
            router.replace("/login");
          }}
        >
          <Text style={styles.logoutText}>Sign Out ({user.email})</Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 14 },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
  },
  title: { fontSize: 16, fontWeight: "700", color: COLORS.navy },
  desc: { fontSize: 13, color: COLORS.textSecondary },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  btn: { backgroundColor: COLORS.navy, paddingVertical: 13, borderRadius: 10, alignItems: "center" },
  btnText: { color: COLORS.white, fontWeight: "700" },
  success: { color: COLORS.safe, fontSize: 13, fontWeight: "600" },
  logoutBtn: {
    backgroundColor: COLORS.emergencySoft,
    borderWidth: 1,
    borderColor: COLORS.emergencyBorder,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  logoutText: { color: COLORS.emergency, fontWeight: "700" },
});
