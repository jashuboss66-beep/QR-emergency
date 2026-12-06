export interface User {
  id: number;
  full_name: string;
  email: string;
  mobile_number: string;
  role: "user" | "admin";
  is_active: boolean;
  created_at: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface ProfileData {
  user_id: number;
  full_name: string;
  email: string;
  mobile_number: string;
  profile_photo_url: string | null;
  date_of_birth: string | null;
  age: number | null;
  gender: string | null;
  blood_group: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  allergies: string | null;
  medical_conditions: string | null;
  medical_notes: string | null;

  consent_show_photo: boolean;
  consent_show_age: boolean;
  consent_show_gender: boolean;
  consent_show_mobile: boolean;
  consent_show_blood_group: boolean;
  consent_show_address: boolean;
  consent_show_city_state: boolean;
  consent_show_allergies: boolean;
  consent_show_conditions: boolean;
  consent_show_notes: boolean;
  consent_show_contacts: boolean;

  profile_completion_percentage: number;
  updated_at: string | null;
}

export interface EmergencyContact {
  id: number;
  user_id: number;
  name: string;
  relationship_type: string;
  mobile_number: string;
  priority: number;
  created_at: string;
  updated_at: string;
}

export interface QRCodeData {
  id: number;
  token: string;
  qr_url: string;
  status: "active" | "deactivated" | "revoked";
  scan_count: number;
  last_scanned_at: string | null;
  created_at: string;
  deactivated_at: string | null;
  deactivated_reason: string | null;
  download_endpoint: string;
  image_base64: string | null;
}

export interface HelplineItem {
  name: string;
  number: string;
  category: string;
  description: string;
  verified: boolean;
}

export interface PublicEmergencyProfile {
  token_status: string;
  full_name: string;
  profile_photo_url: string | null;
  age: number | null;
  gender: string | null;
  mobile_number: string | null;
  blood_group: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  allergies: string | null;
  medical_conditions: string | null;
  medical_notes: string | null;
  emergency_contacts: Array<{
    id: number;
    name: string;
    relationship_type: string;
    mobile_number: string;
    priority: number;
  }>;
  helplines: HelplineItem[];
  last_updated: string | null;
}

export interface NearbyServiceItem {
  name: string;
  address: string;
  distance_km: number;
  phone: string | null;
  phone_verified: boolean;
  latitude: number;
  longitude: number;
  directions_url: string;
  source: string;
}

export interface NearbyServicesResponse {
  service_type: "hospital" | "police";
  provider: string;
  count: number;
  services: NearbyServiceItem[];
  fallback_maps_url: string;
  notice: string | null;
}

export interface AdminStats {
  total_users: number;
  active_users: number;
  inactive_users: number;
  total_qr_codes: number;
  active_qr_codes: number;
  inactive_qr_codes: number;
  total_qr_scans: number;
  total_audit_events: number;
  system_health: string;
}

export interface AdminUserItem {
  id: number;
  full_name: string;
  email: string;
  mobile_number: string;
  role: string;
  is_active: boolean;
  created_at: string;
  qr_status: string | null;
  qr_scan_count: number;
}

export interface AuditLogItem {
  id: number;
  user_id: number | null;
  actor_user_id: number | null;
  action: string;
  resource_type: string | null;
  resource_id: string | null;
  ip_address: string | null;
  details: string | null;
  created_at: string;
}
