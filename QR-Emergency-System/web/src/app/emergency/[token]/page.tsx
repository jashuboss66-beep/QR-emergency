"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  PhoneCall,
  AlertTriangle,
  HeartPulse,
  Droplet,
  UserCircle,
  MapPin,
  ShieldAlert,
  Loader2,
  ScanLine,
} from "lucide-react";
import { API_BASE_URL, ApiError, api } from "@/services/api";
import type { PublicEmergencyProfile } from "@/types";
import NearbyServicesSection from "@/components/NearbyServicesSection";
import HelplinesCard from "@/components/HelplinesCard";

export default function EmergencyProfilePage() {
  const params = useParams<{ token: string }>();
  const token = params?.token ?? "";

  const [profile, setProfile] = useState<PublicEmergencyProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<{ message: string; status: number } | null>(null);

  useEffect(() => {
    if (!token) return;
    setLoading(true);
    api
      .getEmergencyProfile(token)
      .then((data) => {
        setProfile(data);
        setError(null);
      })
      .catch((err) => {
        if (err instanceof ApiError) {
          setError({ message: err.message, status: err.status });
        } else {
          setError({ message: "Unable to load emergency profile.", status: 500 });
        }
      })
      .finally(() => setLoading(false));
  }, [token]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-9 h-9 animate-spin text-emergency-600" />
        <p className="text-sm font-medium text-slate-600">Loading verified emergency ID...</p>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="max-w-xl mx-auto px-4 py-12 space-y-6">
        <div className="bg-white rounded-2xl border-2 border-emergency-200 shadow-sm p-6 sm:p-8 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-emergency-50 text-emergency-600 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <h1 className="text-xl font-bold text-navy-800">
            {error?.status === 410
              ? "QR Code Inactive or Expired"
              : error?.status === 404
              ? "Invalid Emergency QR Code"
              : "Emergency Profile Unavailable"}
          </h1>
          <p className="text-sm text-slate-600">
            {error?.message || "This QR identifier could not be verified."}
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              href="/scan"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-navy-800 text-white text-sm font-semibold"
            >
              <ScanLine className="w-4 h-4" />
              Scan Another QR
            </Link>
            <a
              href="tel:112"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emergency-600 text-white text-sm font-bold"
            >
              <PhoneCall className="w-4 h-4" />
              Call 112 Emergency
            </a>
          </div>
        </div>

        <HelplinesCard />
      </div>
    );
  }

  const primaryContact = profile.emergency_contacts[0];

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-5">
      {/* Urgent Emergency Banner */}
      <div className="rounded-2xl bg-emergency-600 text-white p-4 sm:p-5 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <ShieldAlert className="w-7 h-7 shrink-0" />
          <div>
            <p className="text-xs uppercase tracking-wider font-bold text-emergency-100">
              Consent-Approved Emergency Medical ID
            </p>
            <p className="text-sm font-medium">
              Displayed for emergency assistance only. Tap a contact or 112 below to call.
            </p>
          </div>
        </div>
        <a
          href="tel:112"
          className="shrink-0 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white text-emergency-700 font-extrabold text-sm shadow"
        >
          <PhoneCall className="w-4 h-4" />
          Emergency Helpline 112
        </a>
      </div>

      {/* Person Identity & Critical Badges */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
          {profile.profile_photo_url ? (
            <img
              src={`${API_BASE_URL}${profile.profile_photo_url}`}
              alt={profile.full_name}
              className="w-24 h-24 rounded-2xl object-cover border-2 border-navy-800 shrink-0"
            />
          ) : (
            <div className="w-24 h-24 rounded-2xl bg-navy-50 text-navy-800 flex items-center justify-center shrink-0">
              <UserCircle className="w-14 h-14" />
            </div>
          )}

          <div className="flex-1 text-center sm:text-left space-y-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-800">
              {profile.full_name}
            </h1>

            <div className="flex flex-wrap justify-center sm:justify-start gap-2">
              {profile.blood_group && (
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emergency-600 text-white font-extrabold text-sm shadow-sm">
                  <Droplet className="w-4 h-4" />
                  Blood Group: {profile.blood_group}
                </span>
              )}
              {profile.age !== null && (
                <span className="inline-flex items-center px-3 py-1.5 rounded-xl bg-navy-50 text-navy-800 font-semibold text-sm">
                  Age: {profile.age} yrs
                </span>
              )}
              {profile.gender && (
                <span className="inline-flex items-center px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 font-semibold text-sm">
                  {profile.gender}
                </span>
              )}
            </div>

            {(profile.city || profile.state || profile.address) && (
              <p className="text-sm text-slate-600 flex items-center justify-center sm:justify-start gap-1.5 pt-1">
                <MapPin className="w-4 h-4 text-navy-700 shrink-0" />
                <span>
                  {[profile.address, profile.city, profile.state].filter(Boolean).join(", ")}
                </span>
              </p>
            )}

            {profile.mobile_number && (
              <div className="pt-1">
                <a
                  href={`tel:${profile.mobile_number}`}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-800 hover:underline"
                >
                  <PhoneCall className="w-4 h-4 text-safe-600" />
                  Personal Mobile: {profile.mobile_number}
                </a>
              </div>
            )}
          </div>

          {primaryContact && (
            <a
              href={`tel:${primaryContact.mobile_number}`}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-safe-600 hover:bg-safe-700 text-white font-bold text-sm shadow transition"
            >
              <PhoneCall className="w-4 h-4" />
              Call Emergency Contact
            </a>
          )}
        </div>
      </section>

      {/* Critical Medical Information */}
      <section className="grid md:grid-cols-2 gap-4">
        <div className="bg-emergency-50 rounded-2xl border border-emergency-200 p-5 space-y-2">
          <div className="flex items-center gap-2 text-emergency-700 font-bold">
            <AlertTriangle className="w-5 h-5" />
            <h2>Medical Allergies</h2>
          </div>
          <p className="text-sm text-slate-800 font-medium">
            {profile.allergies || "No allergies shared or recorded"}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-2">
          <div className="flex items-center gap-2 text-navy-800 font-bold">
            <HeartPulse className="w-5 h-5 text-emergency-600" />
            <h2>Medical Conditions &amp; Notes</h2>
          </div>
          <p className="text-sm text-slate-700">
            <strong>Conditions:</strong>{" "}
            {profile.medical_conditions || "None shared or recorded"}
          </p>
          {profile.medical_notes && (
            <p className="text-sm text-slate-700">
              <strong>Notes:</strong> {profile.medical_notes}
            </p>
          )}
        </div>
      </section>

      {/* Emergency Contacts */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-3">
        <h2 className="text-lg font-bold text-navy-800 flex items-center gap-2">
          <PhoneCall className="w-5 h-5 text-safe-600" />
          Emergency Contacts
        </h2>
        {profile.emergency_contacts.length === 0 ? (
          <p className="text-sm text-slate-500">
            No emergency contacts shared for this profile.
          </p>
        ) : (
          <div className="grid sm:grid-cols-2 gap-3">
            {profile.emergency_contacts.map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between gap-3 p-4 rounded-xl border border-slate-200 bg-slate-50"
              >
                <div>
                  <p className="font-bold text-navy-800 text-sm">
                    #{c.priority} {c.name}
                  </p>
                  <p className="text-xs text-slate-600">
                    {c.relationship_type} &bull; {c.mobile_number}
                  </p>
                </div>
                <a
                  href={`tel:${c.mobile_number}`}
                  className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-safe-600 hover:bg-safe-700 text-white font-bold text-xs shadow-sm"
                >
                  <PhoneCall className="w-4 h-4" />
                  Call
                </a>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Nearby Hospitals & Police Stations */}
      <NearbyServicesSection />

      {/* Verified Helplines */}
      <HelplinesCard helplines={profile.helplines} />
    </div>
  );
}
