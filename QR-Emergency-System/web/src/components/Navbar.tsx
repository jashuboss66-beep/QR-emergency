"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ShieldAlert,
  QrCode,
  ScanLine,
  LayoutDashboard,
  UserCircle,
  PhoneCall,
  MapPin,
  ShieldCheck,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

export default function Navbar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    setOpen(false);
    router.push("/login");
  };

  const navLinkClass = (href: string) =>
    `flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition ${
      pathname === href
        ? "bg-navy-700 text-white"
        : "text-navy-100 hover:bg-navy-700/60 hover:text-white"
    }`;

  return (
    <header className="no-print sticky top-0 z-40 bg-navy-800 text-white shadow-md">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 font-bold text-lg tracking-tight">
          <div className="w-9 h-9 rounded-xl bg-emergency-600 flex items-center justify-center shadow">
            <ShieldAlert className="w-5 h-5 text-white" />
          </div>
          <span>QR Safety ID</span>
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden md:flex items-center gap-1">
          <Link href="/scan" className={navLinkClass("/scan")}>
            <ScanLine className="w-4 h-4" />
            Scan QR
          </Link>
          <Link href="/services" className={navLinkClass("/services")}>
            <MapPin className="w-4 h-4" />
            Nearby Help
          </Link>

          {user ? (
            <>
              <Link href="/dashboard" className={navLinkClass("/dashboard")}>
                <LayoutDashboard className="w-4 h-4" />
                Dashboard
              </Link>
              <Link href="/profile" className={navLinkClass("/profile")}>
                <UserCircle className="w-4 h-4" />
                Profile
              </Link>
              <Link href="/contacts" className={navLinkClass("/contacts")}>
                <PhoneCall className="w-4 h-4" />
                Contacts
              </Link>
              <Link href="/qr" className={navLinkClass("/qr")}>
                <QrCode className="w-4 h-4" />
                My QR
              </Link>
              {user.role === "admin" && (
                <Link href="/admin" className={navLinkClass("/admin")}>
                  <ShieldCheck className="w-4 h-4" />
                  Admin
                </Link>
              )}
              <button
                onClick={handleLogout}
                className="ml-2 flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium bg-navy-900 hover:bg-emergency-600 transition"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2 ml-2">
              <Link
                href="/login"
                className="px-3.5 py-2 rounded-lg text-sm font-medium text-white hover:bg-navy-700 transition"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="px-4 py-2 rounded-lg text-sm font-semibold bg-white text-navy-800 hover:bg-navy-50 transition"
              >
                Register
              </Link>
            </div>
          )}
        </nav>

        {/* Mobile menu toggle */}
        <button
          onClick={() => setOpen(!open)}
          className="md:hidden p-2 rounded-lg hover:bg-navy-700"
          aria-label="Toggle Menu"
        >
          {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {open && (
        <div className="md:hidden border-t border-navy-700 bg-navy-800 px-4 py-3 space-y-1">
          <Link href="/scan" onClick={() => setOpen(false)} className={navLinkClass("/scan")}>
            <ScanLine className="w-4 h-4" />
            Scan QR Code
          </Link>
          <Link href="/services" onClick={() => setOpen(false)} className={navLinkClass("/services")}>
            <MapPin className="w-4 h-4" />
            Nearby Hospitals &amp; Police
          </Link>
          {user ? (
            <>
              <Link href="/dashboard" onClick={() => setOpen(false)} className={navLinkClass("/dashboard")}>
                <LayoutDashboard className="w-4 h-4" />
                Dashboard
              </Link>
              <Link href="/profile" onClick={() => setOpen(false)} className={navLinkClass("/profile")}>
                <UserCircle className="w-4 h-4" />
                Personal Profile
              </Link>
              <Link href="/contacts" onClick={() => setOpen(false)} className={navLinkClass("/contacts")}>
                <PhoneCall className="w-4 h-4" />
                Emergency Contacts
              </Link>
              <Link href="/qr" onClick={() => setOpen(false)} className={navLinkClass("/qr")}>
                <QrCode className="w-4 h-4" />
                My QR Code
              </Link>
              {user.role === "admin" && (
                <Link href="/admin" onClick={() => setOpen(false)} className={navLinkClass("/admin")}>
                  <ShieldCheck className="w-4 h-4" />
                  Admin Dashboard
                </Link>
              )}
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium bg-emergency-600 text-white"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </>
          ) : (
            <div className="pt-2 flex gap-2">
              <Link
                href="/login"
                onClick={() => setOpen(false)}
                className="flex-1 text-center px-3 py-2 rounded-lg bg-navy-700 text-white text-sm font-medium"
              >
                Login
              </Link>
              <Link
                href="/register"
                onClick={() => setOpen(false)}
                className="flex-1 text-center px-3 py-2 rounded-lg bg-white text-navy-800 text-sm font-semibold"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
