"use client";

import ProtectedRouteApp from '../../../components/ProtectedRouteApp';
import React, { useEffect, useState } from 'react';
import { api, type User } from '../../../utils/api';
import { FaUserMd, FaEnvelope, FaPhone, FaIdCard } from 'react-icons/fa';

export default function AdminDoctorsPage() {
  const [doctors, setDoctors] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const data = await api.get<User[]>('/users/doctors');
        setDoctors(data);
        setError(null);
      } catch (error) {
        console.error('Error fetching doctors:', error);
        setError('Failed to load doctors. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchDoctors();
  }, []);

  if (loading) {
    return (
      <ProtectedRouteApp>
        <div className="p-8">
          <div className="flex justify-center items-center min-h-[400px]">
            <div className="animate-pulse text-blue-600">Loading doctors...</div>
          </div>
        </div>
      </ProtectedRouteApp>
    );
  }

  if (error) {
    return (
      <ProtectedRouteApp>
        <div className="p-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-red-600 text-center">
              <div className="text-lg font-semibold mb-2">{error}</div>
              <button 
                onClick={() => window.location.reload()} 
                className="text-blue-600 hover:text-blue-700 underline"
              >
                Try Again
              </button>
            </div>
          </div>
        </div>
      </ProtectedRouteApp>
    );
  }

  return (
    <ProtectedRouteApp>
      <div className="p-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-blue-900">Manage Doctors</h1>
          <button 
            onClick={() => window.location.href = '/auth/register/doctor'}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Add New Doctor
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {doctors.map((doctor) => (
            <div key={doctor.id} className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center">
                  <div className="bg-blue-100 p-3 rounded-full">
                    <FaUserMd className="text-blue-600 text-xl" />
                  </div>
                  <div className="ml-3">
                    <h3 className="font-semibold text-lg">{doctor.name}</h3>
                    <p className="text-sm text-gray-600">{doctor.specialty || 'General Medicine'}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-2 text-sm text-gray-600">
                <div className="flex items-center">
                  <FaIdCard className="mr-2" />
                  <span>Badge: {doctor.badgeNumber}</span>
                </div>
                <div className="flex items-center">
                  <FaEnvelope className="mr-2" />
                  <span>{doctor.email}</span>
                </div>
                <div className="flex items-center">
                  <FaPhone className="mr-2" />
                  <span>{doctor.phone}</span>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-gray-100 flex justify-end space-x-3">
                <button 
                  onClick={() => {/* TODO: Implement edit */}}
                  className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                >
                  Edit
                </button>
                <button 
                  onClick={() => {/* TODO: Implement deactivate */}}
                  className="text-red-600 hover:text-red-700 text-sm font-medium"
                >
                  Deactivate
                </button>
              </div>
            </div>
          ))}
        </div>

        {doctors.length === 0 && (
          <div className="text-center text-gray-500 py-8">
            No doctors found. Add a new doctor to get started.
          </div>
        )}
      </div>
    </ProtectedRouteApp>
  );
} 