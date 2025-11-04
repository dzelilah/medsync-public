'use client';
import React, { useEffect, useState, useCallback } from 'react';
import { useParams } from 'next/navigation';
import { api, TestResult } from '@/utils/api';
import { useAuth } from '@/hooks/useAuth';

export default function TestResultsPage() {
  const [results, setResults] = useState<TestResult[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const params = useParams();
  const patientId = params.id;
  const { user: doctorUser } = useAuth();

  const fetchTestResults = useCallback(async () => {
    if (!patientId) return;
    try {
      setLoading(true);
      const data = await api.get<TestResult[]>(`/test-results/patient/${patientId}`);
      setResults(data);
    } catch (err) {
      setError('Failed to load test results.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [patientId]);

  useEffect(() => {
    fetchTestResults();
  }, [fetchTestResults]);

  const handleUpload = async () => {
    if (file && patientId && doctorUser?.id) {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('patientId', String(patientId));
      formData.append('doctorId', String(doctorUser.id));
      
      try {
        await fetch('http://localhost:8081/api/files/upload-test-result', {
          method: 'POST',
          body: formData,
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        });
        // Refresh list
        fetchTestResults();
        setFile(null);
      } catch (err) {
        setError('Failed to upload file.');
        console.error(err);
      }
    }
  };

  if (loading) return <div className="p-8 text-center">Loading test results...</div>;
  if (error) return <div className="p-8 text-center text-red-500">{error}</div>;

  return (
    <div className="p-8">
      <div className="bg-white rounded-2xl shadow-xl p-8 max-w-3xl mx-auto">
        <div className="bg-blue-200 rounded-full px-6 py-2 inline-block font-bold text-lg text-blue-800 mb-4">Test Results</div>
        <div className="mb-4">
          <input type="file" onChange={e => setFile(e.target.files?.[0] || null)} />
          <button className="ml-2 px-4 py-2 bg-blue-600 text-white rounded" onClick={handleUpload} disabled={!file}>Upload</button>
        </div>
        {results.map((result) => (
          <div key={result.id} className="mb-4 border-b pb-2">
            <div className="font-bold">Test Results DATE: {new Date(result.date).toLocaleDateString()}</div>
            <a href={`http://localhost:8081/api/files/download/${encodeURIComponent(result.resultUrl.split('/').pop() || '')}`} className="text-blue-600 underline">Download Results HERE</a>
          </div>
        ))}
      </div>
    </div>
  );
} 