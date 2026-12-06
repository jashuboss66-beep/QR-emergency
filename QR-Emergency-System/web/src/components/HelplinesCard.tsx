"use client";

import React from "react";
import { PhoneCall, ShieldCheck } from "lucide-react";
import type { HelplineItem } from "@/types";

const DEFAULT_HELPLINES: HelplineItem[] = [
  {
    name: "National Emergency Response (ERSS)",
    number: "112",
    category: "All Emergencies",
    description: "Unified pan-India emergency number for police, fire, and ambulance assistance.",
    verified: true,
  },
  {
    name: "Ambulance Emergency Service",
    number: "108",
    category: "Ambulance",
    description: "Emergency medical ambulance service (verify local state availability).",
    verified: true,
  },
  {
    name: "Police Emergency",
    number: "100",
    category: "Police",
    description: "Direct police control room helpline in India.",
    verified: true,
  },
  {
    name: "Fire & Rescue Services",
    number: "101",
    category: "Fire",
    description: "Emergency fire brigade and rescue helpline.",
    verified: true,
  },
];

export default function HelplinesCard({ helplines }: { helplines?: HelplineItem[] }) {
  const list = helplines && helplines.length > 0 ? helplines : DEFAULT_HELPLINES;

  return (
    <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-emergency-50 text-emergency-600 flex items-center justify-center">
            <PhoneCall className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-navy-800">Emergency Helplines (India)</h2>
            <p className="text-xs text-slate-500">
              Verified official emergency numbers — tap to dial immediately
            </p>
          </div>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-3">
        {list.map((item) => (
          <div
            key={`${item.number}-${item.name}`}
            className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-slate-200 bg-slate-50"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-semibold text-sm text-navy-800 truncate">{item.name}</span>
                {item.verified && (
                  <ShieldCheck className="w-4 h-4 text-safe-600 shrink-0" aria-label="Verified" />
                )}
              </div>
              <p className="text-xs text-slate-600 mt-0.5">{item.description}</p>
            </div>
            <a
              href={`tel:${item.number}`}
              className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emergency-600 hover:bg-emergency-700 text-white font-bold text-sm shadow-sm transition"
            >
              <PhoneCall className="w-4 h-4" />
              {item.number}
            </a>
          </div>
        ))}
      </div>
    </section>
  );
}
