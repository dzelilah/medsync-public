"use client";
import ProtectedRouteApp from '../../../components/ProtectedRouteApp';

export const dynamic = "force-dynamic";
import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function AdminLogsPage() {
  const [logs, setLogs] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const res = await axios.get('/api/admin/logs');
        setLogs(res.data);
        setLoading(false);
      } catch {
        setLogs('Failed to load logs');
        setLoading(false);
      }
    };
    fetchLogs();
  }, []);

  if (loading) return <div>Loading...</div>;

  return (
    <ProtectedRouteApp>
      <div>
        <div className="font-bold text-2xl mb-6 text-blue-900">System Logs (Last 24 Hours)</div>
        <pre className="bg-white rounded shadow p-6 whitespace-pre-wrap">{logs}</pre>
      </div>
    </ProtectedRouteApp>
  );
} 