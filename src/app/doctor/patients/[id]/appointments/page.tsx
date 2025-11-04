'use client';
import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { api, type Appointment } from '@/utils/api';

export default function AppointmentsHistoryPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editValue, setEditValue] = useState('');
  const params = useParams();
  const patientId = params.id;

  useEffect(() => {
    const fetchAppointments = async () => {
      if (!patientId) return;
      try {
        const data = await api.get<Appointment[]>(`/appointments/patient/${patientId}`);
        setAppointments(data);
      } catch (err) {
        setError('Failed to load appointment history.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAppointments();
  }, [patientId]);

  const handleEdit = (index: number, value: string) => {
    setEditingIndex(index);
    setEditValue(value);
  };

  const handleSave = async (index: number) => {
    const appt = appointments[index];
    if (!appt) return;

    const updatedAppointment = { ...appt, description: editValue };

    try {
      await api.put<Appointment>(`/appointments/${appt.id}`, updatedAppointment);
      const updatedAppointments = [...appointments];
      updatedAppointments[index] = updatedAppointment;
      setAppointments(updatedAppointments);
      setEditingIndex(null);
      setEditValue('');
    } catch (err) {
      setError('Failed to update appointment.');
      console.error(err);
    }
  };

  if (loading) {
    return <div className="p-8 text-center">Loading appointments...</div>;
  }

  if (error) {
    return <div className="p-8 text-center text-red-600">{error}</div>;
  }

  return (
    <div className="p-8">
      <div className="bg-white rounded-2xl shadow-xl p-8 max-w-5xl mx-auto">
        <div className="bg-blue-200 rounded-full px-6 py-2 inline-block font-bold text-lg text-blue-800 mb-4">Appointment History</div>
        <table className="w-full text-left">
          <thead>
            <tr className="text-blue-800 font-bold">
              <th className="py-2">Date</th>
              <th className="py-2">Status</th>
              <th className="py-2">Doctor Description</th>
              <th className="py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {appointments.map((appt, idx) => (
              <tr key={appt.id} className="border-t">
                <td className="py-2">{new Date(appt.dateTime).toLocaleDateString()}</td>
                <td>{appt.status}</td>
                <td>{editingIndex === idx ? <input className="border rounded px-2 py-1" value={editValue} onChange={e => setEditValue(e.target.value)} /> : appt.description}</td>
                <td>
                  {editingIndex === idx ? (
                    <button className="text-blue-600" onClick={() => handleSave(idx)}>Save</button>
                  ) : (
                    <button className="text-blue-600 underline" onClick={() => handleEdit(idx, appt.description || '')}>Edit</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
} 