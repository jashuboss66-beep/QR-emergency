import React from "react";
import Link from "next/link";
import {
  ShieldAlert,
  QrCode,
  ScanLine,
  PhoneCall,
  HeartPulse,
  Lock,
  MapPin,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import HelplinesCard from "@/components/HelplinesCard";

export default function HomePage() {
  return (
    <div className="space-y-12 pb-12">
      {/* Hero */}
      <section className="bg-navy-800 text-white py-14 sm:py-20">
        <div className="max-w-6xl mx-auto px-4 grid md:grid-cols-2 gap-10 items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-navy-700 text-navy-100 text-xs font-semibold border border-navy-600">
              <ShieldAlert className="w-4 h-4 text-emergency-500" />
              Consent-First Emergency Personal ID
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold leading-tight">
              Instant Emergency Info When Every Second Counts
            </h1>
            <p className="text-navy-100 text-base sm:text-lg leading-relaxed">
              Generate a unique, revocable QR code linked only to a secure token. First
              responders scan it to see only your consent-approved blood group, allergies,
              emergency contacts, and nearby hospitals.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/scan"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-emergency-600 hover:bg-emergency-700 text-white font-bold shadow-lg transition"
              >
                <ScanLine className="w-5 h-5" />
                Scan Emergency QR
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white hover:bg-navy-50 text-navy-800 font-bold shadow transition"
              >
                Create Your Safety QR
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur border border-white/15 rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-white text-navy-800 flex items-center justify-center">
                <QrCode className="w-7 h-7" />
              </div>
              <div>
                <h2 className="font-bold text-lg">Zero Personal Data Inside QR</h2>
                <p className="text-xs text-navy-100">
                  Your QR stores only an unguessable URL token — never raw medical data.
                </p>
              </div>
            </div>
            <ul className="space-y-3 text-sm text-navy-50 pt-2">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-safe-400 shrink-0 mt-0.5" />
                <span>Granular consent controls for every personal and medical field</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-safe-400 shrink-0 mt-0.5" />
                <span>One-tap emergency contact calling &amp; verified Indian helplines (112, 108)</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-safe-400 shrink-0 mt-0.5" />
                <span>Instant QR deactivation &amp; regeneration if a card or sticker is lost</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-safe-400 shrink-0 mt-0.5" />
                <span>Live nearby hospitals &amp; police stations with GPS permission</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Feature Cards */}
      <section className="max-w-6xl mx-auto px-4">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              icon: HeartPulse,
              title: "Medical Readiness",
              desc: "Share critical blood group, allergies, and medical notes only with your explicit consent.",
            },
            {
              icon: PhoneCall,
              title: "Priority Contacts",
              desc: "Add family and doctor contacts with priority order and one-tap mobile dialing.",
            },
            {
              icon: Lock,
              title: "Revocable Tokens",
              desc: "Regenerate or deactivate your QR code anytime; old tokens stop working immediately.",
            },
            {
              icon: MapPin,
              title: "Nearby Assistance",
              desc: "Locate nearby hospitals and police stations with real map directions when permitted.",
            },
          ].map((card) => (
            <div
              key={card.title}
              className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-2.5"
            >
              <div className="w-10 h-10 rounded-xl bg-navy-50 text-navy-800 flex items-center justify-center">
                <card.icon className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-navy-800">{card.title}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{card.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Verified Helplines */}
      <section className="max-w-6xl mx-auto px-4">
        <HelplinesCard />
      </section>
    </div>
  );
}
