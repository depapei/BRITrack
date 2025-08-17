
"use client";

import { usePathname } from "next/navigation";
import Navbar from "./Navbar";

export default function NavbarWrapper() {
  const pathname = usePathname();

  // Navbar hanya tampil di /dashboard dan /gantt
  const showNavbar =
    pathname.startsWith("/dashboard") || pathname.startsWith("/gantt");

  if (!showNavbar) return null;

  return <Navbar />;
}