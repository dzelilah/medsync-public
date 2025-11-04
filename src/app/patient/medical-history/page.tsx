"use client";

import { useState, useEffect } from 'react';
import ProtectedRouteApp from '../../../components/ProtectedRouteApp';
import Link from 'next/link';
import { useAuth } from '../../../hooks/useAuth';
import Card from '../../../components/layout/Card';
import { FaSyringe, FaFileMedical, FaNotesMedical, FaHeartbeat, FaVials } from 'react-icons/fa';
import { api, type User, type Vaccination, type MedicalRecord } from '../../../utils/api';

interface MedicalHistoryData {
  user: User | null;
  vaccinations: Vaccination[];
  medicalRecords: MedicalRecord[];
}

export default function MedicalHistoryPage() {
  const { user: authUser } = useAuth();
  const [data, setData] = useState<MedicalHistoryData>({
    user: null,
    vaccinations: [],
    medicalRecords: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchMedicalHistory = async () => {
      try {
        if (!authUser?.id) {
          setError('User not authenticated');
          return;
        }

        const [userData, vaccinationsData, medicalRecordsData] = await Promise.all([
          api.get<User>(`/users/profile/${authUser.id}`),
          api.get<Vaccination[]>(`/vaccinations/patient/${authUser.id}`),
          api.get<MedicalRecord[]>(`/medical-record/patient/${authUser.id}`)
        ]);

        setData({
          user: userData,
          vaccinations: vaccinationsData,
          medicalRecords: medicalRecordsData
        });
        setError(null);
      } catch (error) {
        console.error('Error fetching medical history:', error);
        setError('Failed to load medical history. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchMedicalHistory();
  }, [authUser?.id]);

  if (loading) {
    return (
      <ProtectedRouteApp>
        <div className="p-8">
          <div className="flex justify-center items-center min-h-[400px]">
            <div className="animate-pulse text-blue-600">Loading medical history...</div>
          </div>
        </div>
      </ProtectedRouteApp>
    );
  }

  if (error) {
    return (
      <ProtectedRouteApp>
        <div className="p-8">
          <Card>
            <div className="text-red-600 text-center py-8">
              <div className="text-lg font-semibold mb-2">{error}</div>
              <button 
                onClick={() => window.location.reload()} 
                className="text-blue-600 hover:text-blue-700 underline"
              >
                Try Again
              </button>
            </div>
          </Card>
        </div>
      </ProtectedRouteApp>
    );
  }

  if (!data.user) {
    return (
      <ProtectedRouteApp>
        <div className="p-8">
          <Card>
            <div className="text-red-600 text-center py-8">
              User data not found
            </div>
          </Card>
        </div>
      </ProtectedRouteApp>
    );
  }

  return (
    <ProtectedRouteApp>
      <div className="p-8 space-y-6">
        {/* Personal Information */}
        <Card>
          <div className="font-bold text-lg mb-4 text-blue-900">Personal Information</div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <div><span className="font-semibold">Name:</span> {data.user.name}</div>
              <div><span className="font-semibold">Date of Birth:</span> {new Date(data.user.dateOfBirth).toLocaleDateString()}</div>
              <div><span className="font-semibold">Blood Type:</span> {data.user.bloodType || 'Not specified'}</div>
              <div><span className="font-semibold">Allergies:</span> {data.user.allergies || 'None'}</div>
            </div>
            <div className="space-y-3">
              <div><span className="font-semibold">Address:</span> {data.user.address}</div>
              <div><span className="font-semibold">JMBG:</span> {data.user.jmbg}</div>
              <div><span className="font-semibold">Phone Number:</span> {data.user.phone}</div>
              <div><span className="font-semibold">Email:</span> {data.user.email}</div>
            </div>
          </div>
        </Card>

        {/* Vaccination History */}
        <Card>
          <div className="flex items-center gap-2 font-bold text-lg mb-4 text-blue-900">
            <FaSyringe className="text-blue-600" />
            Vaccination History
          </div>
          <div className="space-y-3">
            {data.vaccinations.length > 0 ? (
              data.vaccinations.map((vaccination) => (
                <div key={vaccination.id} className="p-3 bg-gray-50 rounded-lg">
                  <div className="font-semibold">{vaccination.vaccineName}</div>
                  <div className="text-sm text-gray-600">{new Date(vaccination.date).toLocaleDateString()}</div>
                </div>
              ))
            ) : (
              <div className="text-gray-500 italic">No vaccination records found</div>
            )}
          </div>
        </Card>

        {/* Medical Records */}
        <Card>
          <div className="font-bold text-lg mb-4 text-blue-900">Medical Records</div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Doctor</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Diagnosis</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Treatment</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Notes</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {data.medicalRecords.length > 0 ? (
                  data.medicalRecords.map((record) => (
                    <tr key={record.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm">{new Date(record.date).toLocaleDateString()}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">Dr. {record.doctorName}</td>
                      <td className="px-6 py-4 text-sm">{record.diagnosis}</td>
                      <td className="px-6 py-4 text-sm">{record.treatment}</td>
                      <td className="px-6 py-4 text-sm">{record.notes}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="px-6 py-4 text-center text-gray-500 italic">
                      No medical records found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Quick Links */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Link href="/patient/prescriptions" className="block">
            <Card className="h-full hover:shadow-lg transition-shadow">
              <div className="flex flex-col items-center p-4 text-center">
                <FaFileMedical className="text-blue-600 text-3xl mb-2" />
                <span className="font-semibold">Prescriptions</span>
              </div>
            </Card>
          </Link>
          <Link href="/patient/surgery-history" className="block">
            <Card className="h-full hover:shadow-lg transition-shadow">
              <div className="flex flex-col items-center p-4 text-center">
                <FaNotesMedical className="text-blue-600 text-3xl mb-2" />
                <span className="font-semibold">Surgery History</span>
              </div>
            </Card>
          </Link>
          <Link href="/patient/conditions" className="block">
            <Card className="h-full hover:shadow-lg transition-shadow">
              <div className="flex flex-col items-center p-4 text-center">
                <FaHeartbeat className="text-blue-600 text-3xl mb-2" />
                <span className="font-semibold">Conditions</span>
              </div>
            </Card>
          </Link>
          <Link href="/patient/lab-test-results" className="block">
            <Card className="h-full hover:shadow-lg transition-shadow">
              <div className="flex flex-col items-center p-4 text-center">
                <FaVials className="text-blue-600 text-3xl mb-2" />
                <span className="font-semibold">Lab Test Results</span>
              </div>
            </Card>
          </Link>
        </div>
      </div>
    </ProtectedRouteApp>
  );
} 