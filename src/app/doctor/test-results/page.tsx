"use client";

import { useState, useEffect } from 'react';
import { useAuth } from '../../../hooks/useAuth';

interface TestResult {
  id: number;
  patientName: string;
  testName: string;
  testDate: string;
  result: string;
  status: 'PENDING' | 'COMPLETED';
}

export default function DoctorTestResultsPage() {
  const { token } = useAuth();
  const [testResults, setTestResults] = useState<TestResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTestResults = async () => {
      try {
        const response = await fetch('http://localhost:8081/api/test-results/doctor', {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error('Failed to fetch test results');
        }

        const data = await response.json();
        setTestResults(data);
      } catch (error) {
        console.error('Error fetching test results:', error);
        setError('Failed to load test results');
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchTestResults();
    }
  }, [token]);

  const handleUpdateResult = async (id: number, result: string) => {
    try {
      const response = await fetch(`http://localhost:8081/api/test-results/${id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ result, status: 'COMPLETED' }),
      });

      if (!response.ok) {
        throw new Error('Failed to update test result');
      }

      setTestResults(testResults.map(test =>
        test.id === id ? { ...test, result, status: 'COMPLETED' } : test
      ));
    } catch (error) {
      console.error('Error updating test result:', error);
      setError('Failed to update test result');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-full">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-red-500 text-center p-4">
        {error}
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Test Results</h1>
      <div className="grid gap-4">
        {testResults.length === 0 ? (
          <p className="text-gray-500 text-center">No test results</p>
        ) : (
          testResults.map(test => (
            <div key={test.id} className="bg-white p-6 rounded-lg shadow-md">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-semibold text-lg">{test.patientName}</h3>
                  <p className="text-gray-600 mt-1">{test.testName}</p>
                  <p className="text-gray-400 text-sm mt-1">
                    {new Date(test.testDate).toLocaleDateString()}
                  </p>
                  {test.status === 'COMPLETED' && (
                    <p className="text-gray-700 mt-2">Result: {test.result}</p>
                  )}
                </div>
                <div className="flex flex-col gap-2">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    test.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'
                  }`}>
                    {test.status}
                  </span>
                  {test.status === 'PENDING' && (
                    <div className="mt-2">
                      <input
                        type="text"
                        placeholder="Enter result"
                        className="w-full px-3 py-1 border rounded text-sm"
                        onKeyPress={(e) => {
                          if (e.key === 'Enter') {
                            handleUpdateResult(test.id, e.currentTarget.value);
                          }
                        }}
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
} 