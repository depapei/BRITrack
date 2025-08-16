"use client";
import { useRouter } from "next/navigation";

export default function Navbar() {
  const r = useRouter();
  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    r.push("/");
  }
  return (
    <header className="bg-white border-b">
      <div className="max-w-6xl mx-auto px-6 py-3 flex items-center gap-4">
        <span className="font-bold">Britrack</span>
        <nav className="flex gap-4 text-sm">
          <a href="/">Home</a>
          <a href="/dashboard">Dashboard</a>
          <a href="/gantt">Gantt</a>
        </nav>
        <button onClick={logout} className="ml-auto text-sm text-blue-600">
          Logout
        </button>
      </div>
    </header>
  );
}
