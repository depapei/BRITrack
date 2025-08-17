import "./globals.css";
import Navbar from "@/components/Navbar";
import { ensureAdmin } from "@/lib/seed";

export const metadata = { title: "Britrack" };

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await ensureAdmin();
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-50 text-gray-900">
        <Navbar />
        <main className="max-w-6xl mx-auto p-6">{children}</main>
      </body>
    </html>
  );
}
