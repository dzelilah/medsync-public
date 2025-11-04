"use client";

import { useState, useEffect } from 'react';
import ProtectedRouteApp from '../../../components/ProtectedRouteApp';
import { useAuth } from '../../../hooks/useAuth';
import { FaPills } from "react-icons/fa";
import { api, type Prescription } from '../../../utils/api';

export default function PrescriptionsPage() {
  const { user: authUser } = useAuth();
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPrescriptions = async () => {
      try {
        if (!authUser?.id) return;
        const data = await api.get<Prescription[]>(`/prescriptions/patient/${authUser.id}`);
        setPrescriptions(data);
      } catch (error) {
        console.error('Error fetching prescriptions:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPrescriptions();
  }, [authUser?.id]);

  if (loading) {
    return (
      <ProtectedRouteApp>
        <div className="p-8 flex justify-center">
          Loading prescriptions...
        </div>
      </ProtectedRouteApp>
    );
  }

  return (
    <ProtectedRouteApp>
      <div className="p-8">
        <div className="rounded-full bg-blue-200 px-6 py-2 w-fit font-bold text-blue-900 text-lg mb-4">Prescriptions</div>
        <div className="bg-white rounded-2xl shadow p-4">
          {prescriptions.length > 0 ? (
            prescriptions.map((prescription) => (
              <div key={prescription.id} className="flex items-center border-b last:border-b-0 py-4">
                <FaPills className="text-blue-600 mr-6" size={40} />
                <div className="flex-1 grid grid-cols-2 gap-4">
                  <div>
                    <div className="font-semibold">Medication Name:</div>
                    <div>{prescription.medicationName}</div>
                    <div className="font-semibold mt-2">Doctor Name:</div>
                    <div>Dr. {prescription.doctorName}</div>
                    <div className="font-semibold mt-2">Date:</div>
                    <div>{new Date(prescription.date).toLocaleDateString()}</div>
                  </div>
                  <div>
                    <div className="font-semibold">Dosage:</div>
                    <div>{prescription.dosage}</div>
                    <div className="font-semibold mt-2">Usage:</div>
                    <div>{prescription.usage}</div>
                    <div className="font-semibold mt-2">Number of days:</div>
                    <div>{prescription.numberOfDays}</div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-8 text-gray-500">
              No prescriptions found
            </div>
          )}
        </div>
      </div>
    </ProtectedRouteApp>
  );
} 