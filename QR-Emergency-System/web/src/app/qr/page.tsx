"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  QrCode,
  Download,
  Printer,
  RefreshCw,
  Ban,
  ShieldCheck,
  ShieldAlert,
  Loader2,
  ExternalLink,
} from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";
import { API_BASE_URL, api, getStoredToken } from "@/services/api";
import type { QRCodeData } from "@/types";

export default function MyQRPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [qr, setQr] = useState<QRCodeData | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login");
      return;
    }
    if (!user) return;
    api
      .getMyQR()
      .then(setQr)
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load QR code."))
      .finally(() => setLoading(false));
  }, [user, authLoading, router]);

  const handleRegenerate = async () => {
    setError(null);
    setMessage(null);
    setBusy(true);
    try {
      const next = await api.regenerateQR();
      setQr(next);
      setMessage(
        "New QR code generated. Any previously printed or saved QR codes have been revoked and will no longer work."
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to regenerate QR code.");
    } finally {
      setBusy(false);
    }
  };

  const handleDeactivate = async () => {
    setError(null);
    setMessage(null);
    setBusy(true);
    try {
      const updated = await api.deactivateQR();
      setQr(updated);
      setMessage("QR code deactivated. Scanning it will now show a deactivated error.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to deactivate QR code.");
    } finally {
      setBusy(false);
    }
  };

  const handleDownload = async () => {
    const token = getStoredToken();
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/qr/download`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Unable to download QR code.");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "emergency-safety-qr.png";
      link.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Download failed.");
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-navy-800" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
      <div className="no-print">
        <h1 className="text-2xl font-bold text-navy-800">My Emergency QR Code</h1>
        <p className="text-sm text-slate-600">
          Your QR code contains only a secure random URL token — never raw personal or medical
          details.
        </p>
      </div>

      {error && (
        <div className="no-print p-4 rounded-xl bg-emergency-50 border border-emergency-200 text-emergency-700 text-sm">
          {error}
        </div>
      )}
      {message && (
        <div className="no-print p-4 rounded-xl bg-safe-50 border border-safe-200 text-safe-700 text-sm">
          {message}
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 flex flex-col items-center text-center space-y-5">
        <div className="no-print w-full flex items-center justify-between">
          <span className="inline-flex items-center gap-2 font-bold text-navy-800">
            <QrCode className="w-5 h-5" />
            QR Identifier Status
          </span>
          {qr?.status === "active" ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-safe-50 text-safe-700 border border-safe-100">
              <ShieldCheck className="w-4 h-4" />
              Active
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emergency-50 text-emergency-700 border border-emergency-100">
              <ShieldAlert className="w-4 h-4" />
              {qr?.status ?? "Inactive"}
            </span>
          )}
        </div>

        {qr?.status === "active" && qr.image_base64 ? (
          <div className="p-6 rounded-2xl border-2 border-navy-800 bg-white shadow-sm">
            <img src={qr.image_base64} alt="Emergency QR Code" className="w-60 h-60 mx-auto" />
            <p className="mt-3 text-base font-bold text-navy-800">{user?.full_name}</p>
            <p className="text-xs text-slate-600">EMERGENCY PERSONAL SAFETY ID</p>
            <p className="text-[11px] text-slate-400 mt-1">
              Scan with phone camera for blood group, allergies &amp; contacts
            </p>
          </div>
        ) : (
          <div className="w-full p-8 rounded-2xl bg-slate-50 border border-dashed border-slate-300 text-slate-600 text-sm">
            This QR code is currently <strong>{qr?.status}</strong>. Click &ldquo;Regenerate New
            QR&rdquo; below to create a fresh active QR code.
          </div>
        )}

        <div className="no-print w-full bg-slate-50 rounded-xl border border-slate-200 p-3.5 text-left text-xs space-y-1">
          <p className="text-slate-500 font-semibold">Encoded Emergency URL</p>
          <p className="font-mono text-navy-800 break-all">{qr?.qr_url}</p>
          <p className="text-slate-500 pt-1">
            Total scans: <strong>{qr?.scan_count ?? 0}</strong>
          </p>
        </div>

        <div className="no-print w-full grid sm:grid-cols-2 gap-3">
          <button
            onClick={handleDownload}
            disabled={qr?.status !== "active" || busy}
            className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-navy-800 hover:bg-navy-700 text-white text-sm font-semibold disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            Download PNG
          </button>

          <button
            onClick={() => window.print()}
            disabled={qr?.status !== "active" || busy}
            className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-slate-300 hover:bg-slate-50 text-navy-800 text-sm font-semibold disabled:opacity-50"
          >
            <Printer className="w-4 h-4" />
            Print QR Card
          </button>

          <button
            onClick={handleRegenerate}
            disabled={busy}
            className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-safe-600 hover:bg-safe-700 text-white text-sm font-semibold disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${busy ? "animate-spin" : ""}`} />
            Regenerate New QR
          </button>

          <button
            onClick={handleDeactivate}
            disabled={qr?.status !== "active" || busy}
            className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-emergency-600 hover:bg-emergency-700 text-white text-sm font-semibold disabled:opacity-50"
          >
            <Ban className="w-4 h-4" />
            Deactivate QR
          </button>
        </div>

        {qr?.status === "active" && (
          <Link
            href={`/emergency/${qr.token}`}
            className="no-print inline-flex items-center gap-1.5 text-sm font-semibold text-navy-700 hover:underline"
          >
            Open Emergency Profile Preview <ExternalLink className="w-4 h-4" />
          </Link>
        )}
      </div>
    </div>
  );
}
