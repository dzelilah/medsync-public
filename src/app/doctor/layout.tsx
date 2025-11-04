import DoctorLayout from '../../components/layouts/DoctorLayout';
import { ReactNode } from 'react';

export default function DoctorRootLayout({ children }: { children: ReactNode }) {
  return <DoctorLayout>{children}</DoctorLayout>;
} 