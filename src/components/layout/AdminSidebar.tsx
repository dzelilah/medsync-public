"use client";
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  FaTachometerAlt, 
  FaUsers, 
  FaCalendarAlt, 
  FaUserMd,
  FaUserInjured,
  FaDatabase,
  FaCog 
} from 'react-icons/fa';
import Image from 'next/image';

const adminNavItems = [
  { label: 'Dashboard', href: '/admin/dashboard', icon: <FaTachometerAlt size={20} /> },
  { label: 'Users', href: '/admin/users', icon: <FaUsers size={20} /> },
  { label: 'Doctors', href: '/admin/doctors', icon: <FaUserMd size={20} /> },
  { label: 'Patients', href: '/admin/patients', icon: <FaUserInjured size={20} /> },
  { label: 'Appointments', href: '/admin/appointments', icon: <FaCalendarAlt size={20} /> },
  { label: 'Init Data', href: '/admin/init-data', icon: <FaDatabase size={20} /> },
  { label: 'Settings', href: '/admin/settings', icon: <FaCog size={20} /> },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  
  return (
    <aside className="w-64 bg-blue-900 text-white flex flex-col min-h-screen">
      {/* Logo */}
      <Link href="/admin/dashboard" className="h-16 flex items-center justify-center font-bold text-2xl border-b border-blue-800">
        <Image src="/assets/logo.png" alt="MEDSYNC" width={32} height={32} className="h-8 w-8 mr-2" />
        MEDSYNC
      </Link>
      
      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1">
        {adminNavItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 py-3 px-4 rounded-lg transition-colors ${
                isActive 
                  ? 'bg-blue-800 text-white shadow-lg' 
                  : 'text-blue-100 hover:bg-blue-800 hover:text-white'
              }`}
            >
              <span className="flex-shrink-0">{item.icon}</span>
              <span className="font-medium">{item.label}</span>
            </Link>
          );
        })}
      </nav>
      
      {/* Footer */}
      <div className="p-4 border-t border-blue-800">
        <div className="text-center text-blue-200 text-sm">
          Admin Panel
        </div>
      </div>
    </aside>
  );
} 