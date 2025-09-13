"use client";

import {
  Home,
  Calendar,
  ClipboardList,
  PieChart,
  PlusSquare,
  Settings,
  LogOut,
  Menu,
} from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { useRouter, usePathname } from "next/navigation";
import { useState } from "react";

const menuItems = [
  { name: "Dashboard", icon: Home, href: "/dashboard" },
  { name: "Calendar", icon: Calendar, href: "/calendar" },
  { name: "Project Overview", icon: ClipboardList, href: "/projectoverview" },
  { name: "Report", icon: PieChart, href: "/report" },
  { name: "New Task", icon: PlusSquare, href: "/createevents" },
];

export default function Sidebar() {
  const router = useRouter();
  const currentPath = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  async function logout() {
    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
      });

      if (!response.ok) {
        const text = await response.text();
        console.error("Logout failed:", response.status, text);
        return;
      }

      const data = await response.json();
      if (data.ok) {
        router.push("/");
      } else {
        console.error("Logout failed:", data.error || "Unknown error");
      }
    } catch (error: any) {
      console.error("Logout failed:", error.message, error.stack);
    }
  }

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 h-screen bg-[#18213A] text-white flex flex-col justify-between shadow-lg transition-all duration-300 z-50",
        isOpen ? "w-64" : "w-20"
      )}
    >
      {/* Top: Logo + Toggle */}
      <div>
        <div
          className={cn(
            "flex flex-col items-center border-b border-[#243055] transition-all duration-300",
            isOpen ? "flex-row justify-between h-16 px-4" : "py-4"
          )}
        >
          {/* Logo Section */}
          <div
            className={cn(
              "flex items-center transition-all duration-300",
              isOpen ? "gap-2" : "flex-col gap-2"
            )}
          >
            <div
              className={cn(
                "flex items-center justify-center bg-[#243055] rounded-lg",
                isOpen ? "p-1" : "p-2"
              )}
            >
              <img src="/bri-l.png" alt="Logo" className="w-7 h-7" />
            </div>
            {isOpen && (
              <span className="font-bold text-lg tracking-wide">Britrack</span>
            )}
          </div>

          {/* Toggle Button */}
          {isOpen ? (
            <button
              onClick={() => setIsOpen(false)}
              className="p-2 rounded-md hover:bg-[#243055] transition"
            >
              <Menu size={20} />
            </button>
          ) : (
            <button
              onClick={() => setIsOpen(true)}
              className="mt-3 p-2 rounded-md hover:bg-[#243055] transition"
            >
              <Menu size={20} />
            </button>
          )}
        </div>

        {/* Menu Items */}
        <nav className="flex flex-col space-y-1 px-2 mt-4">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = currentPath === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "flex items-center rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-[#243055] text-orange-400"
                    : "text-gray-300 hover:bg-[#243055] hover:text-white",
                  isOpen ? "gap-3 justify-start" : "justify-center"
                )}
              >
                <Icon size={20} />
                {isOpen && <span>{item.name}</span>}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom: Settings + Logout */}
      <div className="flex flex-col border-t border-[#243055] px-2 py-4 space-y-1">
        <Link
          href="/settings"
          className={cn(
            "flex items-center rounded-md px-3 py-2 text-sm font-medium transition-colors",
            currentPath === "/settings"
              ? "bg-[#243055] text-orange-400"
              : "text-gray-300 hover:bg-[#243055] hover:text-white",
            isOpen ? "gap-3 justify-start" : "justify-center"
          )}
        >
          <Settings size={20} />
          {isOpen && <span>Settings</span>}
        </Link>
        <button
          onClick={logout}
          className={cn(
            "flex items-center rounded-md px-3 py-2 text-sm font-medium text-gray-300 hover:bg-[#243055] hover:text-white transition-colors",
            isOpen ? "gap-3 justify-start" : "justify-center"
          )}
        >
          <LogOut size={20} />
          {isOpen && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );
}
