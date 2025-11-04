"use client";

import { useState, useEffect } from 'react';
import ProtectedRouteApp from '../../../components/ProtectedRouteApp';
import Link from 'next/link';
import { useAuth } from '../../../hooks/useAuth';
import Card from '../../../components/layout/Card';
import { FaCalendarAlt, FaFilePrescription, FaAmbulance } from 'react-icons/fa';
import { api, type Appointment, type UserProfile, type TestResult } from '../../../utils/api';

interface DashboardStats {
  totalAppointments: number;
  upcomingAppointments: number;
  recentMessages: number;
  notifications: number;
  name: string;
  dateOfBirth: string;
  bloodType: string;
  upcomingAppointment?: {
    id: string;
    dateTime: string;
    doctorName: string;
  };
  latestTestResult?: {
    date: string;
    url: string;
  };
}

export default function DashboardPage() {
  const { user: authUser } = useAuth();
  const [stats, setStats] = useState<DashboardStats>({
    totalAppointments: 0,
    upcomingAppointments: 0,
    recentMessages: 0,
    notifications: 0,
    name: '',
    dateOfBirth: '',
    bloodType: '',
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        if (!authUser?.id) return;

        // Fetch patient profile
        const profileData: UserProfile = await api.get(`/users/profile/${authUser.id}`);
        
        // Fetch patient appointments
        const appointmentsData: Appointment[] = await api.get(`/appointments/patient/${authUser.id}`);
        
        // Find upcoming appointment
        const now = new Date();
        const upcomingAppt = appointmentsData
          .filter(appt => new Date(appt.dateTime) > now && appt.status === 'APPROVED')
          .sort((a, b) => new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime())[0];

        // Fetch latest test result
        const testResults: TestResult[] = await api.get(`/test-results/patient/${authUser.id}`);
        const latestTest = testResults.length > 0 ? testResults[0] : null;
        
        setStats({
          totalAppointments: appointmentsData.length,
          upcomingAppointments: appointmentsData.filter(appt => appt.status === 'APPROVED').length,
          recentMessages: 0, // TODO: Implement messages
          notifications: 0, // TODO: Implement notifications
          name: profileData.name || '',
          dateOfBirth: profileData.dateOfBirth ? new Date(profileData.dateOfBirth).toLocaleDateString() : '',
          bloodType: profileData.bloodType || '',
          upcomingAppointment: upcomingAppt ? {
            id: upcomingAppt.id.toString(),
            dateTime: new Date(upcomingAppt.dateTime).toLocaleString(),
            doctorName: upcomingAppt.doctorName
          } : undefined,
          latestTestResult: latestTest ? {
            date: new Date(latestTest.date).toLocaleDateString(),
            url: latestTest.resultUrl
          } : undefined
        });
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [authUser?.id]);

  if (loading) {
    return (
      <ProtectedRouteApp>
        <div className="p-8 flex justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
        </div>
      </ProtectedRouteApp>
    );
  }

  return (
    <ProtectedRouteApp>
      <div className="p-8 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <h2 className="text-lg font-bold mb-2">Personal Information</h2>
            <div className="text-gray-700">
              <div><span className="font-semibold">Name:</span> {stats.name}</div>
              <div><span className="font-semibold">Date of Birth:</span> {stats.dateOfBirth}</div>
              <div><span className="font-semibold">Blood Type:</span> {stats.bloodType}</div>
            </div>
          </Card>
          <Card>
            <h2 className="text-lg font-bold mb-2">Upcoming Appointments</h2>
            <div className="text-gray-700">
              <div>
                <span className="font-semibold">Next Appointment:</span>{' '}
                {stats.upcomingAppointment ? (
                  <>
                    {stats.upcomingAppointment.dateTime}
                    <br />
                    <span className="text-sm text-gray-600">with Dr. {stats.upcomingAppointment.doctorName}</span>
                  </>
                ) : (
                  'No upcoming appointments'
                )}
              </div>
              <div className="mt-2">
                <span className="font-semibold">Total Appointments:</span> {stats.totalAppointments}
              </div>
            </div>
          </Card>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <div className="flex items-center gap-2 mb-2">
              <FaCalendarAlt className="text-blue-600" />
              <h3 className="font-bold">Appointments</h3>
            </div>
            <div className="text-2xl font-bold text-blue-600">{stats.totalAppointments}</div>
            <Link href="/patient/appointments" className="text-blue-600 hover:underline text-sm">
              View all appointments →
            </Link>
          </Card>
          
          <Card>
            <div className="flex items-center gap-2 mb-2">
              <FaFilePrescription className="text-green-600" />
              <h3 className="font-bold">Prescriptions</h3>
            </div>
            <div className="text-2xl font-bold text-green-600">0</div>
            <Link href="/patient/prescriptions" className="text-green-600 hover:underline text-sm">
              View prescriptions →
            </Link>
          </Card>
          
          <Card>
            <div className="flex items-center gap-2 mb-2">
              <FaAmbulance className="text-red-600" />
              <h3 className="font-bold">Emergency</h3>
            </div>
            <div className="text-2xl font-bold text-red-600">24/7</div>
            <Link href="/patient/emergency" className="text-red-600 hover:underline text-sm">
              Emergency contact →
            </Link>
          </Card>
        </div>
      </div>
    </ProtectedRouteApp>
  );
} 