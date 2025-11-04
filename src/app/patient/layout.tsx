import PatientLayout from '../../components/layouts/PatientLayout';
import { ReactNode } from 'react';

export default function PatientRootLayout({ children }: { children: ReactNode }) {
  return <PatientLayout>{children}</PatientLayout>;
} 