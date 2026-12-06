import React from "react";
import NearbyServicesSection from "@/components/NearbyServicesSection";
import HelplinesCard from "@/components/HelplinesCard";

export default function ServicesPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-800">
          Nearby Emergency Services &amp; Helplines
        </h1>
        <p className="text-sm text-slate-600">
          Find verified nearby hospitals and police stations using your browser location, or call
          verified national emergency helplines.
        </p>
      </div>

      <NearbyServicesSection />
      <HelplinesCard />
    </div>
  );
}
