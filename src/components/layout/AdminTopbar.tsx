"use client";
import { FaSearch, FaCog } from 'react-icons/fa';
import Image from 'next/image';
import { useAuth } from '../../hooks/useAuth';

export default function AdminTopbar() {
  const { user: authUser, logout } = useAuth();

  const handleLogout = () => {
    logout();
  };

  return (
    <header className="h-16 bg-white shadow flex items-center px-6 justify-between">
      <div className="flex items-center gap-4">
        <Image src="/assets/logo.png" alt="Logo" width={32} height={32} className="h-8 w-8" />
        <span className="font-bold text-lg text-blue-900">MEDSYNC Admin Panel</span>
      </div>
      
      {/* Search Bar */}
      <div className="flex-1 flex items-center justify-center max-w-md mx-8">
        <div className="relative w-full">
          <input
            type="text"
            placeholder="Search..."
            className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200"
          />
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        </div>
      </div>
      
      {/* Right Side */}
      <div className="flex items-center gap-4">
        {/* Settings */}
        <button className="p-2 text-gray-600 hover:text-blue-600 transition">
          <FaCog size={18} />
        </button>
        
        {/* User Menu */}
        <div className="flex items-center gap-3">
          <div className="text-right">
            <div className="text-sm font-semibold text-gray-900">{authUser?.role || 'Admin'}</div>
            <div className="text-xs text-gray-500">Administrator</div>
          </div>
          <Image src="/assets/ICON_USER.png" alt="Admin Avatar" width={32} height={32} className="h-8 w-8 rounded-full" />
        </div>
        
        {/* Log Out Button */}
        <button 
          onClick={handleLogout}
          className="bg-red-600 text-white px-4 py-2 rounded font-semibold hover:bg-red-700 transition"
        >
          Log Out
        </button>
      </div>
    </header>
  );
} 