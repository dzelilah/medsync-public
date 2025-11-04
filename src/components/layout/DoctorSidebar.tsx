"use client";
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FaUserCircle, FaUserFriends, FaCalendarAlt, FaComments, FaFileMedical, FaNotesMedical, FaUser } from 'react-icons/fa';
import Image from 'next/image';

const doctorNavItems = [
  { label: 'Dashboard', href: '/doctor/dashboard', icon: <FaUserCircle size={22} /> },
  { label: 'Patients', href: '/doctor/patients', icon: <FaUserFriends size={22} /> },
  { label: 'Appointments', href: '/doctor/appointments', icon: <FaCalendarAlt size={22} /> },
  { label: 'Sick Leave', href: '/doctor/sick-leave', icon: <FaNotesMedical size={22} /> },
  { label: 'Test Results', href: '/doctor/test-results', icon: <FaFileMedical size={22} /> },
  { label: 'Messaging', href: '/doctor/messaging', icon: <FaComments size={22} /> },
  { label: 'Profile', href: '/doctor/profile', icon: <FaUser size={22} /> },
];

export default function DoctorSidebar() {
  const pathname = usePathname();
  return (
    <aside className="bg-white rounded-2xl shadow-xl w-64 min-h-screen flex flex-col p-4 m-4">
      <Link href="/doctor/dashboard" className="flex items-center justify-center h-20 mb-6 cursor-pointer">
        <Image src="/assets/logo.png" alt="Logo" width={48} height={48} className="h-12 w-12" />
        <span className="ml-2 text-2xl font-bold text-blue-700">MEDSYNC</span>
      </Link>
      <nav className="flex-1">
        <ul className="space-y-2">
          {doctorNavItems.map((item) => {
            const isActive = pathname ? pathname.startsWith(item.href) : false;
            return (
              <li key={item.href}>
                <Link href={item.href} className={`flex items-center px-6 py-3 rounded-full transition font-medium text-lg ${isActive ? 'bg-blue-200 text-blue-900 shadow' : 'hover:bg-blue-50 text-gray-900'}`}>
                  <span className="mr-4">{item.icon}</span>
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
} 