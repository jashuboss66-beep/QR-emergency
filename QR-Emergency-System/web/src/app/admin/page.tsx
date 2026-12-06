"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  Users,
  QrCode,
  Activity,
  Ban,
  CheckCircle2,
  Loader2,
  FileText,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { api } from "@/services/api";
import type { AdminStats, AdminUserItem, AuditLogItem } from "@/types";

export default function AdminDashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [stats, setStats] = useState<AdminStats | null>(null);
  const [users, setUsers] = useState<AdminUserItem[]>([]);
  const [logs, setLogs] = useState<AuditLogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadAdminData = async () => {
    try {
      const [s, u, l] = await Promise.all([
        api.getAdminStats(),
        api.getAdminUsers(),
        api.getAuditLogs(25),
      ]);
      setStats(s);
      setUsers(u);
      setLogs(l);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load admin console.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login");
      return;
    }
    if (!authLoading && user && user.role !== "admin") {
      router.replace("/dashboard");
      return;
    }
    if (user && user.role === "admin") {
      loadAdminData();
    }
  }, [user, authLoading, router]);

  const handleToggleUser = async (userId: number) => {
    setError(null);
    setNotice(null);
    try {
      const res = await api.toggleAdminUser(userId);
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, is_active: res.is_active } : u))
      );
      setNotice(`User #${userId} status updated.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Action failed.");
    }
  };

  const handleDeactivateQR = async (userId: number) => {
    setError(null);
    setNotice(null);
    try {
      await api.deactivateUserQR(userId, "Deactivated by administrator review");
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, qr_status: "deactivated" } : u))
      );
      setNotice(`Active QR code for user #${userId} deactivated.`);
      const updatedStats = await api.getAdminStats();
      setStats(updatedStats);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to deactivate QR.");
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-navy-800" />
      </div>
    );
  }

  if (!user || user.role !== "admin") return null;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-navy-800 flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-safe-600" />
            Administrator Dashboard
          </h1>
          <p className="text-sm text-slate-600">
            Account governance, QR revocation, and system health. Private medical records are
            strictly hidden from admin views.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-safe-50 text-safe-700 border border-safe-100 text-xs font-bold">
          <Activity className="w-4 h-4" />
          System: {stats?.system_health ?? "healthy"}
        </span>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-emergency-50 border border-emergency-200 text-emergency-700 text-sm">
          {error}
        </div>
      )}
      {notice && (
        <div className="p-4 rounded-xl bg-safe-50 border border-safe-200 text-safe-700 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          {notice}
        </div>
      )}

      {/* Metrics */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Total Users", value: stats.total_users, icon: Users },
            { label: "Active Users", value: stats.active_users, icon: CheckCircle2 },
            { label: "Active QR Codes", value: stats.active_qr_codes, icon: QrCode },
            { label: "Total QR Scans", value: stats.total_qr_scans, icon: Activity },
          ].map((m) => (
            <div
              key={m.label}
              className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5"
            >
              <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
                <span>{m.label}</span>
                <m.icon className="w-4 h-4 text-navy-800" />
              </div>
              <p className="text-2xl font-extrabold text-navy-800 mt-2">{m.value}</p>
            </div>
          ))}
        </div>
      )}

      {/* User Management */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="font-bold text-navy-800">Registered Accounts</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Account</th>
                <th className="px-4 py-3">QR Status</th>
                <th className="px-4 py-3">Scans</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-semibold text-navy-800">{u.full_name}</td>
                  <td className="px-4 py-3 text-slate-600">{u.email}</td>
                  <td className="px-4 py-3">
                    <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-navy-50 text-navy-800">
                      {u.role}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                        u.is_active
                          ? "bg-safe-50 text-safe-700"
                          : "bg-emergency-50 text-emergency-700"
                      }`}
                    >
                      {u.is_active ? "Active" : "Suspended"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs font-medium">{u.qr_status}</td>
                  <td className="px-4 py-3">{u.qr_scan_count}</td>
                  <td className="px-4 py-3 flex flex-wrap gap-2">
                    {u.id !== user.id && (
                      <button
                        onClick={() => handleToggleUser(u.id)}
                        className="px-2.5 py-1 rounded-lg border border-slate-300 text-xs font-semibold text-navy-800 hover:bg-slate-100"
                      >
                        {u.is_active ? "Suspend" : "Activate"}
                      </button>
                    )}
                    {u.qr_status === "active" && (
                      <button
                        onClick={() => handleDeactivateQR(u.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emergency-50 text-emergency-700 text-xs font-semibold hover:bg-emergency-100"
                      >
                        <Ban className="w-3 h-3" />
                        Revoke QR
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Audit Logs */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center gap-2">
          <FileText className="w-4 h-4 text-navy-800" />
          <h2 className="font-bold text-navy-800">Recent Security &amp; Access Audit Logs</h2>
        </div>
        <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
          {logs.map((log) => (
            <div
              key={log.id}
              className="px-6 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs"
            >
              <div>
                <span className="font-bold text-navy-800">{log.action}</span>
                {log.details && <span className="text-slate-600 ml-2">&bull; {log.details}</span>}
              </div>
              <span className="text-slate-400">
                {new Date(log.created_at).toLocaleString()} {log.ip_address ? `(${log.ip_address})` : ""}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
