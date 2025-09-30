"use client";

import React, { useEffect, useState } from "react";
import { toast } from "react-hot-toast";

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
}

export default function ProjectForm({ onCreated }: { onCreated?: () => void }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [users, setUsers] = useState<User[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const [usersRes, meRes] = await Promise.all([
          fetch("/api/users").then((r) => r.json()),
          fetch("/api/users/me").then((r) => r.json()),
        ]);

        if (!mounted) return;
        if (Array.isArray(usersRes)) setUsers(usersRes);
        if (meRes && meRes.id) setCurrentUser(meRes);
      } catch (err) {
        console.error("Error fetching users/me:", err);
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  const toggleSelect = (id: number) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const filtered = users.filter((u) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (u.name || "").toLowerCase().includes(q) || (u.email || "").toLowerCase().includes(q);
  });

  async function handleSubmit(e: React.FormEvent) {
  e.preventDefault();
  setError(null);

  // ✅ Validasi dengan toast
  if (!name.trim()) {
    toast.error("Nama proyek wajib diisi");
    return;
  }

  if (!startDate) {
    toast.error("Tanggal mulai wajib diisi");
    return;
  }

  if (!endDate) {
    toast.error("Tanggal selesai wajib diisi");
    return;
  }

  if (new Date(startDate) > new Date(endDate)) {
    toast.error("Tanggal mulai tidak boleh setelah tanggal selesai");
    return;
  }

  if (selectedIds.length < 2) {
    toast.error("Minimal 2 PIC harus dipilih");
    return;
  }

  setLoading(true);
  try {
    const payload: any = {
      name: name.trim(),
      description: description.trim() || null,
      startDate,
      endDate,
      ownerId: currentUser ? Number(currentUser.id) : undefined,
      member_ids: selectedIds.map((i) => Number(i)),
    };

    const res = await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Gagal membuat project");

    // ✅ Reset form
    setName("");
    setDescription("");
    setStartDate("");
    setEndDate("");
    setSelectedIds([]);
    setQuery("");

    toast.success("Proyek berhasil dibuat!");
    onCreated?.();
  } catch (err: any) {
    console.error(err);
    toast.error(err.message || "Gagal membuat project");
  } finally {
    setLoading(false);
  }
}

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <div className="text-sm text-red-600">{error}</div>}

      <div>
        <label className="block text-sm font-medium text-gray-700">Nama Proyek</label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="mt-1 block w-full rounded-lg border px-3 py-2"
          placeholder="Contoh: Integrasi Payment Gateway"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">Deskripsi (opsional)</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          className="mt-1 block w-full rounded-lg border px-3 py-2"
          placeholder="Deskripsi singkat proyek"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Tanggal Mulai</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="mt-1 block w-full rounded-lg border px-3 py-2"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Tanggal Selesai</label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="mt-1 block w-full rounded-lg border px-3 py-2"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Assign Members</label>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari nama atau email..."
          className="mb-2 block w-full rounded-lg border px-3 py-2 text-sm"
        />

        <div className="max-h-56 overflow-auto rounded-lg border bg-white p-2">
          {filtered.length === 0 ? (
            <p className="text-sm text-gray-500">Tidak ada user</p>
          ) : (
            <ul className="space-y-2">
              {filtered.map((u) => (
                <li key={u.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-gray-200 flex items-center justify-center font-semibold text-sm text-gray-700">
                      {u.name
                        .split(" ")
                        .map((p) => p[0])
                        .slice(0, 2)
                        .join("")
                        .toUpperCase()}
                    </div>
                    <div>
                      <div className="font-medium text-sm">{u.name}</div>
                      <div className="text-xs text-gray-500">{u.email}</div>
                    </div>
                  </div>

                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(u.id)}
                      onChange={() => toggleSelect(u.id)}
                      className="w-4 h-4"
                    />
                  </label>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={() => {
            setName("");
            setDescription("");
            setStartDate("");
            setEndDate("");
            setSelectedIds([]);
            setQuery("");
            setError(null);
          }}
          className="px-4 py-2 border rounded-lg"
        >
          Reset
        </button>

        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg disabled:opacity-60"
        >
          {loading ? "Menyimpan..." : "Buat Proyek"}
        </button>
      </div>
    </form>
  );
}
