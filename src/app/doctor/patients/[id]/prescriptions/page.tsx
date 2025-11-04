'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'next/navigation';
import { api, type Prescription } from '@/utils/api';
import { useAuth } from '@/hooks/useAuth';

export default function PrescriptionsPage() {
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const params = useParams();
  const patientId = params.id;
  const { user: doctorUser } = useAuth();

  const [newPrescription, setNewPrescription] = useState({
    medicationName: '',
    dosage: '',
    usage: '',
    numberOfDays: '',
    date: new Date().toISOString().split('T')[0],
  });

  const fetchPrescriptions = useCallback(async () => {
    if (!patientId) return;
    try {
      setLoading(true);
      const data = await api.get<Prescription[]>(`/prescriptions/patient/${patientId}`);
      setPrescriptions(data);
    } catch (err) {
      setError('Failed to load prescriptions.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [patientId]);

  useEffect(() => {
    fetchPrescriptions();
  }, [fetchPrescriptions]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientId || !doctorUser?.id) {
      setError('Patient or Doctor not identified.');
      return;
    }

    try {
      const prescriptionData = {
        ...newPrescription,
        patient: { id: Number(patientId) },
        doctor: { id: doctorUser.id },
        numberOfDays: Number(newPrescription.numberOfDays),
      };
      await api.post<Prescription>('/prescriptions', prescriptionData);
      setNewPrescription({
        medicationName: '',
        dosage: '',
        usage: '',
        numberOfDays: '',
        date: new Date().toISOString().split('T')[0],
      });
      fetchPrescriptions(); // Refresh the list
    } catch (err) {
      setError('Failed to add prescription.');
      console.error(err);
    }
  };

  if (loading) return <div className="p-8 text-center">Loading prescriptions...</div>;
  if (error) return <div className="p-8 text-center text-red-500">{error}</div>;

  return (
    <div className="p-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-blue-200 rounded-full px-6 py-2 inline-block font-bold text-2xl text-blue-800 mb-6">Prescriptions</div>
        <form className="mb-8 flex flex-wrap gap-4 items-end bg-white p-6 rounded-xl shadow" onSubmit={handleAdd}>
          <input className="border rounded px-2 py-1" placeholder="Medication Name" value={newPrescription.medicationName} onChange={e => setNewPrescription({ ...newPrescription, medicationName: e.target.value })} required />
          <input className="border rounded px-2 py-1" placeholder="Dosage" value={newPrescription.dosage} onChange={e => setNewPrescription({ ...newPrescription, dosage: e.target.value })} required />
          <input className="border rounded px-2 py-1" placeholder="Usage" value={newPrescription.usage} onChange={e => setNewPrescription({ ...newPrescription, usage: e.target.value })} required />
          <input className="border rounded px-2 py-1" placeholder="Number of days" type="number" min="1" value={newPrescription.numberOfDays} onChange={e => setNewPrescription({ ...newPrescription, numberOfDays: e.target.value })} required />
          <input className="border rounded px-2 py-1" type="date" value={newPrescription.date} onChange={e => setNewPrescription({ ...newPrescription, date: e.target.value })} required />
          <button className="bg-blue-600 text-white px-4 py-2 rounded" type="submit">Add</button>
        </form>
        <div className="bg-white rounded-2xl shadow-xl p-8">
          {prescriptions.map((p, idx) => (
            <div key={p.id} className="mb-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
                <div className="flex items-center gap-4">
                  <span className="text-blue-600 text-4xl">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-10 h-10">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-3A2.25 2.25 0 008.25 5.25V9m7.5 0v10.5A2.25 2.25 0 0113.5 21h-3a2.25 2.25 0 01-2.25-2.25V9m7.5 0h-7.5" />
                    </svg>
                  </span>
                  <div>
                    <div className="font-bold text-lg">Medication Name:</div>
                    <div>{p.medicationName}</div>
                    <div className="font-bold mt-2">Doctor Name:</div>
                    <div>{p.doctorName || 'N/A'}</div>
                    <div className="font-bold mt-2">Date:</div>
                    <div>{new Date(p.date).toLocaleDateString()}</div>
                  </div>
                </div>
                <div>
                  <div className="font-bold">Dosage:</div>
                  <div>{p.dosage}</div>
                  <div className="font-bold mt-2">Usage:</div>
                  <div>{p.usage}</div>
                  <div className="font-bold mt-2">Number of days:</div>
                  <div>{p.numberOfDays}</div>
                </div>
              </div>
              {idx !== prescriptions.length - 1 && <hr className="my-8" />}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
} 