"use client";

import { useState, useEffect, useRef } from 'react';
import ProtectedRouteApp from '../../../components/ProtectedRouteApp';
import { useAuth } from '../../../hooks/useAuth';
import Card from '../../../components/layout/Card';
import { FaVials } from 'react-icons/fa';
import { api, type TestResult } from '../../../utils/api';

export default function TestResultsPage() {
  const { user: authUser } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [testResults, setTestResults] = useState<TestResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);

  useEffect(() => {
    const fetchTestResults = async () => {
      try {
        if (!authUser?.id) return;
        const data = await api.get<TestResult[]>(`/test-results/patient/${authUser.id}`);
        setTestResults(data);
      } catch (error) {
        console.error('Error fetching test results:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchTestResults();
  }, [authUser?.id]);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!event.target.files || !event.target.files[0] || !authUser?.id) return;

    const file = event.target.files[0];
    const formData = new FormData();
    formData.append('file', file);
    formData.append('patientId', authUser.id.toString());

    try {
      setUploadStatus('Uploading...');
      await fetch('http://localhost:8081/api/test-results/upload', {
        method: 'POST',
        body: formData
      });

      // Refresh test results list
      const data = await api.get<TestResult[]>(`/test-results/patient/${authUser.id}`);
      setTestResults(data);
      setUploadStatus('Upload successful!');
    } catch (error) {
      console.error('Error uploading test result:', error);
      setUploadStatus('Upload failed. Please try again.');
    }
  };

  if (loading) {
    return (
      <ProtectedRouteApp>
        <div className="p-8 flex justify-center">
          Loading test results...
        </div>
      </ProtectedRouteApp>
    );
  }

  return (
    <ProtectedRouteApp>
      <div className="p-8 flex flex-col gap-6">
        <Card>
          <div className="font-bold text-lg mb-4 flex items-center gap-2">
            <FaVials className="text-blue-600" /> Test Results
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="bg-gray-100">
                  <th className="px-4 py-2">Date</th>
                  <th className="px-4 py-2">Doctor</th>
                  <th className="px-4 py-2">Download</th>
                </tr>
              </thead>
              <tbody>
                {testResults.length > 0 ? (
                  testResults.map((result) => (
                    <tr key={result.id} className="border-b">
                      <td className="px-4 py-2">{new Date(result.date).toLocaleDateString()}</td>
                      <td className="px-4 py-2">Dr. {result.doctorName}</td>
                      <td className="px-4 py-2">
                        <a 
                          href={`http://localhost:8081/api/test-results/download/${result.id}`}
                          className="text-blue-600 hover:underline"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Download Results
                        </a>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={3} className="px-4 py-4 text-center text-gray-500">
                      No test results found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Upload Section */}
        <div className="bg-white rounded-lg shadow p-6 flex flex-col items-center">
          <div className="font-bold text-lg mb-2">Upload New Test Result</div>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept=".pdf,.jpg,.jpeg,.png"
            className="mb-4"
          />
          <button
            className="bg-blue-600 text-white px-4 py-2 rounded font-semibold hover:bg-blue-700 transition"
            onClick={() => fileInputRef.current?.click()}
          >
            Upload
          </button>
          {uploadStatus && (
            <div className={`mt-2 text-sm ${
              uploadStatus.includes('successful') ? 'text-green-600' : 
              uploadStatus.includes('failed') ? 'text-red-600' : 'text-blue-600'
            }`}>
              {uploadStatus}
            </div>
          )}
        </div>
      </div>
    </ProtectedRouteApp>
  );
} 