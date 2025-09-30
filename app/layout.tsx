import "./globals.css";
import NavbarWrapper from "@/components/SidebarWrapper";
import { Toaster } from "react-hot-toast";


export const metadata = { title: "Britrack" };

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // await ensureAdmin();

  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-gray-50 text-gray-900">
        <NavbarWrapper />
        <main className="max-w-6xl mx-auto p-6">{children}</main>
        <Toaster position="top-right" />
      </body>
    </html>
  );
}