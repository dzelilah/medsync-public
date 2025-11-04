"use client";

import { ReactNode } from 'react';
import DoctorSidebar from '../layout/DoctorSidebar';
import DoctorTopbar from '../layout/DoctorTopbar';
import { useAuth } from '../../hooks/useAuth';

interface DoctorLayoutProps {
  children: ReactNode;
}

export default function DoctorLayout({ children }: DoctorLayoutProps) {
  const { user } = useAuth();

  if (!user || user.role !== 'DOCTOR') {
    return null;
  }

  return (
    <div className="flex h-screen bg-gray-100">
      <DoctorSidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <DoctorTopbar />
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-200 p-6">
          {children}
        </main>
      </div>
    </div>
  );
} 