"use client";

export const dynamic = "force-dynamic";

import React, { useEffect, useState } from 'react';
import axios from 'axios';

type TestResult = {
  id: string;
  patient?: { id: string; name: string };
  doctor?: { id: string; name: string };
  resultUrl: string;
  date: string;
};

export default function AdminTestResultsPage() {
  const [results, setResults] = useState<TestResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editResult, setEditResult] = useState<TestResult | null>(null);
  const [form, setForm] = useState({ patientId: '', doctorId: '', resultUrl: '', date: '' });
  const [showCreate, setShowCreate] = useState(false);
  const [createForm, setCreateForm] = useState({ patientId: '', doctorId: '', resultUrl: '', date: '' });

  const fetchResults = async () => {
    try {
      const res = await axios.get('/api/admin/test-results');
      setResults(res.data);
      setLoading(false);
    } catch {
      setError('Failed to load test results');
      setLoading(false);
    }
  };

  useEffect(() => { fetchResults(); }, []);

  const handleEdit = (result: TestResult) => {
    setEditResult(result);
    setForm({
      patientId: result.patient?.id || '',
      doctorId: result.doctor?.id || '',
      resultUrl: result.resultUrl,
      date: result.date
    });
  };

  const handleDelete = async (id: string) => {
    await axios.delete(`/api/admin/test-results/${id}`);
    fetchResults();
  };

  const handleSave = async () => {
    if (!editResult) return;
    await axios.put(`/api/admin/test-results/${editResult.id}`, { ...editResult, ...form });
    setEditResult(null);
    fetchResults();
  };

  const handleCreate = async () => {
    await axios.post('/api/admin/test-results', createForm);
    setShowCreate(false);
    setCreateForm({ patientId: '', doctorId: '', resultUrl: '', date: '' });
    fetchResults();
  };

  if (loading) return <div>Loading...</div>;
  if (error) return <div>{error}</div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="font-bold text-2xl text-blue-900">Test Results Management</div>
        <button onClick={() => setShowCreate(true)} className="bg-green-600 text-white px-4 py-2 rounded font-semibold hover:bg-green-700 transition">Create Test Result</button>
      </div>
      <table className="min-w-full bg-white rounded shadow mb-8">
        <thead>
          <tr className="bg-gray-100">
            <th className="px-4 py-2">Patient</th>
            <th className="px-4 py-2">Doctor</th>
            <th className="px-4 py-2">Result URL</th>
            <th className="px-4 py-2">Date</th>
            <th className="px-4 py-2">Actions</th>
          </tr>
        </thead>
        <tbody>
          {results.map((res) => (
            <tr key={res.id} className="border-b">
              <td className="px-4 py-2">{res.patient?.name || '-'}</td>
              <td className="px-4 py-2">{res.doctor?.name || '-'}</td>
              <td className="px-4 py-2">{res.resultUrl}</td>
              <td className="px-4 py-2">{res.date}</td>
              <td className="px-4 py-2 flex gap-2">
                <button onClick={() => handleEdit(res)} className="bg-blue-500 text-white px-3 py-1 rounded text-xs">Edit</button>
                <button onClick={() => handleDelete(res.id)} className="bg-red-500 text-white px-3 py-1 rounded text-xs">Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {/* Edit Modal */}
      {editResult && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
          <div className="bg-white p-8 rounded-lg w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">Edit Test Result</h2>
            <div className="mb-2">
              <label className="block mb-1">Result URL</label>
              <input value={form.resultUrl} onChange={e => setForm({ ...form, resultUrl: e.target.value })} className="w-full border px-3 py-2 rounded" />
            </div>
            <div className="mb-2">
              <label className="block mb-1">Date</label>
              <input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} className="w-full border px-3 py-2 rounded" />
            </div>
            <div className="flex justify-end gap-2 mt-4">
              <button onClick={() => setEditResult(null)} className="bg-gray-500 text-white px-4 py-2 rounded">Cancel</button>
              <button onClick={handleSave} className="bg-blue-600 text-white px-4 py-2 rounded">Save</button>
            </div>
          </div>
        </div>
      )}
      {/* Create Modal */}
      {showCreate && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
          <div className="bg-white p-8 rounded-lg w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">Create Test Result</h2>
            <div className="mb-2">
              <label className="block mb-1">Patient ID</label>
              <input value={createForm.patientId} onChange={e => setCreateForm({ ...createForm, patientId: e.target.value })} className="w-full border px-3 py-2 rounded" />
            </div>
            <div className="mb-2">
              <label className="block mb-1">Doctor ID</label>
              <input value={createForm.doctorId} onChange={e => setCreateForm({ ...createForm, doctorId: e.target.value })} className="w-full border px-3 py-2 rounded" />
            </div>
            <div className="mb-2">
              <label className="block mb-1">Result URL</label>
              <input value={createForm.resultUrl} onChange={e => setCreateForm({ ...createForm, resultUrl: e.target.value })} className="w-full border px-3 py-2 rounded" />
            </div>
            <div className="mb-2">
              <label className="block mb-1">Date</label>
              <input type="date" value={createForm.date} onChange={e => setCreateForm({ ...createForm, date: e.target.value })} className="w-full border px-3 py-2 rounded" />
            </div>
            <div className="flex justify-end gap-2 mt-4">
              <button onClick={() => setShowCreate(false)} className="bg-gray-500 text-white px-4 py-2 rounded">Cancel</button>
              <button onClick={handleCreate} className="bg-green-600 text-white px-4 py-2 rounded">Create</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
} 