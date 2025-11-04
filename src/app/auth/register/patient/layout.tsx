import React from 'react';

export default function PatientRegisterLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f4f8fc]">
      {children}
    </div>
  );
} 