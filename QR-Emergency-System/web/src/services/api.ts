import type {
  AdminStats,
  AdminUserItem,
  AuditLogItem,
  AuthResponse,
  EmergencyContact,
  HelplineItem,
  NearbyServicesResponse,
  ProfileData,
  PublicEmergencyProfile,
  QRCodeData,
  User,
} from "@/types";

const RENDER_BACKEND_URL = "https://qr-emergency-wd2v.onrender.com";

function resolveApiBaseUrl(): string {
  const envUrl = process.env.NEXT_PUBLIC_API_BASE_URL?.trim().replace(/\/$/, "");
  if (envUrl) return envUrl;
  if (typeof window !== "undefined") {
    const host = window.location.hostname;
    if (host === "localhost" || host === "127.0.0.1") {
      return "http://localhost:8000";
    }
    return RENDER_BACKEND_URL;
  }
  return process.env.NODE_ENV === "production" ? RENDER_BACKEND_URL : "http://localhost:8000";
}

export const API_BASE_URL = resolveApiBaseUrl();

const TOKEN_KEY = "qr_emergency_token";

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string | null): void {
  if (typeof window === "undefined") return;
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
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
  const headers = new Headers(options.headers || {});
  if (!headers.has("Content-Type") && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  if (requireAuth) {
    const token = getStoredToken();
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    let message = `Request failed with status ${res.status}`;
    try {
      const errBody = await res.json();
      if (typeof errBody?.detail === "string") {
        message = errBody.detail;
      } else if (Array.isArray(errBody?.detail) && errBody.detail[0]?.msg) {
        message = errBody.detail[0].msg;
      }
    } catch {
      // Ignore JSON parse failure
    }
    throw new ApiError(message, res.status);
  }

  return res.json() as Promise<T>;
}

export const api = {
  // Auth
  register: (data: {
    full_name: string;
    email: string;
    mobile_number: string;
    password: string;
    confirm_password: string;
  }) =>
    request<AuthResponse>(
      "/api/auth/register",
      { method: "POST", body: JSON.stringify(data) },
      false
    ),

  login: (data: { email: string; password: string }) =>
    request<AuthResponse>(
      "/api/auth/login",
      { method: "POST", body: JSON.stringify(data) },
      false
    ),

  me: () => request<User>("/api/auth/me"),

  logout: () => request<{ message: string }>("/api/auth/logout", { method: "POST" }),

  // Profile
  getProfile: () => request<ProfileData>("/api/users/profile"),

  updateProfile: (data: Partial<ProfileData>) =>
    request<ProfileData>("/api/users/profile", {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  uploadPhoto: (file: File) => {
    const form = new FormData();
    form.append("file", file);
    return request<ProfileData>("/api/users/profile/photo", {
      method: "POST",
      body: form,
    });
  },

  // Contacts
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

  // QR
  getMyQR: () => request<QRCodeData>("/api/qr/my-code"),

  generateQR: () => request<QRCodeData>("/api/qr/generate", { method: "POST" }),

  regenerateQR: () => request<QRCodeData>("/api/qr/regenerate", { method: "POST" }),

  deactivateQR: () => request<QRCodeData>("/api/qr/deactivate", { method: "POST" }),

  // Public Emergency
  getEmergencyProfile: (token: string) =>
    request<PublicEmergencyProfile>(`/api/emergency/${encodeURIComponent(token)}`, {}, false),

  // Services & Helplines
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

  // Admin
  getAdminStats: () => request<AdminStats>("/api/admin/stats"),
  getAdminUsers: () => request<AdminUserItem[]>("/api/admin/users"),
  toggleAdminUser: (userId: number) =>
    request<{ id: number; is_active: boolean }>(`/api/admin/users/${userId}/toggle-active`, {
      method: "POST",
    }),
  deactivateUserQR: (userId: number, reason: string) =>
    request<{ message: string; qr_status: string }>(`/api/admin/qr/${userId}/deactivate`, {
      method: "POST",
      body: JSON.stringify({ reason }),
    }),
  getAuditLogs: (limit = 50) => request<AuditLogItem[]>(`/api/admin/audit-logs?limit=${limit}`),
};
