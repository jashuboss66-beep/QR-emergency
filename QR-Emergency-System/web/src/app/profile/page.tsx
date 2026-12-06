"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Save, Upload, Shield, Loader2, CheckCircle2, UserCircle } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { API_BASE_URL, api } from "@/services/api";
import type { ProfileData } from "@/types";

const BLOOD_GROUPS = ["", "A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

const CONSENT_ITEMS: Array<{ key: keyof ProfileData; label: string; hint: string }> = [
  { key: "consent_show_photo", label: "Profile Photograph", hint: "Helps responders verify identity" },
  { key: "consent_show_age", label: "Calculated Age", hint: "Derived from date of birth (DOB itself is hidden)" },
  { key: "consent_show_gender", label: "Gender", hint: "Optional demographic field" },
  { key: "consent_show_mobile", label: "Personal Mobile Number", hint: "Keep off if you prefer only emergency contacts shown" },
  { key: "consent_show_blood_group", label: "Blood Group", hint: "Critical for emergency medical transfusion" },
  { key: "consent_show_address", label: "Full Street Address", hint: "Private home address" },
  { key: "consent_show_city_state", label: "City & State", hint: "General region information" },
  { key: "consent_show_allergies", label: "Medical Allergies", hint: "Prevents dangerous medication reactions" },
  { key: "consent_show_conditions", label: "Existing Medical Conditions", hint: "e.g., Diabetes, Asthma, Epilepsy" },
  { key: "consent_show_notes", label: "Important Medical Notes", hint: "Additional instructions for paramedics" },
  { key: "consent_show_contacts", label: "Emergency Contacts", hint: "Show prioritized contacts with call buttons" },
];

export default function ProfilePage() {
  const { user, loading: authLoading, refreshUser } = useAuth();
  const router = useRouter();

  const [form, setForm] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login");
      return;
    }
    if (!user) return;
    api
      .getProfile()
      .then((data) => setForm(data))
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load profile"))
      .finally(() => setLoading(false));
  }, [user, authLoading, router]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    setError(null);
    setSuccess(null);
    setSaving(true);
    try {
      const updated = await api.updateProfile({
        full_name: form.full_name,
        mobile_number: form.mobile_number,
        date_of_birth: form.date_of_birth || null,
        gender: form.gender || null,
        blood_group: form.blood_group || null,
        address: form.address || null,
        city: form.city || null,
        state: form.state || null,
        allergies: form.allergies || null,
        medical_conditions: form.medical_conditions || null,
        medical_notes: form.medical_notes || null,
        consent_show_photo: form.consent_show_photo,
        consent_show_age: form.consent_show_age,
        consent_show_gender: form.consent_show_gender,
        consent_show_mobile: form.consent_show_mobile,
        consent_show_blood_group: form.consent_show_blood_group,
        consent_show_address: form.consent_show_address,
        consent_show_city_state: form.consent_show_city_state,
        consent_show_allergies: form.consent_show_allergies,
        consent_show_conditions: form.consent_show_conditions,
        consent_show_notes: form.consent_show_notes,
        consent_show_contacts: form.consent_show_contacts,
      });
      setForm(updated);
      await refreshUser();
      setSuccess("Personal profile and consent preferences saved.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save profile.");
    } finally {
      setSaving(false);
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setSuccess(null);
    setUploading(true);
    try {
      const updated = await api.uploadPhoto(file);
      setForm(updated);
      setSuccess("Profile photo updated.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Photo upload failed.");
    } finally {
      setUploading(false);
    }
  };

  if (authLoading || loading || !form) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-navy-800" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-800">Personal &amp; Medical Profile</h1>
        <p className="text-sm text-slate-600">
          Keep your emergency details up to date and control exactly what QR scanners can view.
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-emergency-50 border border-emergency-200 text-emergency-700 text-sm">
          {error}
        </div>
      )}
      {success && (
        <div className="p-4 rounded-xl bg-safe-50 border border-safe-200 text-safe-700 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5" />
          {success}
        </div>
      )}

      {/* Photo Upload Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-col sm:flex-row items-center gap-5">
        {form.profile_photo_url ? (
          <img
            src={`${API_BASE_URL}${form.profile_photo_url}`}
            alt={form.full_name}
            className="w-20 h-20 rounded-2xl object-cover border border-slate-200"
          />
        ) : (
          <div className="w-20 h-20 rounded-2xl bg-navy-50 text-navy-800 flex items-center justify-center">
            <UserCircle className="w-12 h-12" />
          </div>
        )}
        <div className="flex-1 text-center sm:text-left">
          <h2 className="font-bold text-navy-800">Profile Photograph</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            JPEG, PNG, or WebP up to 2 MB. EXIF metadata is stripped automatically for privacy.
          </p>
        </div>
        <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-navy-800 hover:bg-navy-700 text-white text-sm font-semibold transition">
          {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
          {uploading ? "Uploading..." : "Upload Photo"}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handlePhotoUpload}
            className="hidden"
          />
        </label>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Personal Info */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
          <h2 className="text-lg font-bold text-navy-800">Personal Information</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-navy-800 mb-1">Full Name</label>
              <input
                type="text"
                required
                value={form.full_name}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-navy-800 mb-1">Mobile Number</label>
              <input
                type="tel"
                required
                value={form.mobile_number}
                onChange={(e) => setForm({ ...form, mobile_number: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-navy-800 mb-1">
                Date of Birth {form.age !== null ? `(Age: ${form.age} yrs)` : ""}
              </label>
              <input
                type="date"
                value={form.date_of_birth ?? ""}
                onChange={(e) => setForm({ ...form, date_of_birth: e.target.value || null })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-navy-800 mb-1">
                Gender (Optional)
              </label>
              <select
                value={form.gender ?? ""}
                onChange={(e) => setForm({ ...form, gender: e.target.value || null })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
              >
                <option value="">Prefer not to say</option>
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Non-binary">Non-binary</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-navy-800 mb-1">Blood Group</label>
              <select
                value={form.blood_group ?? ""}
                onChange={(e) => setForm({ ...form, blood_group: e.target.value || null })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
              >
                {BLOOD_GROUPS.map((bg) => (
                  <option key={bg || "none"} value={bg}>
                    {bg || "Select blood group"}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-navy-800 mb-1">City</label>
              <input
                type="text"
                value={form.city ?? ""}
                onChange={(e) => setForm({ ...form, city: e.target.value || null })}
                placeholder="e.g. Bengaluru"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-navy-800 mb-1">State</label>
              <input
                type="text"
                value={form.state ?? ""}
                onChange={(e) => setForm({ ...form, state: e.target.value || null })}
                placeholder="e.g. Karnataka"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-navy-800 mb-1">
                Address (Optional)
              </label>
              <input
                type="text"
                value={form.address ?? ""}
                onChange={(e) => setForm({ ...form, address: e.target.value || null })}
                placeholder="Home street address"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
          </div>
        </div>

        {/* Medical Info */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
          <h2 className="text-lg font-bold text-navy-800">Medical Details</h2>
          <div>
            <label className="block text-sm font-semibold text-navy-800 mb-1">
              Medical Allergies
            </label>
            <textarea
              rows={2}
              value={form.allergies ?? ""}
              onChange={(e) => setForm({ ...form, allergies: e.target.value || null })}
              placeholder="e.g. Penicillin, Peanuts, Latex (or None known)"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-navy-800 mb-1">
              Existing Medical Conditions (Optional)
            </label>
            <textarea
              rows={2}
              value={form.medical_conditions ?? ""}
              onChange={(e) => setForm({ ...form, medical_conditions: e.target.value || null })}
              placeholder="e.g. Type 1 Diabetes, Asthma, Pacemaker"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-navy-800 mb-1">
              Important Medical Notes (Optional)
            </label>
            <textarea
              rows={3}
              value={form.medical_notes ?? ""}
              onChange={(e) => setForm({ ...form, medical_notes: e.target.value || null })}
              placeholder="e.g. Carries epinephrine auto-injector in backpack"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
        </div>

        {/* Consent Controls */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-safe-600" />
            <div>
              <h2 className="text-lg font-bold text-navy-800">QR Public Visibility Consent</h2>
              <p className="text-xs text-slate-500">
                Only checked fields are displayed when someone scans your QR code.
              </p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            {CONSENT_ITEMS.map((item) => {
              const checked = Boolean(form[item.key]);
              return (
                <label
                  key={item.key}
                  className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition ${
                    checked
                      ? "bg-safe-50/60 border-safe-200"
                      : "bg-slate-50 border-slate-200"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(e) => setForm({ ...form, [item.key]: e.target.checked })}
                    className="mt-1 h-4 w-4 accent-navy-800"
                  />
                  <div>
                    <p className="text-sm font-semibold text-navy-800">{item.label}</p>
                    <p className="text-xs text-slate-500">{item.hint}</p>
                  </div>
                </label>
              );
            })}
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-navy-800 hover:bg-navy-700 text-white font-semibold text-sm shadow-sm transition disabled:opacity-60"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {saving ? "Saving..." : "Save Profile & Consent Settings"}
        </button>
      </form>
    </div>
  );
}
