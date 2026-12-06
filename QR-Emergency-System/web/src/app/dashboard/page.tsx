"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Download,
  Printer,
  Edit3,
  PhoneCall,
  QrCode,
  ShieldCheck,
  ShieldAlert,
  LogOut,
  ExternalLink,
  Loader2,
  UserCircle,
  PlusCircle,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { API_BASE_URL, api, getStoredToken } from "@/services/api";
import type { EmergencyContact, ProfileData, QRCodeData } from "@/types";

export default function DashboardPage() {
  const { user, loading: authLoading, logout } = useAuth();
  const router = useRouter();

  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [qr, setQr] = useState<QRCodeData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login");
      return;
    }
    if (!user) return;

    const load = async () => {
      try {
        const [profData, contactData, qrData] = await Promise.all([
          api.getProfile(),
          api.getContacts(),
          api.getMyQR(),
        ]);
        setProfile(profData);
        setContacts(contactData);
        setQr(qrData);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load dashboard.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user, authLoading, router]);

  const handleDownloadQR = async () => {
    const token = getStoredToken();
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/qr/download`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("QR download failed. Make sure your QR is active.");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "emergency-safety-qr.png";
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to download QR.");
    }
  };

  const handlePrintQR = () => {
    window.print();
  };

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-navy-800" />
      </div>
    );
  }

  if (!user) return null;

  const completion = profile?.profile_completion_percentage ?? 0;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
      {/* Header */}
      <div className="no-print bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-4">
          {profile?.profile_photo_url ? (
            <img
              src={`${API_BASE_URL}${profile.profile_photo_url}`}
              alt={user.full_name}
              className="w-16 h-16 rounded-2xl object-cover border border-slate-200"
            />
          ) : (
            <div className="w-16 h-16 rounded-2xl bg-navy-50 text-navy-800 flex items-center justify-center">
              <UserCircle className="w-9 h-9" />
            </div>
          )}
          <div>
            <h1 className="text-2xl font-bold text-navy-800">Welcome, {user.full_name}</h1>
            <p className="text-sm text-slate-600">{user.email}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/profile"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-navy-800 hover:bg-navy-700 text-white text-sm font-semibold transition"
          >
            <Edit3 className="w-4 h-4" />
            Edit Profile
          </Link>
          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-700 text-sm font-semibold transition"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-emergency-50 border border-emergency-200 text-emergency-700 text-sm">
          {error}
        </div>
      )}

      {/* Completion Bar */}
      <div className="no-print bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-2.5">
        <div className="flex items-center justify-between text-sm">
          <span className="font-bold text-navy-800">Emergency Profile Completion</span>
          <span
            className={`font-bold ${
              completion >= 80 ? "text-safe-600" : "text-navy-700"
            }`}
          >
            {completion}%
          </span>
        </div>
        <div className="w-full h-3 rounded-full bg-slate-100 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all ${
              completion >= 80 ? "bg-safe-600" : "bg-navy-800"
            }`}
            style={{ width: `${completion}%` }}
          />
        </div>
        <p className="text-xs text-slate-500">
          Add blood group, date of birth, allergies, photo, and at least one emergency contact for
          maximum responder readiness.
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* QR Preview Card (Also printable) */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-col items-center text-center space-y-4">
          <div className="w-full flex items-center justify-between">
            <h2 className="font-bold text-navy-800 flex items-center gap-2">
              <QrCode className="w-5 h-5" />
              My Safety QR
            </h2>
            {qr?.status === "active" ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-safe-50 text-safe-700 border border-safe-100">
                <ShieldCheck className="w-3.5 h-3.5" />
                Active
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emergency-50 text-emergency-700 border border-emergency-100">
                <ShieldAlert className="w-3.5 h-3.5" />
                {qr?.status ?? "Inactive"}
              </span>
            )}
          </div>

          {qr?.status === "active" && qr.image_base64 ? (
            <div className="p-4 rounded-2xl border-2 border-navy-800 bg-white">
              <img src={qr.image_base64} alt="Personal Emergency QR Code" className="w-48 h-48" />
              <p className="text-xs font-bold text-navy-800 mt-2">{user.full_name}</p>
              <p className="text-[11px] text-slate-500">Scan for Emergency Info</p>
            </div>
          ) : (
            <div className="p-6 rounded-2xl bg-slate-50 border border-dashed border-slate-300 text-sm text-slate-600">
              Your QR code is currently deactivated. Regenerate a new active QR code from{" "}
              <Link href="/qr" className="text-navy-800 font-semibold underline">
                My QR Page
              </Link>
              .
            </div>
          )}

          <div className="no-print w-full grid grid-cols-2 gap-2 pt-1">
            <button
              onClick={handleDownloadQR}
              disabled={qr?.status !== "active"}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-navy-800 hover:bg-navy-700 text-white text-xs font-semibold disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              Download PNG
            </button>
            <button
              onClick={handlePrintQR}
              disabled={qr?.status !== "active"}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-50 text-navy-800 text-xs font-semibold disabled:opacity-50"
            >
              <Printer className="w-4 h-4" />
              Print QR
            </button>
          </div>

          <div className="no-print w-full flex items-center justify-between text-xs text-slate-500 pt-1 border-t border-slate-100">
            <span>Total scans: {qr?.scan_count ?? 0}</span>
            <Link href="/qr" className="text-navy-800 font-semibold hover:underline">
              Manage QR &rarr;
            </Link>
          </div>

          {qr?.status === "active" && (
            <Link
              href={`/emergency/${qr.token}`}
              className="no-print w-full inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-navy-700 hover:underline"
            >
              Preview Public Emergency Page <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>

        {/* Personal Info Summary */}
        <div className="no-print bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-navy-800">Personal &amp; Medical Summary</h2>
            <Link href="/profile" className="text-xs font-semibold text-navy-700 hover:underline">
              Edit &rarr;
            </Link>
          </div>

          <dl className="space-y-3 text-sm">
            <div className="flex justify-between gap-2 py-1.5 border-b border-slate-100">
              <dt className="text-slate-500">Blood Group</dt>
              <dd className="font-bold text-emergency-600">{profile?.blood_group || "Not set"}</dd>
            </div>
            <div className="flex justify-between gap-2 py-1.5 border-b border-slate-100">
              <dt className="text-slate-500">Age</dt>
              <dd className="font-semibold text-navy-800">
                {profile?.age !== null && profile?.age !== undefined ? `${profile.age} yrs` : "Not set"}
              </dd>
            </div>
            <div className="flex justify-between gap-2 py-1.5 border-b border-slate-100">
              <dt className="text-slate-500">City / State</dt>
              <dd className="font-semibold text-navy-800">
                {[profile?.city, profile?.state].filter(Boolean).join(", ") || "Not set"}
              </dd>
            </div>
            <div className="py-1.5 border-b border-slate-100">
              <dt className="text-slate-500 text-xs mb-1">Medical Allergies</dt>
              <dd className="font-medium text-navy-800">
                {profile?.allergies || "None recorded"}
              </dd>
            </div>
            <div className="py-1.5">
              <dt className="text-slate-500 text-xs mb-1">Conditions / Notes</dt>
              <dd className="font-medium text-navy-800">
                {profile?.medical_conditions || profile?.medical_notes || "None recorded"}
              </dd>
            </div>
          </dl>
        </div>

        {/* Emergency Contacts Summary */}
        <div className="no-print bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-navy-800 flex items-center gap-2">
              <PhoneCall className="w-4 h-4 text-emergency-600" />
              Emergency Contacts ({contacts.length})
            </h2>
            <Link href="/contacts" className="text-xs font-semibold text-navy-700 hover:underline">
              Manage &rarr;
            </Link>
          </div>

          {contacts.length === 0 ? (
            <div className="p-4 rounded-xl bg-slate-50 border border-dashed border-slate-300 text-center space-y-2">
              <p className="text-sm text-slate-600">No emergency contacts added yet.</p>
              <Link
                href="/contacts"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-navy-800 text-white text-xs font-semibold"
              >
                <PlusCircle className="w-4 h-4" />
                Add Emergency Contact
              </Link>
            </div>
          ) : (
            <div className="space-y-2.5">
              {contacts.slice(0, 4).map((c) => (
                <div
                  key={c.id}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-navy-800 truncate">
                      #{c.priority} {c.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {c.relationship_type} &bull; {c.mobile_number}
                    </p>
                  </div>
                  <a
                    href={`tel:${c.mobile_number}`}
                    className="shrink-0 p-2 rounded-lg bg-safe-600 hover:bg-safe-700 text-white"
                    title={`Call ${c.name}`}
                  >
                    <PhoneCall className="w-4 h-4" />
                  </a>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
