"use client";

import { useState, useEffect } from 'react';
import { useAuth } from '../../../hooks/useAuth';
import Card from '../../../components/layout/Card';
import { api, type User, type Appointment } from '../../../utils/api';

interface ScheduleSlot {
  time: string;
  name: string;
}

export default function DoctorDashboardPage() {
  const { user: authUser } = useAuth();
  const [doctor, setDoctor] = useState<User | null>(null);
  const [schedule, setSchedule] = useState<ScheduleSlot[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (!authUser?.id) return;

        // Fetch doctor info
        const doctorData = await api.get<User>(`/users/profile/${authUser.id}`);
        setDoctor(doctorData);
        
        // Fetch today's appointments using the new user-specific endpoint
        const appts = await api.get<Appointment[]>(`/appointments/doctor/${authUser.id}`);
        
        // Filter for today's appointments only
        const today = new Date();
        const todayAppts = appts.filter(appt => {
          const apptDate = new Date(appt.dateTime);
          return apptDate.toDateString() === today.toDateString();
        });

        // Convert appointments to schedule slots
        const slots = todayAppts.map(appt => ({
          time: new Date(appt.dateTime).toLocaleTimeString(),
          name: appt.patientName
        }));

        setSchedule(slots);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching data:', error);
        setLoading(false);
      }
    };

    fetchData();
  }, [authUser?.id]);

  if (loading) {
    return (
      <div className="p-8 flex justify-center">
        Loading dashboard...
      </div>
    );
  }

  if (!doctor) {
    return (
      <div className="p-8 flex justify-center text-red-600">
        Error loading doctor data
      </div>
    );
  }

  return (
    <div className="p-8 space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <h2 className="text-lg font-bold mb-2">Doctor Information</h2>
          <div className="text-gray-700">
            <div><span className="font-semibold">Name:</span> {doctor.name}</div>
            <div><span className="font-semibold">Specialty:</span> {doctor.specialty || 'Not specified'}</div>
            <div><span className="font-semibold">Email:</span> {doctor.email}</div>
            <div><span className="font-semibold">Badge Number:</span> {doctor.badgeNumber}</div>
          </div>
        </Card>
        <Card>
          <h2 className="text-lg font-bold mb-2">Today&apos;s Schedule</h2>
          <div className="grid grid-cols-2 gap-2">
            {schedule.map((slot, index) => (
              <div key={index} className={`p-2 rounded ${slot.name ? 'bg-blue-100 text-blue-800' : 'bg-gray-50 text-gray-500'}`}>
                <div className="font-semibold">{slot.time}</div>
                <div className="text-sm">{slot.name || 'Available'}</div>
              </div>
            ))}
          </div>
        </Card>
      </div>
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900">Welcome Back, Dr. {doctor.name || 'Doctor'}</h2>
        <p className="text-sm text-gray-600">Here&apos;s your daily schedule and patient overview</p>
      </div>
    </div>
  );
}