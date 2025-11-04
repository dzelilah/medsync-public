'use client';
import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'next/navigation';
import { api, Condition } from '@/utils/api';
import { useAuth } from '@/hooks/useAuth';

export default function ConditionsPage() {
  const [conditions, setConditions] = useState<Condition[]>([]);
  const [newCondition, setNewCondition] = useState({
    conditionName: '',
    duration: '',
    treatment: '',
    date: new Date().toISOString().split('T')[0],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const params = useParams();
  const patientId = params.id;
  const { user: doctorUser } = useAuth();

  const fetchConditions = useCallback(async () => {
    if (!patientId) return;
    try {
      setLoading(true);
      const data = await api.get<Condition[]>(`/conditions/patient/${patientId}`);
      setConditions(data);
    } catch (err) {
      setError('Failed to load conditions.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [patientId]);

  useEffect(() => {
    fetchConditions();
  }, [fetchConditions]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientId || !doctorUser?.id) {
        setError("Patient or doctor not identified.");
        return;
    }
    setLoading(true);
    try {
        const conditionData = {
            ...newCondition,
            patient: { id: Number(patientId) },
        };
        await api.post<Condition>('/conditions', conditionData);
        setNewCondition({
            conditionName: '',
            duration: '',
            treatment: '',
            date: new Date().toISOString().split('T')[0],
        });
        fetchConditions(); // Refresh list
    } catch (err) {
        setError("Failed to add condition.");
        console.error(err);
    } finally {
        setLoading(false);
    }
  };

  if (loading) return <div className="p-8 text-center">Loading conditions...</div>;
  if (error) return <div className="p-8 text-center text-red-500">{error}</div>;

  return (
    <div className="p-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-blue-200 rounded-full px-6 py-2 inline-block font-bold text-2xl text-blue-800 mb-6">Past Conditions</div>
        <form className="mb-8 flex flex-wrap gap-4 items-end bg-white p-6 rounded-xl shadow" onSubmit={handleAdd}>
          <input className="border rounded px-2 py-1" placeholder="Condition Name" value={newCondition.conditionName} onChange={e => setNewCondition({...newCondition, conditionName: e.target.value})} required />
          <input className="border rounded px-2 py-1" placeholder="Duration" value={newCondition.duration} onChange={e => setNewCondition({...newCondition, duration: e.target.value})} required />
          <input className="border rounded px-2 py-1" placeholder="Treatment" value={newCondition.treatment} onChange={e => setNewCondition({...newCondition, treatment: e.target.value})} required />
          <input className="border rounded px-2 py-1" type="date" value={newCondition.date} onChange={e => setNewCondition({...newCondition, date: e.target.value})} required />
          <button className="bg-blue-600 text-white px-4 py-2 rounded" type="submit" disabled={loading}>{loading ? 'Adding...' : 'Add'}</button>
        </form>
        <div className="bg-white rounded-2xl shadow-xl p-8">
          {conditions.map((c, idx) => (
            <div key={c.id} className="mb-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
                <div>
                  <div className="font-bold text-lg">Condition Name</div>
                  <div>{c.conditionName}</div>
                  <div className="font-bold mt-2">Duration</div>
                  <div>{c.duration}</div>
                  <div className="font-bold mt-2">Treatment</div>
                  <div>{c.treatment}</div>
                  <div className="font-bold mt-2">Date</div>
                  <div>{new Date(c.date).toLocaleDateString()}</div>
                </div>
              </div>
              {idx !== conditions.length - 1 && <hr className="my-8" />}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
} 