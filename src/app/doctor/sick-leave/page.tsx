"use client";

import { useState, useEffect } from 'react';
import { useAuth } from '../../../hooks/useAuth';
import { api } from '../../../utils/api';

interface SickLeave {
  id: number;
  patientName: string;
  startDate: string;
  endDate: string;
  description: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
}

export default function DoctorSickLeavePage() {
  const { user, token } = useAuth();
  const [sickLeaves, setSickLeaves] = useState<SickLeave[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchSickLeaves = async () => {
      if (!user?.id) return;
      try {
        const data = await api.get<SickLeave[]>(`/sick-leave-requests/doctor/${user.id}`);
        setSickLeaves(data);
      } catch (error) {
        console.error('Error fetching sick leave requests:', error);
        setError('Failed to load sick leave requests');
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchSickLeaves();
    }
  }, [token, user?.id]);

  const handleStatusUpdate = async (id: number, status: 'APPROVED' | 'REJECTED') => {
    const endpoint = status === 'APPROVED' ? `/sick-leave-requests/approve/${id}` : `/sick-leave-requests/reject/${id}`;
    try {
      await api.put(endpoint, {});

      setSickLeaves(sickLeaves.map(leave =>
        leave.id === id ? { ...leave, status } : leave
      ));
    } catch (error) {
      console.error('Error updating sick leave status:', error);
      setError('Failed to update status');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-full">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-red-500 text-center p-4">
        {error}
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Sick Leave Requests</h1>
      <div className="grid gap-4">
        {sickLeaves.length === 0 ? (
          <p className="text-gray-500 text-center">No sick leave requests</p>
        ) : (
          sickLeaves.map(leave => (
            <div key={leave.id} className="bg-white p-6 rounded-lg shadow-md">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-semibold text-lg">{leave.patientName}</h3>
                  <p className="text-gray-600 mt-1">
                    {new Date(leave.startDate).toLocaleDateString()} - {new Date(leave.endDate).toLocaleDateString()}
                  </p>
                  <p className="text-gray-700 mt-2">{leave.description}</p>
                </div>
                <div className="flex flex-col gap-2">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    leave.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                    leave.status === 'APPROVED' ? 'bg-green-100 text-green-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {leave.status}
                  </span>
                  {leave.status === 'PENDING' && (
                    <div className="flex gap-2 mt-2">
                      <button
                        onClick={() => handleStatusUpdate(leave.id, 'APPROVED')}
                        className="px-3 py-1 bg-green-500 text-white rounded hover:bg-green-600 text-sm"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => handleStatusUpdate(leave.id, 'REJECTED')}
                        className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 text-sm"
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
} 