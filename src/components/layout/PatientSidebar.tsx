"use client";
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  FaRegFolderOpen, 
  FaComments, 
  FaCalendarAlt, 
  FaRobot, 
  FaQuestionCircle, 
  FaTachometerAlt,
  FaFileMedical,
  FaHeartbeat,
  FaVials,
  FaNotesMedical,
  FaUserCircle,
  FaBed
} from 'react-icons/fa';
import Image from 'next/image';

const navItems = [
  { label: 'Dashboard', href: '/patient/dashboard', icon: <FaTachometerAlt size={22} /> },
  { 
    label: 'Health Records', 
    href: '/patient/medical-history', 
    icon: <FaRegFolderOpen size={22} />,
    subItems: [
      { label: 'Medical History', href: '/patient/medical-history', icon: <FaFileMedical size={18} /> },
      { label: 'Conditions', href: '/patient/conditions', icon: <FaHeartbeat size={18} /> },
      { label: 'Lab Tests', href: '/patient/lab-test-results', icon: <FaVials size={18} /> },
      { label: 'Surgery History', href: '/patient/surgery-history', icon: <FaNotesMedical size={18} /> },
    ]
  },
  { label: 'Messaging', href: '/patient/messaging', icon: <FaComments size={22} /> },
  { label: 'Book Appointment', href: '/patient/appointments', icon: <FaCalendarAlt size={22} /> },
  { label: 'Sick Leave Request', href: '/patient/sick-leave', icon: <FaBed size={22} /> },
  { label: 'AI Chat', href: '/patient/chatbot', icon: <FaRobot size={22} /> },
  { label: 'Support', href: '/patient/support', icon: <FaQuestionCircle size={22} /> },
  { label: 'Profile', href: '/patient/profile', icon: <FaUserCircle size={22} /> },
];

export default function PatientSidebar() {
  const pathname = usePathname();

  return (
    <aside className="bg-white rounded-2xl shadow-xl w-64 min-h-screen flex flex-col p-4 m-4">
      <Link href="/patient/dashboard" className="flex items-center justify-center h-20 mb-6 cursor-pointer">
        <Image src="/assets/logo.png" alt="Logo" width={48} height={48} className="h-12 w-12" />
        <span className="ml-2 text-2xl font-bold text-blue-700">MEDSYNC</span>
      </Link>
      <nav className="flex-1">
        <ul className="space-y-2">
          {navItems.map((item) => {
            const isActive = pathname ? pathname.startsWith(item.href) : false;
            const isExpanded = item.subItems && pathname ? item.subItems.some(sub => pathname.startsWith(sub.href)) : false;
            
            return (
              <li key={item.href}>
                <Link 
                  href={item.href} 
                  className={`flex items-center px-6 py-3 rounded-lg transition font-medium text-lg 
                    ${isActive ? 'bg-blue-100 text-blue-700' : 'hover:bg-blue-50 text-gray-900'}`}
                >
                  <span className="mr-4">{item.icon}</span>
                  {item.label}
                </Link>
                {item.subItems && (isActive || isExpanded) && (
                  <ul className="ml-12 mt-2 space-y-2">
                    {item.subItems.map(subItem => {
                      const isSubActive = pathname === subItem.href;
                      return (
                        <li key={subItem.href}>
                          <Link 
                            href={subItem.href}
                            className={`flex items-center py-2 px-4 rounded transition text-sm
                              ${isSubActive ? 'text-blue-700 font-medium' : 'text-gray-600 hover:text-blue-600'}`}
                          >
                            <span className="mr-3">{subItem.icon}</span>
                            {subItem.label}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
} 