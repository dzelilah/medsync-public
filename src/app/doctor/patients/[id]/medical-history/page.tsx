'use client';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { api, Prescription, SurgeryHistory, Condition, TestResult } from '@/utils/api';

export default function MedicalHistoryPage() {
  const params = useParams();
  const patientId = params?.id;
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [surgeries, setSurgeries] = useState<SurgeryHistory[]>([]);
  const [conditions, setConditions] = useState<Condition[]>([]);
  const [labResults, setLabResults] = useState<TestResult[]>([]);

  useEffect(() => {
    if (!patientId) return;

    api.get<Prescription[]>(`/prescriptions/patient/${patientId}`)
      .then((data) => setPrescriptions(data.slice(0, 2)))
      .catch(console.error);
      
    api.get<SurgeryHistory[]>(`/surgery-history/patient/${patientId}`)
      .then((data) => setSurgeries(data.slice(0, 2)))
      .catch(console.error);

    api.get<Condition[]>(`/conditions/patient/${patientId}`)
      .then((data) => setConditions(data.slice(0, 2)))
      .catch(console.error);

    api.get<TestResult[]>(`/test-results/patient/${patientId}`)
      .then((data) => setLabResults(data.slice(0, 2)))
      .catch(console.error);
  }, [patientId]);

  return (
    <div className="p-8">
      <div className="bg-white rounded-2xl shadow-xl p-8 max-w-3xl mx-auto">
        <div className="mb-6">
          <div className="bg-blue-200 rounded-full px-6 py-2 inline-block font-bold text-lg text-blue-800 mb-2">Medical History</div>
          <div className="grid grid-cols-2 gap-4 mt-4">
            <Link href={`../${patientId}/prescriptions`} className="flex flex-col border-b pb-2 cursor-pointer hover:bg-blue-50 transition">
              <span className="font-bold">Prescriptions</span>
              {prescriptions.length === 0 && <span className="text-gray-400 text-sm">No data</span>}
              {prescriptions.map((p) => (
                <span key={p.id} className="text-sm text-gray-700">{p.medicationName} ({p.dosage}) - {new Date(p.date).toLocaleDateString()}</span>
              ))}
            </Link>
            <Link href={`../${patientId}/surgery-history`} className="flex flex-col border-b pb-2 cursor-pointer hover:bg-blue-50 transition">
              <span className="font-bold">Surgery History</span>
              {surgeries.length === 0 && <span className="text-gray-400 text-sm">No data</span>}
              {surgeries.map((s) => (
                <span key={s.id} className="text-sm text-gray-700">{s.description} ({new Date(s.date).toLocaleDateString()}): {s.description}</span>
              ))}
            </Link>
            <Link href={`../${patientId}/conditions`} className="flex flex-col border-b pb-2 cursor-pointer hover:bg-blue-50 transition">
              <span className="font-bold">Conditions</span>
              {conditions.length === 0 && <span className="text-gray-400 text-sm">No data</span>}
              {conditions.map((c) => (
                <span key={c.id} className="text-sm text-gray-700">{c.conditionName} ({c.duration})</span>
              ))}
            </Link>
            <Link href={`../${patientId}/lab-test-results`} className="flex flex-col border-b pb-2 cursor-pointer hover:bg-blue-50 transition">
              <span className="font-bold">Lab Test Results</span>
              {labResults.length === 0 && <span className="text-gray-400 text-sm">No data</span>}
              {labResults.map((l) => (
                <span key={l.id} className="text-sm text-gray-700">{new Date(l.date).toLocaleDateString()} <a href={`http://localhost:8081/api/files/download/${encodeURIComponent(l.resultUrl.split('/').pop() || '')}`} className="text-blue-600 underline ml-1">Download</a></span>
              ))}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
} 