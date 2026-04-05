import { LoadingSkeleton } from "@/components/Loading";
import "./globals.css";
import NavbarWrapper from "@/components/SidebarWrapper";
import Provider from "@/provider/provider";
import { Suspense } from "react";
import { Toaster } from "react-hot-toast";
import LoaderProvider from "@/components/providers/Loader";

export const metadata = { title: "Britrack" };

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // await ensureAdmin();

  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-gray-50 text-gray-900">
        <LoaderProvider>
          <NavbarWrapper />
          <main className="max-w-6xl mx-auto p-6">
            <Suspense fallback={<LoadingSkeleton />}>
              <Provider>{children}</Provider>
            </Suspense>
          </main>
          <Toaster position="top-right" />
        </LoaderProvider>
      </body>
    </html>
  );
}
