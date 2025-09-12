"use client";

import { usePathname } from "next/navigation";
import Sidebar from "./Sidebar";

export default function SidebarWrapper() {
  const pathname = usePathname();

  // Sidebar hanya tampil di /dashboard dan /gantt
  const showSidebar =
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/calendar") ||
    pathname.startsWith("/projectoverview") ||
    pathname.startsWith("/report") ||
    pathname.startsWith("/task") ||
    pathname.startsWith("/createevents") ||
    pathname.startsWith("/createprojects");
  if (!showSidebar) return null;

  return <Sidebar />;
}
