"use client";

import { ReactNode } from 'react';
import PatientSidebar from '../layout/PatientSidebar';
import PatientTopbar from '../layout/PatientTopbar';
import { useAuth } from '../../hooks/useAuth';

interface PatientLayoutProps {
  children: ReactNode;
}

export default function PatientLayout({ children }: PatientLayoutProps) {
  const { user } = useAuth();

  if (!user || user.role !== 'PATIENT') {
    return null;
  }

  return (
    <div className="flex h-screen bg-gray-100">
      <PatientSidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <PatientTopbar />
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-200 p-6">
          {children}
        </main>
      </div>
    </div>
  );
} 