"use client";

import React, { useState } from "react";
import {
  Hospital,
  Shield,
  MapPin,
  Navigation,
  PhoneCall,
  AlertTriangle,
  Loader2,
  ExternalLink,
} from "lucide-react";
import { api } from "@/services/api";
import type { NearbyServicesResponse } from "@/types";

export default function NearbyServicesSection({
  initialType,
}: {
  initialType?: "hospital" | "police";
}) {
  const [loadingType, setLoadingType] = useState<"hospital" | "police" | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [results, setResults] = useState<NearbyServicesResponse | null>(null);
  const [coords, setCoords] = useState<{ lat: number; lon: number } | null>(null);

  const searchNearby = (serviceType: "hospital" | "police") => {
    setLocationError(null);
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setLocationError("Geolocation is not supported by this browser.");
      return;
    }

    setLoadingType(serviceType);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lon = position.coords.longitude;
        setCoords({ lat, lon });
        try {
          const data =
            serviceType === "hospital"
              ? await api.getNearbyHospitals(lat, lon)
              : await api.getNearbyPolice(lat, lon);
          setResults(data);
        } catch (err) {
          setLocationError(
            err instanceof Error ? err.message : "Failed to fetch nearby emergency services."
          );
        } finally {
          setLoadingType(null);
        }
      },
      (geoErr) => {
        setLoadingType(null);
        if (geoErr.code === geoErr.PERMISSION_DENIED) {
          setLocationError(
            "Location permission was denied. Please enable location access in your browser settings to find nearby hospitals and police stations. Your location is never stored."
          );
        } else if (geoErr.code === geoErr.TIMEOUT) {
          setLocationError("Location request timed out. Please try again outdoors or check GPS.");
        } else {
          setLocationError("Unable to determine your current location.");
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 }
    );
  };

  return (
    <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
        <div>
          <h2 className="text-lg font-bold text-navy-800 flex items-center gap-2">
            <MapPin className="w-5 h-5 text-emergency-600" />
            Nearby Emergency Services
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Uses your device GPS only when requested. Location is never stored on our servers.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => searchNearby("hospital")}
            disabled={loadingType !== null}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm transition ${
              initialType === "hospital" || results?.service_type === "hospital"
                ? "bg-emergency-600 text-white hover:bg-emergency-700"
                : "bg-navy-800 text-white hover:bg-navy-700"
            } disabled:opacity-60`}
          >
            {loadingType === "hospital" ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Hospital className="w-4 h-4" />
            )}
            Find Nearby Hospital
          </button>

          <button
            type="button"
            onClick={() => searchNearby("police")}
            disabled={loadingType !== null}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm bg-navy-800 hover:bg-navy-700 text-white transition disabled:opacity-60"
          >
            {loadingType === "police" ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Shield className="w-4 h-4" />
            )}
            Find Nearby Police Station
          </button>
        </div>
      </div>

      {locationError && (
        <div className="p-4 rounded-xl bg-emergency-50 border border-emergency-200 text-emergency-700 text-sm flex items-start gap-2.5 mb-4">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Location Access Needed</p>
            <p className="text-xs mt-1">{locationError}</p>
          </div>
        </div>
      )}

      {results && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 bg-slate-50 px-3.5 py-2 rounded-xl border border-slate-200">
            <span>
              Showing verified{" "}
              <strong className="text-navy-800">
                {results.service_type === "hospital" ? "Hospitals" : "Police Stations"}
              </strong>{" "}
              ({results.count} found via {results.provider})
              {coords ? ` near ${coords.lat.toFixed(4)}, ${coords.lon.toFixed(4)}` : ""}
            </span>
            <a
              href={results.fallback_maps_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-navy-700 font-semibold hover:underline"
            >
              Open in Maps <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          {results.notice && (
            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-sm">
              {results.notice}
            </div>
          )}

          <div className="grid md:grid-cols-2 gap-3">
            {results.services.map((svc, idx) => (
              <div
                key={`${svc.name}-${idx}`}
                className="p-4 rounded-xl border border-slate-200 bg-white hover:border-navy-600 transition flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-bold text-navy-800 text-sm">{svc.name}</h3>
                    <span className="shrink-0 text-xs font-semibold px-2 py-0.5 rounded-full bg-navy-50 text-navy-700">
                      {svc.distance_km} km
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1">{svc.address}</p>
                  {svc.phone && svc.phone_verified ? (
                    <p className="text-xs text-safe-700 font-medium mt-1.5">
                      Verified phone: {svc.phone}
                    </p>
                  ) : (
                    <p className="text-xs text-slate-400 mt-1.5">
                      Phone not verified in map directory
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <a
                    href={svc.directions_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-navy-800 hover:bg-navy-700 text-white text-xs font-semibold transition"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    Directions
                  </a>
                  {svc.phone && svc.phone_verified && (
                    <a
                      href={`tel:${svc.phone}`}
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-safe-600 hover:bg-safe-700 text-white text-xs font-semibold transition"
                    >
                      <PhoneCall className="w-3.5 h-3.5" />
                      Call
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
