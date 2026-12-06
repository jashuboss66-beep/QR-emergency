"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { PhoneCall, Plus, Trash2, Edit2, Save, X, Loader2 } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { api } from "@/services/api";
import type { EmergencyContact } from "@/types";

export default function ContactsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [newForm, setNewForm] = useState({
    name: "",
    relationship_type: "",
    mobile_number: "",
    priority: 1,
  });
  const [saving, setSaving] = useState(false);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState({
    name: "",
    relationship_type: "",
    mobile_number: "",
    priority: 1,
  });

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login");
      return;
    }
    if (!user) return;
    api
      .getContacts()
      .then(setContacts)
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load contacts."))
      .finally(() => setLoading(false));
  }, [user, authLoading, router]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const created = await api.createContact(newForm);
      setContacts((prev) =>
        [...prev, created].sort((a, b) => a.priority - b.priority || a.id - b.id)
      );
      setNewForm({ name: "", relationship_type: "", mobile_number: "", priority: 1 });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not add contact.");
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (c: EmergencyContact) => {
    setEditingId(c.id);
    setEditForm({
      name: c.name,
      relationship_type: c.relationship_type,
      mobile_number: c.mobile_number,
      priority: c.priority,
    });
  };

  const handleUpdate = async (id: number) => {
    setError(null);
    try {
      const updated = await api.updateContact(id, editForm);
      setContacts((prev) =>
        prev
          .map((item) => (item.id === id ? updated : item))
          .sort((a, b) => a.priority - b.priority || a.id - b.id)
      );
      setEditingId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update contact.");
    }
  };

  const handleDelete = async (id: number) => {
    setError(null);
    try {
      await api.deleteContact(id);
      setContacts((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete contact.");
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
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-800">Emergency Contacts</h1>
        <p className="text-sm text-slate-600">
          Add trusted people responders should contact first, ordered by priority (1 = highest).
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-emergency-50 border border-emergency-200 text-emergency-700 text-sm">
          {error}
        </div>
      )}

      {/* Add Contact Form */}
      <form
        onSubmit={handleAdd}
        className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4"
      >
        <h2 className="text-lg font-bold text-navy-800">Add Emergency Contact</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <input
            type="text"
            required
            placeholder="Contact Name"
            value={newForm.name}
            onChange={(e) => setNewForm({ ...newForm, name: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
          />
          <input
            type="text"
            required
            placeholder="Relationship (e.g. Mother)"
            value={newForm.relationship_type}
            onChange={(e) => setNewForm({ ...newForm, relationship_type: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
          />
          <input
            type="tel"
            required
            placeholder="+919876543210"
            value={newForm.mobile_number}
            onChange={(e) => setNewForm({ ...newForm, mobile_number: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
          />
          <select
            value={newForm.priority}
            onChange={(e) => setNewForm({ ...newForm, priority: Number(e.target.value) })}
            className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
          >
            {[1, 2, 3, 4, 5].map((p) => (
              <option key={p} value={p}>
                Priority {p}
              </option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-navy-800 hover:bg-navy-700 text-white text-sm font-semibold disabled:opacity-60"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
          Add Contact
        </button>
      </form>

      {/* Contact List */}
      <div className="space-y-3">
        {contacts.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
            No emergency contacts added yet.
          </div>
        ) : (
          contacts.map((c) => (
            <div
              key={c.id}
              className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5"
            >
              {editingId === c.id ? (
                <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3 items-center">
                  <input
                    type="text"
                    value={editForm.name}
                    onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                    className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                  <input
                    type="text"
                    value={editForm.relationship_type}
                    onChange={(e) =>
                      setEditForm({ ...editForm, relationship_type: e.target.value })
                    }
                    className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                  <input
                    type="tel"
                    value={editForm.mobile_number}
                    onChange={(e) => setEditForm({ ...editForm, mobile_number: e.target.value })}
                    className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                  <select
                    value={editForm.priority}
                    onChange={(e) => setEditForm({ ...editForm, priority: Number(e.target.value) })}
                    className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                  >
                    {[1, 2, 3, 4, 5].map((p) => (
                      <option key={p} value={p}>
                        Priority {p}
                      </option>
                    ))}
                  </select>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleUpdate(c.id)}
                      className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg bg-safe-600 text-white text-xs font-semibold"
                    >
                      <Save className="w-3.5 h-3.5" /> Save
                    </button>
                    <button
                      onClick={() => setEditingId(null)}
                      className="inline-flex items-center justify-center p-2 rounded-lg border border-slate-300 text-slate-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-navy-50 text-navy-800">
                        Priority #{c.priority}
                      </span>
                      <h3 className="font-bold text-navy-800">{c.name}</h3>
                    </div>
                    <p className="text-sm text-slate-600 mt-1">
                      {c.relationship_type} &bull; {c.mobile_number}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <a
                      href={`tel:${c.mobile_number}`}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-safe-600 hover:bg-safe-700 text-white text-xs font-semibold"
                    >
                      <PhoneCall className="w-3.5 h-3.5" />
                      Call
                    </a>
                    <button
                      onClick={() => startEdit(c)}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-300 hover:bg-slate-50 text-navy-800 text-xs font-semibold"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(c.id)}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-emergency-50 hover:bg-emergency-100 text-emergency-700 text-xs font-semibold"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
