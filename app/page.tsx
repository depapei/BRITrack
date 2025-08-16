"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function Home() {
  const r = useRouter();
  const [email, setEmail] = useState("admin@britrack.local");
  const [password, setPassword] = useState("admin123");
  const [err, setErr] = useState("");

  async function login(e: any) {
    e.preventDefault();
    setErr("");
    const res = await fetch("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    if (res.ok) r.push("/dashboard");
    else setErr((await res.json()).error || "Login gagal");
  }

  return (
    <div className="max-w-md mx-auto mt-24 bg-white p-6 rounded shadow">
      <h1 className="text-xl font-bold">Login Britrack</h1>
      <form onSubmit={login} className="mt-4 space-y-3">
        <input
          className="w-full border p-2 rounded"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          className="w-full border p-2 rounded"
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {err && <p className="text-red-600 text-sm">{err}</p>}
        <button className="px-4 py-2 bg-blue-600 text-white rounded">
          Masuk
        </button>
      </form>
      <p className="text-xs text-gray-500 mt-2">
        Seed: admin@britrack.local / admin123
      </p>
    </div>
  );
}
