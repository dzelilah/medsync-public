"use client";

import ProtectedRouteApp from '../../../components/ProtectedRouteApp';
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../hooks/useAuth';
import Card from '../../../components/layout/Card';
import { FaCalendarAlt, FaUserMd, FaClock } from 'react-icons/fa';
import { api, type Appointment } from '../../../utils/api';

const SPECIALTIES = [
  'General Medicine',
  'Cardiology',
  'Dermatology',
  'Neurology',
  'Orthopedics',
  'Pediatrics',
  'Psychiatry',
  'Surgery'
];

export default function AppointmentsPage() {
  const { user: authUser } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [doctors, setDoctors] = useState<any[]>([]);
  
  // New appointment form state
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [doctorId, setDoctorId] = useState('');
  const [description, setDescription] = useState('');
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [bookingSuccess, setBookingSuccess] = useState(false);

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        if (!authUser?.id) {
          setError('User not authenticated');
          return;
        }

        const [appointmentsData, doctorsData] = await Promise.all([
          api.get<Appointment[]>(`/appointments/patient/${authUser.id}`),
          api.get<any[]>(`/users/doctors`)
        ]);

        setAppointments(appointmentsData);
        setDoctors(doctorsData);
        setError(null);
      } catch (error) {
        console.error('Error fetching data:', error);
        setError('Failed to load data. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchInitialData();
  }, [authUser?.id]);

  const handleBookAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    setBookingError(null);
    setBookingSuccess(false);

    try {
      if (!authUser?.id) {
        setBookingError('User not authenticated');
        return;
      }

      const dateTime = new Date(`${date}T${time}`);
      
      if (dateTime < new Date()) {
        setBookingError('Please select a future date and time');
        return;
      }

      const appointmentData = {
        patientId: authUser.id,
        doctorId: parseInt(doctorId, 10),
        dateTime: dateTime.toISOString(),
        description,
        status: 'PENDING'
      };

      await api.post<void>('/appointments', appointmentData);

      // Refresh appointments list
      const updatedAppointments = await api.get<Appointment[]>(`/appointments/patient/${authUser.id}`);
      setAppointments(updatedAppointments);

      // Reset form
      setDate('');
      setTime('');
      setDoctorId('');
      setDescription('');
      setBookingSuccess(true);
    } catch (error) {
      console.error('Error booking appointment:', error);
      setBookingError('Failed to book appointment. Please try again.');
    }
  };

  if (loading) {
    return (
      <ProtectedRouteApp>
        <div className="p-8">
          <div className="flex justify-center items-center min-h-[400px]">
            <div className="animate-pulse text-blue-600">Loading appointments...</div>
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

  return (
    <ProtectedRouteApp>
      <div className="p-8 space-y-6">
        {/* My Appointments */}
        <Card>
          <div className="flex items-center gap-2 mb-6">
            <FaCalendarAlt className="text-blue-600 text-xl" />
            <h2 className="text-xl font-bold text-blue-900">My Appointments</h2>
          </div>
          
          {appointments.length > 0 ? (
            <div className="space-y-4">
              {appointments.map((appointment) => (
                <div 
                  key={appointment.id} 
                  className="p-4 rounded-lg border border-gray-200 hover:border-blue-200 transition-colors"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="font-semibold text-lg">
                        Dr. {appointment.doctorName} - {appointment.specialty}
                      </div>
                      <div className="text-gray-600 mt-1">
                        <FaClock className="inline-block mr-2" />
                        {new Date(appointment.dateTime).toLocaleString()}
                      </div>
                      {appointment.reason && (
                        <div className="text-gray-600 mt-2">{appointment.reason}</div>
                      )}
                    </div>
                    <div className={`px-3 py-1 rounded-full text-sm font-medium
                      ${appointment.status === 'APPROVED' ? 'bg-green-100 text-green-800' :
                        appointment.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'}`}
                    >
                      {appointment.status}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center text-gray-500 py-8">
              No appointments found
            </div>
          )}
        </Card>

        {/* Book New Appointment */}
        <Card>
          <div className="flex items-center gap-2 mb-6">
            <FaUserMd className="text-blue-600 text-xl" />
            <h2 className="text-xl font-bold text-blue-900">Book New Appointment</h2>
          </div>

          <form onSubmit={handleBookAppointment} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Date
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Time
                </label>
                <input
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Doctor
                </label>
                <select
                  value={doctorId}
                  onChange={(e) => setDoctorId(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                >
                  <option value="">Select a doctor</option>
                  {doctors.map((doc) => (
                    <option key={doc.id} value={doc.id}>{doc.name} - {doc.specialty}</option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Reason for Visit
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  rows={4}
                  required
                />
              </div>
            </div>

            {bookingError && (
              <div className="text-red-600 text-center p-2 bg-red-50 rounded-lg">
                {bookingError}
              </div>
            )}

            {bookingSuccess && (
              <div className="text-green-600 text-center p-2 bg-green-50 rounded-lg">
                Appointment booked successfully!
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              >
                Book Appointment
              </button>
            </div>
          </form>
        </Card>
      </div>
    </ProtectedRouteApp>
  );
} 