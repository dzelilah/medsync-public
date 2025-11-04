"use client";

import { ReactNode, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '../hooks/useAuth';

// Define the default landing page for each role
const defaultPaths = {
  ADMIN: '/admin/dashboard',
  DOCTOR: '/doctor/dashboard',
  PATIENT: '/patient/dashboard',
};

// Define paths that are FORBIDDEN for each role
const forbiddenPathsConfig: { [key: string]: string[] } = {
  PATIENT: ['/admin', '/doctor'],
  DOCTOR: ['/admin', '/patient'],
  ADMIN: ['/patient', '/doctor'],
};

export default function ProtectedRouteApp({ children }: { children: ReactNode }) {
  const { loading, isAuthenticated, user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (loading) {
      return; // Wait until authentication state is loaded
    }

    if (!isAuthenticated) {
      router.replace('/auth/login');
      return;
    }

    if (user) {
      const userRole = user.role as keyof typeof forbiddenPathsConfig;
      const forbiddenPaths = forbiddenPathsConfig[userRole] || [];
      const isForbidden = forbiddenPaths.some(path => pathname.startsWith(path));

      if (isForbidden) {
        const defaultPath = defaultPaths[userRole as keyof typeof defaultPaths];
        console.warn(`[ProtectedRoute] User ${userRole} on forbidden path ${pathname}. Redirecting to ${defaultPath}`);
        router.replace(defaultPath);
      }
    }
  }, [loading, isAuthenticated, user, pathname, router]);

  // While loading, show a full-screen spinner to prevent any flicker
  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  // If authenticated and the path is not forbidden, render the requested page
  if (isAuthenticated && user) {
    const userRole = user.role as keyof typeof forbiddenPathsConfig;
    const forbiddenPaths = forbiddenPathsConfig[userRole] || [];
    const isForbidden = forbiddenPaths.some(path => pathname.startsWith(path));

    if (!isForbidden) {
      return <>{children}</>;
    }
  }

  // Otherwise, the redirect is in progress. Render nothing to avoid showing the wrong page.
  return null;
}