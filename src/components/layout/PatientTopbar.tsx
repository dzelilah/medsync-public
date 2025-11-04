"use client";
import { FaSearch } from 'react-icons/fa';
import Image from 'next/image';
import { useAuth } from '../../hooks/useAuth';

export default function PatientTopbar() {
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
  };

  return (
    <header className="flex items-center justify-between h-20 px-8 bg-white border-b shadow-sm rounded-b-2xl">
      {/* Logo */}
      <div className="flex items-center gap-2">
        <Image src="/assets/logo.png" alt="Logo" width={40} height={40} className="h-10 w-10" />
        <span className="text-xl font-bold text-blue-700">MEDSYNC</span>
      </div>
      {/* Search Bar */}
      <div className="flex-1 flex items-center justify-center">
        <div className="relative w-full max-w-md">
          <input
            type="text"
            placeholder="Search"
            className="w-full pl-10 pr-4 py-2 border rounded-full focus:outline-none focus:ring-2 focus:ring-blue-200 shadow"
          />
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        </div>
      </div>
      {/* Log Out Button */}
      <button 
        onClick={handleLogout}
        className="bg-blue-600 text-white px-6 py-2 rounded-full font-semibold hover:bg-blue-700 transition shadow"
      >
        Log Out
      </button>
    </header>
  );
} 