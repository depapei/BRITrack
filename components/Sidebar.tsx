"use client";

import {
  Home,
  Calendar,
  ClipboardList,
  PieChart,
  PlusSquare,
  Settings,
  LogOut,
} from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { useRouter, usePathname } from "next/navigation";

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

  async function logout() {
    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        const text = await response.text(); // Read text only on error for debugging
        console.error("Logout failed:", response.status, text);
        return;
      }

      const data = await response.json(); // Parse JSON for success case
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
    <aside className="fixed left-0 top-0 h-screen w-20 bg-[#18213A] flex flex-col items-center py-6 justify-between">
      <nav className="flex flex-col items-center space-y-8">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "p-2 rounded-md text-white hover:bg-[#243055] transition-colors",
                item.href === currentPath ? "text-orange-400" : "text-white"
              )}
            >
              <Icon size={22} />
            </Link>
          );
        })}
      </nav>
      <div className="flex flex-col items-center space-y-6">
        <Link
          href="/settings"
          className={cn(
            "p-2 rounded-md text-white hover:bg-[#243055] transition-colors",
            currentPath === "/settings" ? "text-orange-400" : "text-white"
          )}
        >
          <Settings size={22} />
        </Link>
        <button
          onClick={logout}
          className={cn(
            "p-2 rounded-md text-white hover:bg-[#243055] transition-colors"
          )}
        >
          <LogOut size={22} />
        </button>
      </div>
    </aside>
  );
}
