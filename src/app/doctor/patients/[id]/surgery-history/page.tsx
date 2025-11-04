'use client';
import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'next/navigation';
import { api, SurgeryHistory } from '@/utils/api';
import { useAuth } from '@/hooks/useAuth';

export default function SurgeryHistoryPage() {
  const [surgeries, setSurgeries] = useState<SurgeryHistory[]>([]);
  const [newSurgery, setNewSurgery] = useState({
    surgeryName: '',
    date: new Date().toISOString().split('T')[0],
    reason: '',
    description: '',
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const params = useParams();
  const patientId = params.id;
  const { user: doctorUser } = useAuth();

  const fetchSurgeryHistory = useCallback(async () => {
    if (!patientId) return;
    try {
      setLoading(true);
      const data = await api.get<SurgeryHistory[]>(`/surgery-history/patient/${patientId}`);
      setSurgeries(data);
    } catch (err) {
      setError('Failed to load surgery history.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [patientId]);

  useEffect(() => {
    fetchSurgeryHistory();
  }, [fetchSurgeryHistory]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientId || !doctorUser?.id) {
        setError("Patient or doctor not identified.");
        return;
    }
    setLoading(true);
    try {
        const surgeryData = {
            ...newSurgery,
            patient: { id: Number(patientId) },
            doctor: { id: doctorUser.id },
        };
        await api.post<SurgeryHistory>('/surgery-history', surgeryData);
        setNewSurgery({
            surgeryName: '',
            date: new Date().toISOString().split('T')[0],
            reason: '',
            description: '',
        });
        fetchSurgeryHistory(); // Refresh list
    } catch (err) {
        setError("Failed to add surgery history.");
        console.error(err);
    } finally {
        setLoading(false);
    }
  };
  
  if (loading) return <div className="p-8 text-center">Loading surgery history...</div>;
  if (error) return <div className="p-8 text-center text-red-500">{error}</div>;

  return (
    <div className="p-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-blue-200 rounded-full px-6 py-2 inline-block font-bold text-2xl text-blue-800 mb-6">Surgery History</div>
        <form className="mb-8 flex flex-wrap gap-4 items-end bg-white p-6 rounded-xl shadow" onSubmit={handleAdd}>
          <input className="border rounded px-2 py-1" placeholder="Surgery Name" value={newSurgery.surgeryName} onChange={e => setNewSurgery({...newSurgery, surgeryName: e.target.value})} required />
          <input className="border rounded px-2 py-1" type="date" value={newSurgery.date} onChange={e => setNewSurgery({...newSurgery, date: e.target.value})} required />
          <input className="border rounded px-2 py-1" placeholder="Reason" value={newSurgery.reason} onChange={e => setNewSurgery({...newSurgery, reason: e.target.value})} required />
          <input className="border rounded px-2 py-1" placeholder="Description" value={newSurgery.description} onChange={e => setNewSurgery({...newSurgery, description: e.target.value})} required />
          <button className="bg-blue-600 text-white px-4 py-2 rounded" type="submit" disabled={loading}>{loading ? 'Adding...' : 'Add'}</button>
        </form>
        <div className="bg-white rounded-2xl shadow-xl p-8">
          {surgeries.map((s, idx) => (
            <div key={s.id} className="mb-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
                <div className="flex items-center gap-4">
                  <span className="text-blue-600 text-4xl">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-10 h-10">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 19.5l7.5-7.5 7.5 7.5M12 3v9.75" />
                    </svg>
                  </span>
                  <div>
                    <div className="font-bold text-lg">Surgery Name:</div>
                    <div>{s.surgeryName}</div>
                    <div className="font-bold mt-2">Doctor Name:</div>
                    <div>{s.doctorName}</div>
                    <div className="font-bold mt-2">Date:</div>
                    <div>{new Date(s.date).toLocaleDateString()}</div>
                    <div className="font-bold mt-2">Reason:</div>
                    <div>{s.reason}</div>
                  </div>
                </div>
                <div>
                  <div className="font-bold">Description:</div>
                  <div>{s.description}</div>
                </div>
              </div>
              {idx !== surgeries.length - 1 && <hr className="my-8" />}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
} 