"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ScanLine, Search } from "lucide-react";
import { extractQrToken } from "@/utils/qrParser";

export default function EmergencyLookupPage() {
  const router = useRouter();
  const [input, setInput] = useState("");
  const [err, setErr] = useState<string | null>(null);

  const handleOpen = (e: React.FormEvent) => {
    e.preventDefault();
    const token = extractQrToken(input);
    if (!token) {
      setErr("Enter a valid QR token or URL.");
      return;
    }
    router.push(`/emergency/${encodeURIComponent(token)}`);
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-12">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5 text-center">
        <h1 className="text-2xl font-bold text-navy-800">Emergency Profile Lookup</h1>
        <p className="text-sm text-slate-600">
          Scan a QR code with your camera or enter the secure emergency token below.
        </p>

        <Link
          href="/scan"
          className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-emergency-600 hover:bg-emergency-700 text-white font-semibold text-sm"
        >
          <ScanLine className="w-4 h-4" />
          Open Camera QR Scanner
        </Link>

        <form onSubmit={handleOpen} className="space-y-2 pt-2 border-t border-slate-100">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Enter QR token..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
          />
          {err && <p className="text-xs text-emergency-600">{err}</p>}
          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-navy-800 hover:bg-navy-700 text-white font-semibold text-sm"
          >
            <Search className="w-4 h-4" />
            View Emergency Profile
          </button>
        </form>
      </div>
    </div>
  );
}
