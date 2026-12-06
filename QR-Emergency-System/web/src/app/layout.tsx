import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/hooks/useAuth";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "QR Emergency System | Personal Safety & Medical ID",
  description:
    "Consent-based QR emergency personal information, contacts, and nearby hospital/police assistance.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
        <AuthProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <footer className="no-print border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
            <div className="max-w-6xl mx-auto px-4">
              QR Emergency Personal Information &amp; Safety System • Consent-First Emergency Access
            </div>
          </footer>
        </AuthProvider>
      </body>
    </html>
  );
}
