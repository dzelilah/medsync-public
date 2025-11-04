"use client";

import { useState, useEffect } from 'react';
import ProtectedRouteApp from '../../../components/ProtectedRouteApp';
import { useAuth } from '../../../hooks/useAuth';
import { FaHeartbeat } from "react-icons/fa";
import { api, type SurgeryHistory } from '../../../utils/api';

export default function SurgeryHistoryPage() {
  const { user: authUser } = useAuth();
  const [surgeries, setSurgeries] = useState<SurgeryHistory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSurgeryHistory = async () => {
      try {
        if (!authUser?.id) return;
        const data = await api.get<SurgeryHistory[]>(`/surgery-history/patient/${authUser.id}`);
        setSurgeries(data);
      } catch (error) {
        console.error('Error fetching surgery history:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchSurgeryHistory();
  }, [authUser?.id]);

  if (loading) {
    return (
      <ProtectedRouteApp>
        <div className="p-8 flex justify-center">
          Loading surgery history...
        </div>
      </ProtectedRouteApp>
    );
  }

  return (
    <ProtectedRouteApp>
      <div className="p-8">
        <div className="rounded-full bg-blue-200 px-6 py-2 w-fit font-bold text-blue-900 text-lg mb-4">Surgery History</div>
        <div className="bg-white rounded-2xl shadow p-4">
          {surgeries.length > 0 ? (
            surgeries.map((surgery) => (
              <div key={surgery.id} className="flex items-center border-b last:border-b-0 py-4">
                <FaHeartbeat className="text-blue-600 mr-6" size={40} />
                <div className="flex-1 grid grid-cols-2 gap-4">
                  <div>
                    <div className="font-semibold">Surgery Name:</div>
                    <div>{surgery.reason}</div>
                    <div className="font-semibold mt-2">Doctor Name:</div>
                    <div>Dr. {surgery.doctorName}</div>
                    <div className="font-semibold mt-2">Date:</div>
                    <div>{new Date(surgery.date).toLocaleDateString()}</div>
                    <div className="font-semibold mt-2">Reason:</div>
                    <div>{surgery.reason}</div>
                  </div>
                  <div>
                    <div className="font-semibold">Description:</div>
                    <div>{surgery.description}</div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-8 text-gray-500">
              No surgery history found
            </div>
          )}
        </div>
      </div>
    </ProtectedRouteApp>
  );
} 