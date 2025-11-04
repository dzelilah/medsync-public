"use client";
import ProtectedRouteApp from '../../../components/ProtectedRouteApp';

export const dynamic = "force-dynamic";

import React, { useEffect, useState } from 'react';

// Types
interface User {
  id: string;
  name: string;
  role: string;
}

interface Appointment {
  id: string;
  patient?: { id: string; name: string };
  doctor?: { id: string; name: string };
  dateTime: string;
  status: string;
  description?: string;
}

const statusOptions = ["PENDING", "APPROVED", "REJECTED"];

export default function AdminAppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [doctors, setDoctors] = useState<User[]>([]);
  const [patients, setPatients] = useState<User[]>([]);
  const [form, setForm] = useState({
    doctorId: '',
    patientId: '',
    dateTime: '',
    status: 'PENDING',
    description: '',
  });
  const [editId, setEditId] = useState<string | null>(null);

  // Fetch appointments, doctors, and patients
  const fetchAll = async () => {
    setLoading(true);
    try {
      const [apptRes, doctorsRes, patientsRes] = await Promise.all([
        fetch('http://localhost:8081/api/admin/appointments').then(r => r.json()),
        fetch('http://localhost:8081/api/users/doctors').then(r => r.json()),
        fetch('http://localhost:8081/api/users/patients').then(r => r.json()),
      ]);
      setAppointments(apptRes);
      setDoctors(doctorsRes);
      setPatients(patientsRes);
      setLoading(false);
    } catch {
      setError('Failed to load data');
      setLoading(false);
    }
  };

  useEffect(() => { fetchAll(); }, []);

  // Handlers
  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this appointment?')) return;
    await fetch(`http://localhost:8081/api/admin/appointments/${id}`, { method: 'DELETE' });
    fetchAll();
  };

  const handleCreate = async () => {
    if (!form.doctorId || !form.patientId || !form.dateTime) {
      alert('Doctor, patient, and date/time are required.');
      return;
    }
    await fetch('http://localhost:8081/api/admin/appointments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        doctor: { id: form.doctorId },
        patient: { id: form.patientId },
        dateTime: form.dateTime,
        status: form.status,
        description: form.description,
      })
    });
    setShowModal(false);
    setForm({ doctorId: '', patientId: '', dateTime: '', status: 'PENDING', description: '' });
    fetchAll();
  };

  const openEdit = (appt: Appointment) => {
    setEditId(appt.id);
    setForm({
      doctorId: appt.doctor?.id || '',
      patientId: appt.patient?.id || '',
      dateTime: appt.dateTime.slice(0, 16), // for datetime-local input
      status: appt.status,
      description: appt.description || '',
    });
    setShowEditModal(true);
  };

  const handleEdit = async () => {
    if (!editId) return;
    await fetch(`http://localhost:8081/api/admin/appointments/${editId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        doctor: { id: form.doctorId },
        patient: { id: form.patientId },
        dateTime: form.dateTime,
        status: form.status,
        description: form.description,
      })
    });
    setShowEditModal(false);
    setEditId(null);
    setForm({ doctorId: '', patientId: '', dateTime: '', status: 'PENDING', description: '' });
    fetchAll();
  };

  if (loading) return <div>Loading...</div>;
  if (error) return <div>{error}</div>;

  return (
    <ProtectedRouteApp>
      <div>
        <div className="flex items-center justify-between mb-6">
          <div className="font-bold text-2xl text-blue-900">Appointments Management</div>
          <button onClick={() => setShowModal(true)} className="bg-green-600 text-white px-4 py-2 rounded font-semibold hover:bg-green-700 transition">Create Appointment</button>
        </div>
        <table className="min-w-full bg-white rounded shadow mb-8">
          <thead>
            <tr className="bg-gray-100">
              <th className="px-4 py-2">Patient</th>
              <th className="px-4 py-2">Doctor</th>
              <th className="px-4 py-2">Date/Time</th>
              <th className="px-4 py-2">Status</th>
              <th className="px-4 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {appointments.map((appt) => (
              <tr key={appt.id} className="border-b">
                <td className="px-4 py-2">{appt.patient?.name || '-'}</td>
                <td className="px-4 py-2">{appt.doctor?.name || '-'}</td>
                <td className="px-4 py-2">{appt.dateTime.replace('T', ' ').slice(0, 16)}</td>
                <td className="px-4 py-2">{appt.status}</td>
                <td className="px-4 py-2 flex gap-2">
                  <button onClick={() => openEdit(appt)} className="bg-blue-500 text-white px-3 py-1 rounded text-xs">Edit</button>
                  <button onClick={() => handleDelete(appt.id)} className="bg-red-500 text-white px-3 py-1 rounded text-xs">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {/* Create Modal */}
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={() => setShowModal(false)}>
            <div className="bg-white rounded-lg shadow-lg w-full max-w-xs p-4 relative border max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
              <button onClick={() => setShowModal(false)} className="absolute top-2 right-2 text-gray-400 hover:text-gray-700 text-2xl font-bold" aria-label="Close">&times;</button>
              <h2 className="text-lg font-bold mb-4 text-blue-900">Create Appointment</h2>
              <div className="mb-2">
                <label className="block mb-1">Doctor</label>
                <select value={form.doctorId} onChange={e => setForm(f => ({ ...f, doctorId: e.target.value }))} className="w-full border px-3 py-2 rounded">
                  <option value="">Select doctor</option>
                  {doctors.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </div>
              <div className="mb-2">
                <label className="block mb-1">Patient</label>
                <select value={form.patientId} onChange={e => setForm(f => ({ ...f, patientId: e.target.value }))} className="w-full border px-3 py-2 rounded">
                  <option value="">Select patient</option>
                  {patients.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              <div className="mb-2">
                <label className="block mb-1">Date/Time</label>
                <input type="datetime-local" value={form.dateTime} onChange={e => setForm(f => ({ ...f, dateTime: e.target.value }))} className="w-full border px-3 py-2 rounded" />
              </div>
              <div className="mb-2">
                <label className="block mb-1">Status</label>
                <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))} className="w-full border px-3 py-2 rounded">
                  {statusOptions.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="mb-2">
                <label className="block mb-1">Description</label>
                <input value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} className="w-full border px-3 py-2 rounded" />
              </div>
              <div className="flex justify-end gap-2 mt-4">
                <button onClick={() => setShowModal(false)} className="bg-gray-500 text-white px-4 py-2 rounded">Cancel</button>
                <button onClick={handleCreate} className="bg-green-600 text-white px-4 py-2 rounded">Create</button>
              </div>
            </div>
          </div>
        )}
        {/* Edit Modal */}
        {showEditModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={() => setShowEditModal(false)}>
            <div className="bg-white rounded-lg shadow-lg w-full max-w-xs p-4 relative border max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
              <button onClick={() => setShowEditModal(false)} className="absolute top-2 right-2 text-gray-400 hover:text-gray-700 text-2xl font-bold" aria-label="Close">&times;</button>
              <h2 className="text-lg font-bold mb-4 text-blue-900">Edit Appointment</h2>
              <div className="mb-2">
                <label className="block mb-1">Doctor</label>
                <select value={form.doctorId} onChange={e => setForm(f => ({ ...f, doctorId: e.target.value }))} className="w-full border px-3 py-2 rounded">
                  <option value="">Select doctor</option>
                  {doctors.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </div>
              <div className="mb-2">
                <label className="block mb-1">Patient</label>
                <select value={form.patientId} onChange={e => setForm(f => ({ ...f, patientId: e.target.value }))} className="w-full border px-3 py-2 rounded">
                  <option value="">Select patient</option>
                  {patients.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              <div className="mb-2">
                <label className="block mb-1">Date/Time</label>
                <input type="datetime-local" value={form.dateTime} onChange={e => setForm(f => ({ ...f, dateTime: e.target.value }))} className="w-full border px-3 py-2 rounded" />
              </div>
              <div className="mb-2">
                <label className="block mb-1">Status</label>
                <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))} className="w-full border px-3 py-2 rounded">
                  {statusOptions.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="mb-2">
                <label className="block mb-1">Description</label>
                <input value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} className="w-full border px-3 py-2 rounded" />
              </div>
              <div className="flex justify-end gap-2 mt-4">
                <button onClick={() => setShowEditModal(false)} className="bg-gray-500 text-white px-4 py-2 rounded">Cancel</button>
                <button onClick={handleEdit} className="bg-blue-600 text-white px-4 py-2 rounded">Save</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </ProtectedRouteApp>
  );
} 