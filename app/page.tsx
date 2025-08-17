"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function LoginPage() {
  const r = useRouter();
  const [email, setEmail] = useState("admin@britrack.local");
  const [password, setPassword] = useState("admin123");
  const [err, setErr] = useState("");

  async function login(e: React.FormEvent) {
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
    <div className="flex items-center justify-center min-h-screen bg-white">
      <div className="w-full max-w-md bg-white border border-gray-200 p-8 rounded-2xl shadow-xl">
        {/* Logo */}
        <div className="flex justify-center mb-6">
          <div className="w-16 h-16 flex items-center justify-center rounded-full bg-[#00529C] text-white font-bold text-xl shadow-md">
            B
          </div>
        </div>

        {/* Title */}
        <h1 className="text-3xl font-extrabold text-center text-gray-800">
          Welcome Back
        </h1>
        <p className="text-center text-gray-500 mt-2">
          Login to your Britrack account
        </p>

        {/* Form */}
        <form onSubmit={login} className="mt-8 space-y-5">
          <div>
            <input
              className="w-full border px-4 py-3 rounded-lg bg-gray-50 text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#00529C]"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <input
              className="w-full border px-4 py-3 rounded-lg bg-gray-50 text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#00529C]"
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          {err && <p className="text-red-500 text-sm">{err}</p>}
          <button
            type="submit"
            className="w-full px-4 py-3 rounded-lg bg-[#00529C] text-white font-semibold hover:bg-[#004480] hover:shadow-md transition-all duration-300"
          >
            Sign In
          </button>
        </form>

        {/* Footer */}
        <p className="text-xs text-gray-400 mt-6 text-center">
          Seed: admin@britrack.local / admin123
        </p>
      </div>
    </div>
  );
}
