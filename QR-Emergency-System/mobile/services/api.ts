import AsyncStorage from "@react-native-async-storage/async-storage";
import type {
  AuthResponse,
  EmergencyContact,
  HelplineItem,
  NearbyServicesResponse,
  ProfileData,
  PublicEmergencyProfile,
  QRCodeData,
  User,
} from "../types";

const TOKEN_KEY = "qr_safety_jwt";
const API_URL_KEY = "qr_safety_api_url";

// Android Emulator reaches host machine localhost via 10.0.2.2
const DEFAULT_API_BASE_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL?.replace(/\/$/, "") || "http://10.0.2.2:8000";

export async function getApiBaseUrl(): Promise<string> {
  const override = await AsyncStorage.getItem(API_URL_KEY);
  return (override || DEFAULT_API_BASE_URL).replace(/\/$/, "");
}

export async function setApiBaseUrlOverride(url: string | null): Promise<void> {
  if (url && url.trim()) {
    await AsyncStorage.setItem(API_URL_KEY, url.trim().replace(/\/$/, ""));
  } else {
    await AsyncStorage.removeItem(API_URL_KEY);
  }
}

export async function getStoredToken(): Promise<string | null> {
  return AsyncStorage.getItem(TOKEN_KEY);
}

export async function setStoredToken(token: string | null): Promise<void> {
  if (token) {
    await AsyncStorage.setItem(TOKEN_KEY, token);
  } else {
    await AsyncStorage.removeItem(TOKEN_KEY);
  }
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  requireAuth = true
): Promise<T> {
  const baseUrl = await getApiBaseUrl();
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string> | undefined),
  };

  if (!headers["Content-Type"] && !(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  if (requireAuth) {
    const token = await getStoredToken();
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
  }

  const res = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const errBody = await res.json();
      if (typeof errBody?.detail === "string") {
        message = errBody.detail;
      } else if (Array.isArray(errBody?.detail) && errBody.detail[0]?.msg) {
        message = errBody.detail[0].msg;
      }
    } catch {
      // Ignore parse failure
    }
    throw new ApiError(message, res.status);
  }

  return res.json() as Promise<T>;
}

export const mobileApi = {
  register: (payload: {
    full_name: string;
    email: string;
    mobile_number: string;
    password: string;
    confirm_password: string;
  }) =>
    request<AuthResponse>(
      "/api/auth/register",
      { method: "POST", body: JSON.stringify(payload) },
      false
    ),

  login: (payload: { email: string; password: string }) =>
    request<AuthResponse>(
      "/api/auth/login",
      { method: "POST", body: JSON.stringify(payload) },
      false
    ),

  me: () => request<User>("/api/auth/me"),

  logout: () => request<{ message: string }>("/api/auth/logout", { method: "POST" }),

  getProfile: () => request<ProfileData>("/api/users/profile"),

  updateProfile: (data: Partial<ProfileData>) =>
    request<ProfileData>("/api/users/profile", {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  getContacts: () => request<EmergencyContact[]>("/api/contacts"),

  createContact: (data: {
    name: string;
    relationship_type: string;
    mobile_number: string;
    priority: number;
  }) =>
    request<EmergencyContact>("/api/contacts", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  updateContact: (
    id: number,
    data: Partial<{
      name: string;
      relationship_type: string;
      mobile_number: string;
      priority: number;
    }>
  ) =>
    request<EmergencyContact>(`/api/contacts/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  deleteContact: (id: number) =>
    request<{ message: string }>(`/api/contacts/${id}`, { method: "DELETE" }),

  getMyQR: () => request<QRCodeData>("/api/qr/my-code"),

  regenerateQR: () => request<QRCodeData>("/api/qr/regenerate", { method: "POST" }),

  deactivateQR: () => request<QRCodeData>("/api/qr/deactivate", { method: "POST" }),

  getEmergencyProfile: (token: string) =>
    request<PublicEmergencyProfile>(`/api/emergency/${encodeURIComponent(token)}`, {}, false),

  getNearbyHospitals: (lat: number, lon: number, radius = 5000) =>
    request<NearbyServicesResponse>(
      `/api/services/hospitals?lat=${lat}&lon=${lon}&radius=${radius}`,
      {},
      false
    ),

  getNearbyPolice: (lat: number, lon: number, radius = 5000) =>
    request<NearbyServicesResponse>(
      `/api/services/police?lat=${lat}&lon=${lon}&radius=${radius}`,
      {},
      false
    ),

  getHelplines: () => request<HelplineItem[]>("/api/services/helplines", {}, false),
};
