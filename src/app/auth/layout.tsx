"use client";

import { ReactNode } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

interface AuthLayoutProps {
  children: ReactNode;
}

export default function AuthLayout({ children }: AuthLayoutProps) {
  const { isAuthenticated, user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isAuthenticated && user) {
      switch (user.role) {
        case 'ADMIN':
          router.replace('/admin/dashboard');
          break;
        case 'DOCTOR':
          router.replace('/doctor/dashboard');
          break;
        case 'PATIENT':
          router.replace('/patient/dashboard');
          break;
      }
    }
  }, [isAuthenticated, user, router]);

  return (
    <div className="min-h-screen bg-gray-50">
      {children}
    </div>
  );
} 