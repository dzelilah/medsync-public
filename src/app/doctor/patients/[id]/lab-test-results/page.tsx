'use client';
import React, { useState } from 'react';

interface LabResult {
  id: number;
  date: string;
  resultUrl: string;
}

const mockLabResults: LabResult[] = [
  { id: 1, date: '2024-06-10', resultUrl: '#' },
  { id: 2, date: '2024-06-05', resultUrl: '#' },
  { id: 3, date: '2024-05-28', resultUrl: '#' },
];

export default function LabTestResultsPage() {
  const [labResults, setLabResults] = useState<LabResult[]>(mockLabResults);
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;
    setLoading(true);
    setLabResults([
      { id: labResults.length + 1, date: new Date().toISOString().slice(0, 10), resultUrl: '#' },
      ...labResults,
    ]);
    setFile(null);
    setLoading(false);
  };

  return (
    <div className="p-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-blue-200 rounded-full px-6 py-2 inline-block font-bold text-2xl text-blue-800 mb-6">Test Results</div>
        <form className="mb-8 flex gap-2 flex-wrap items-end bg-white p-6 rounded-xl shadow" onSubmit={handleUpload}>
          <input type="file" onChange={e => setFile(e.target.files?.[0] || null)} className="border rounded px-2 py-1" required />
          <button className="bg-blue-600 text-white px-4 py-2 rounded" type="submit" disabled={!file || loading}>{loading ? 'Uploading...' : 'Upload'}</button>
        </form>
        <div className="bg-white rounded-2xl shadow-xl p-8">
          {labResults.map((l, idx) => (
            <div key={l.id} className="mb-8">
              <div className="font-bold text-lg">Test Results DATE</div>
              <a href={l.resultUrl} className="text-blue-600 underline">Download Results HERE</a>
              {idx !== labResults.length - 1 && <hr className="my-8" />}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
} 