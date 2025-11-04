"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '../../../hooks/useAuth';
import { api, type User } from '../../../utils/api';

export default function DoctorPatientsPage() {
  const { user: authUser } = useAuth();
  const [patients, setPatients] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPatients = async () => {
      try {
        if (!authUser?.id) return;
        const data = await api.get<User[]>('/users/patients');
        setPatients(data);
      } catch (error) {
        console.error('Error fetching patients:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPatients();
  }, [authUser?.id]);

  if (loading) {
    return (
      <div className="flex flex-col gap-6 items-center">
        <div className="bg-white rounded-lg shadow p-8 w-full max-w-3xl flex flex-col items-center">
          <div className="font-bold text-xl mb-4 text-blue-700">Patients</div>
          <div className="text-center py-8">Loading patients...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 items-center">
      <div className="bg-white rounded-lg shadow p-8 w-full max-w-3xl flex flex-col items-center">
        <div className="font-bold text-xl mb-4 text-blue-700">Patients</div>
        <div className="w-full overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="bg-gray-100">
                <th className="px-4 py-2">Name</th>
                <th className="px-4 py-2">Date of Birth</th>
                <th className="px-4 py-2">Blood Type</th>
                <th className="px-4 py-2">Phone</th>
                <th className="px-4 py-2">Email</th>
                <th className="px-4 py-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {patients.length > 0 ? (
                patients.map((patient) => (
                  <tr key={patient.id} className="border-b">
                    <td className="px-4 py-2">{patient.name}</td>
                    <td className="px-4 py-2">{new Date(patient.dateOfBirth).toLocaleDateString()}</td>
                    <td className="px-4 py-2">{patient.bloodType || 'Not specified'}</td>
                    <td className="px-4 py-2">{patient.phone}</td>
                    <td className="px-4 py-2">{patient.email}</td>
                    <td className="px-4 py-2">
                      <Link href={`/doctor/patients/${patient.id}`} className="text-blue-600 underline text-sm">View Details</Link>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-4 py-4 text-center text-gray-500">
                    No patients found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
} 