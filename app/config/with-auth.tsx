"use client";
import Loading from "@/components/Loading";
import { useUserMe } from "@/service/userService";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, useState } from "react";

interface WithAuthConfig {
  requiredRole?: "ADMIN" | "MEMBER"; // Restrict access to specific role
  redirectTo?: string; // Redirect path for unauthorized users
  successRedirect?: string; // Optional: Redirect to this path after successful auth
}

export function withAuth(
  WrappedComponent: React.ComponentType<any>,
  config: WithAuthConfig = { redirectTo: "/", successRedirect: "/dashboard" },
) {
  return function WithAuth(props: any) {
    const router = useRouter();
    const pathname = usePathname();
    const { data: user, isPending: isLoading, isError } = useUserMe();

    useEffect(() => {
      const checkAuth = async () => {
        if (isError) {
          console.error("💥 Auth check failed:", user);
          if (pathname !== config.redirectTo) {
            router.push(config.redirectTo || "/");
          }
        }

        try {
          if (!user) {
            return; // Or error boundary
          }
          console.log("🔍 Checking auth for path:", pathname); // Debug log
          console.log("📡 API Response:", user); // Debug: Log response

          if (user.id) {
            console.log("✅ Auth success, user role:", user.role);

            // Check role requirement
            if (config.requiredRole && user.role !== config.requiredRole) {
              console.log(
                "❌ Role mismatch, redirecting to:",
                config.redirectTo,
              );
              if (pathname !== config.redirectTo) {
                router.push(config.redirectTo || "/");
              }
              return;
            }

            // Redirect to success path if coming from login page
            if (config.successRedirect && pathname === config.redirectTo) {
              console.log(
                "🎉 Redirecting to success path:",
                config.successRedirect,
              );
              router.push(config.successRedirect);
              return;
            }

            console.log("🌟 Auth OK, staying on path:", pathname);
          } else {
            console.log(
              "❌ Auth failed (status or invalid user), redirecting to:",
              config.redirectTo,
            );
            if (pathname !== config.redirectTo) {
              router.push(config.redirectTo || "/");
            }
          }
        } catch (error) {}
      };

      checkAuth();
    }, [router, pathname, user]);

    if (isLoading) {
      return <Loading />;
    }

    if (!user) {
      return null; // Or error boundary
    }

    return <WrappedComponent {...props} user={user} />;
  };
}
