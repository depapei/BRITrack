"use client";

import {
  Home,
  Calendar,
  ClipboardList,
  PieChart,
  PlusSquare,
  Settings,
  LogOut,
  ChevronRight,
  ChevronLeft,
} from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { useRouter, usePathname } from "next/navigation";
import { useState } from "react";
import { useGetMe } from "@/app/service/auth";

const menuItems = [
  { name: "Dashboard", icon: Home, href: "/dashboard" },
  { name: "Calendar", icon: Calendar, href: "/calendar" },
  { name: "Project Overview", icon: ClipboardList, href: "/projectoverview" },
  { name: "Report", icon: PieChart, href: "/report" },
  {
    name: "New Task",
    icon: PlusSquare,
    href: "/createevents",
    adminOnly: true,
  },
];

export default function Sidebar() {
  const router = useRouter();
  const currentPath = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const { data, loading, error } = useGetMe();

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

  const filteredMenuItems = menuItems.filter((item) => {
    if (item.adminOnly && data?.role !== "ADMIN") {
      return false; // Hide admin-only items for non-admin users
    }
    return true;
  });

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 h-screen bg-[#11497D] text-white flex flex-col justify-between shadow-xl transition-all duration-300 ease-in-out z-50",
        isOpen ? "w-64" : "w-16",
      )}
    >
      {/* Logo */}
      <div
        className={cn(
          "flex items-center border-b border-[#25449f] h-16 transition-all duration-300 ease-in-out",
          isOpen ? "px-4 justify-start gap-2" : "justify-center",
        )}
      >
        <div className="flex items-center justify-center bg-[#11497D] rounded-md p-2">
          <img
            src="/bri-l.png"
            alt="Logo"
            className={cn(
              "transition-all duration-300 ease-in-out",
              isOpen ? "w-8 h-8" : "w-6 h-6",
            )}
          />
        </div>
        <span
          className={cn(
            "font-bold text-base tracking-wide transition-all duration-300 ease-in-out",
            isOpen ? "opacity-100 w-auto" : "opacity-0 w-0 overflow-hidden",
          )}
        >
          BRI EOM DASHBOARD
        </span>
      </div>

      {/* Menu Items */}
      <nav className="flex flex-col space-y-2 px-2 mt-6">
        {filteredMenuItems.map((item) => {
          const Icon = item.icon;
          const active = currentPath === item.href;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center rounded-lg px-2 py-2 text-sm font-medium transition-all duration-300 ease-in-out",
                active
                  ? "bg-[#243055] text-orange-400"
                  : "text-gray-300 hover:bg-[#243055] hover:text-white",
                isOpen ? "gap-3 justify-start" : "justify-center",
              )}
            >
              <Icon size={20} />
              <span
                className={cn(
                  "transition-all duration-300 ease-in-out",
                  isOpen
                    ? "opacity-100 w-auto"
                    : "opacity-0 w-0 overflow-hidden",
                )}
              >
                {item.name}
              </span>
            </Link>
          );
        })}
      </nav>

      {/* Settings + Logout */}
      <div className="flex flex-col border-t border-[#243055] px-2 py-4 space-y-2">
        <Link
          href="/settings"
          className={cn(
            "flex items-center rounded-lg px-2 py-2 text-sm font-medium transition-all duration-300 ease-in-out",
            currentPath === "/settings"
              ? "bg-[#243055] text-orange-400"
              : "text-gray-300 hover:bg-[#243055] hover:text-white",
            isOpen ? "gap-3 justify-start" : "justify-center",
          )}
        >
          <Settings size={20} />
          <span
            className={cn(
              "transition-all duration-300 ease-in-out",
              isOpen ? "opacity-100 w-auto" : "opacity-0 w-0 overflow-hidden",
            )}
          >
            Settings
          </span>
        </Link>
        <button
          onClick={logout}
          className={cn(
            "flex items-center rounded-lg px-2 py-2 text-sm font-medium text-gray-300 hover:bg-[#243055] hover:text-white transition-all duration-300 ease-in-out",
            isOpen ? "gap-3 justify-start" : "justify-center",
          )}
        >
          <LogOut size={20} />
          <span
            className={cn(
              "transition-all duration-300 ease-in-out",
              isOpen ? "opacity-100 w-auto" : "opacity-0 w-0 overflow-hidden",
            )}
          >
            Logout
          </span>
        </button>
      </div>

      {/* Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "absolute top-1/2 -right-4 transform -translate-y-1/2",
          "w-8 h-8 flex items-center justify-center rounded-full shadow-lg",
          "bg-[#243055] border border-[#2A3B6A] text-white",
          "hover:bg-[#2A3B6A] hover:scale-110 transition-all duration-200 ease-in-out",
        )}
      >
        {isOpen ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
      </button>
    </aside>
  );
}
