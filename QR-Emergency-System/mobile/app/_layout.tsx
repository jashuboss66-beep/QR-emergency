import React from "react";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { AuthProvider } from "../hooks/useAuth";
import { COLORS } from "../utils/theme";

export default function RootLayout() {
  return (
    <AuthProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: COLORS.navy },
          headerTintColor: COLORS.white,
          headerTitleStyle: { fontWeight: "700" },
          contentStyle: { backgroundColor: COLORS.background },
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="login" options={{ title: "Sign In" }} />
        <Stack.Screen name="register" options={{ title: "Create Account" }} />
        <Stack.Screen name="dashboard" options={{ title: "QR Safety Dashboard" }} />
        <Stack.Screen name="profile" options={{ title: "Personal & Medical Profile" }} />
        <Stack.Screen name="contacts" options={{ title: "Emergency Contacts" }} />
        <Stack.Screen name="qr" options={{ title: "My Emergency QR" }} />
        <Stack.Screen name="scan" options={{ title: "Scan Emergency QR" }} />
        <Stack.Screen name="emergency/[token]" options={{ title: "Emergency Profile" }} />
        <Stack.Screen name="hospitals" options={{ title: "Nearby Hospitals" }} />
        <Stack.Screen name="police" options={{ title: "Nearby Police Stations" }} />
        <Stack.Screen name="settings" options={{ title: "Settings" }} />
      </Stack>
    </AuthProvider>
  );
}
