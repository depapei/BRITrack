'use client';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

type TUser = {
  id: number;
  name: string;
  email: string;
  role: 'ADMIN' | 'MEMBER';
};

interface WithAuthConfig {
  requiredRole?: 'ADMIN' | 'MEMBER'; // Restrict access to specific role
  redirectTo?: string; // Redirect path for unauthorized users
  successRedirect?: string; // Optional: Redirect to this path after successful auth
}

export function withAuth(
  WrappedComponent: React.ComponentType<any>,
  config: WithAuthConfig = { redirectTo: '/', successRedirect: '/dashboard' }
) {
  return function WithAuth(props: any) {
    const router = useRouter();
    const pathname = usePathname();
    const [user, setUser] = useState<TUser | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
      const checkAuth = async () => {
        try {
          console.log('🔍 Checking auth for path:', pathname); // Debug log
          const response = await fetch('/api/users/me', {
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json' },
          });
          const json: TUser = await response.json(); // Direct TUser response

          console.log('📡 API Response:', json); // Debug: Log response

          if (response.status === 200 && json.id) {
            setUser(json);
            console.log('✅ Auth success, user role:', json.role);

            // Check role requirement
            if (config.requiredRole && json.role !== config.requiredRole) {
              console.log('❌ Role mismatch, redirecting to:', config.redirectTo);
              if (pathname !== config.redirectTo) {
                router.push(config.redirectTo || '/');
              }
              return;
            }

            // Redirect to success path if coming from login page
            if (config.successRedirect && pathname === config.redirectTo) {
              console.log('🎉 Redirecting to success path:', config.successRedirect);
              router.push(config.successRedirect);
              return;
            }

            console.log('🌟 Auth OK, staying on path:', pathname);
          } else {
            console.log('❌ Auth failed (status or invalid user), redirecting to:', config.redirectTo);
            if (pathname !== config.redirectTo) {
              router.push(config.redirectTo || '/');
            }
          }
        } catch (error) {
          console.error('💥 Auth check failed:', error);
          if (pathname !== config.redirectTo) {
            router.push(config.redirectTo || '/');
          }
        } finally {
          setIsLoading(false);
        }
      };

      checkAuth();
    }, [router, pathname]);

    if (isLoading) {
      return <div>Loading...</div>; // Improved UX with loading state
    }

    if (!user) {
      return null; // Or error boundary
    }

    return <WrappedComponent {...props} user={user} />;
  };
}