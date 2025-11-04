"use client";
import ProtectedRouteApp from '../../../components/ProtectedRouteApp';

export const dynamic = "force-dynamic";
import React, { useState } from 'react';
import axios from 'axios';

export default function AdminInitDataPage() {
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleInit = async () => {
    setLoading(true);
    try {
      const res = await axios.post('/api/admin/init-data');
      setMessage(res.data);
    } catch {
      setMessage('Failed to initialize data');
    }
    setLoading(false);
  };

  return (
    <ProtectedRouteApp>
      <div>
        <div className="font-bold text-2xl mb-6 text-blue-900">Initialize Demo Data</div>
        <button onClick={handleInit} disabled={loading} className="bg-green-600 text-white px-6 py-3 rounded font-semibold hover:bg-green-700 transition">
          {loading ? 'Initializing...' : 'Init Demo Data'}
        </button>
        {message && <div className="mt-4 text-blue-700 font-semibold">{message}</div>}
      </div>
    </ProtectedRouteApp>
  );
} 