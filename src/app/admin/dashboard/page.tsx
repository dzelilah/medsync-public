"use client";

import ProtectedRouteApp from '../../../components/ProtectedRouteApp';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { FaUserMd, FaUserInjured, FaCalendarAlt, FaDatabase } from 'react-icons/fa';
import { api } from '../../../utils/api';

interface DashboardStats {
  totalDoctors: number;
  totalPatients: number;
  totalAppointments: number;
  totalRecords: number;
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats>({
    totalDoctors: 0,
    totalPatients: 0,
    totalAppointments: 0,
    totalRecords: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await api.get<DashboardStats>('/admin/dashboard/stats');
        setStats(data);
      } catch (error) {
        console.error('Error fetching dashboard stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return (
      <ProtectedRouteApp>
        <div className="p-8 flex justify-center">
          <div className="animate-pulse text-blue-600">Loading dashboard...</div>
        </div>
      </ProtectedRouteApp>
    );
  }

  return (
    <ProtectedRouteApp>
      <div className="p-8">
        <h1 className="text-2xl font-bold mb-6 text-blue-900">Admin Dashboard</h1>
        
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6 flex flex-col items-center">
            <span className="text-3xl font-bold text-blue-700">{stats.totalDoctors}</span>
            <span className="text-gray-600">Total Doctors</span>
          </div>
          <div className="bg-white rounded-lg shadow p-6 flex flex-col items-center">
            <span className="text-3xl font-bold text-blue-700">{stats.totalPatients}</span>
            <span className="text-gray-600">Total Patients</span>
          </div>
          <div className="bg-white rounded-lg shadow p-6 flex flex-col items-center">
            <span className="text-3xl font-bold text-blue-700">{stats.totalAppointments}</span>
            <span className="text-gray-600">Total Appointments</span>
          </div>
          <div className="bg-white rounded-lg shadow p-6 flex flex-col items-center">
            <span className="text-3xl font-bold text-blue-700">{stats.totalRecords}</span>
            <span className="text-gray-600">Total Records</span>
          </div>
        </div>
        
        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Link href="/admin/doctors" className="block">
            <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow cursor-pointer">
              <div className="flex flex-col items-center text-center">
                <FaUserMd className="text-4xl text-blue-600 mb-3" />
                <h3 className="font-semibold text-lg mb-1">Manage Doctors</h3>
                <p className="text-sm text-gray-600">View and manage doctor accounts</p>
              </div>
            </div>
          </Link>
          
          <Link href="/admin/patients" className="block">
            <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow cursor-pointer">
              <div className="flex flex-col items-center text-center">
                <FaUserInjured className="text-4xl text-blue-600 mb-3" />
                <h3 className="font-semibold text-lg mb-1">Manage Patients</h3>
                <p className="text-sm text-gray-600">View and manage patient accounts</p>
              </div>
            </div>
          </Link>
          
          <Link href="/admin/appointments" className="block">
            <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow cursor-pointer">
              <div className="flex flex-col items-center text-center">
                <FaCalendarAlt className="text-4xl text-blue-600 mb-3" />
                <h3 className="font-semibold text-lg mb-1">Appointments</h3>
                <p className="text-sm text-gray-600">Manage all appointments</p>
              </div>
            </div>
          </Link>
          
          <Link href="/admin/init-data" className="block">
            <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow cursor-pointer">
              <div className="flex flex-col items-center text-center">
                <FaDatabase className="text-4xl text-green-600 mb-3" />
                <h3 className="font-semibold text-lg mb-1">Init Demo Data</h3>
                <p className="text-sm text-gray-600">Initialize demo data</p>
              </div>
            </div>
          </Link>
        </div>
      </div>
    </ProtectedRouteApp>
  );
} 