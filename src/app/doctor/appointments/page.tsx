"use client";
import { enUS } from "date-fns/locale/en-US";
import { useState, useEffect } from "react";
import { Calendar, dateFnsLocalizer, Views } from "react-big-calendar";
import { format } from "date-fns/format";
import { parse } from "date-fns/parse";
import { startOfWeek } from "date-fns/startOfWeek";
import { getDay } from "date-fns/getDay";
import { addMonths } from "date-fns/addMonths"; 
import { isBefore } from "date-fns/isBefore";
import { isAfter } from "date-fns/isAfter";
import "react-big-calendar/lib/css/react-big-calendar.css";
import { useAuth } from "../../../hooks/useAuth";
import { api } from "../../../utils/api";

const locales = {
  "en-US": enUS,
};
const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek,
  getDay,
  locales,
});

interface Appointment {
  id: number;
  patientId: number;
  patientName: string;
  doctorId: number;
  doctorName: string;
  dateTime: string;
  status: string;
  description: string;
}

interface CalendarEvent {
  id: string;
  title: string;
  start: Date;
  end: Date;
  resource?: Appointment;
}

export default function DoctorAppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentDate, setCurrentDate] = useState(new Date());
  const { user } = useAuth();
  const doctorId = user?.id;

  useEffect(() => {
    const fetchAppointments = async () => {
      if (!doctorId) return;
      try {
        const data = await api.get<Appointment[]>(`/appointments/doctor/${doctorId}`);
        setAppointments(data);
      } catch (error) {
        console.error("Error fetching appointments:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchAppointments();
  }, [doctorId]);

  // Approve/Deny handlers
  const handleApprove = async (id: number) => {
    try {
      await api.put(`/appointments/${id}/approve`, {});
      setAppointments(appts => appts.map(a => a.id === id ? { ...a, status: 'APPROVED' } : a));
    } catch (error) {
      console.error("Error approving appointment:", error);
    }
  };
  
  const handleDeny = async (id: number) => {
    try {
      await api.put(`/appointments/${id}/reject`, {});
      setAppointments(appts => appts.map(a => a.id === id ? { ...a, status: 'REJECTED' } : a));
    } catch (error) {
      console.error("Error rejecting appointment:", error);
    }
  };

  // Map only approved appointments to calendar events
  const events: CalendarEvent[] = appointments.filter(a => a.status === 'APPROVED').map((appt) => {
    const dateTime = new Date(appt.dateTime);
    const start = dateTime;
    // Assume 1 hour duration for now
    const end = new Date(start.getTime() + 60 * 60 * 1000);
    return {
      id: appt.id.toString(),
      title: `${appt.patientName} (${appt.description})`,
      start,
      end,
      resource: appt,
    };
  });

  // Limit navigation to 3 months before/after
  const minDate = addMonths(new Date(), -3);
  const maxDate = addMonths(new Date(), 3);

  const handleNavigate = (date: Date) => {
    if (isBefore(date, minDate)) {
      setCurrentDate(minDate);
    } else if (isAfter(date, maxDate)) {
      setCurrentDate(maxDate);
    } else {
      setCurrentDate(date);
    }
  };

  if (loading) {
    return <div>Loading appointments...</div>;
  }

  return (
    <div className="bg-white rounded-2xl shadow-xl p-8 max-w-6xl mx-auto">
      <h2 className="text-2xl font-bold text-center mb-6 text-blue-800">Appointments</h2>
      {/* Pending requests */}
      <div className="mb-8">
        <h3 className="text-lg font-semibold mb-2 text-blue-700">Pending Appointment Requests</h3>
        <table className="w-full">
          <thead>
            <tr className="bg-gray-100">
              <th className="px-4 py-2">Patient</th>
              <th className="px-4 py-2">Date</th>
              <th className="px-4 py-2">Time</th>
              <th className="px-4 py-2">Specialization</th>
              <th className="px-4 py-2">Status</th>
              <th className="px-4 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {appointments.filter(a => a.status === 'PENDING').map(appt => (
              <tr key={appt.id} className="border-b">
                <td className="px-4 py-2">{appt.patientName}</td>
                <td className="px-4 py-2">{new Date(appt.dateTime).toLocaleDateString()}</td>
                <td className="px-4 py-2">{new Date(appt.dateTime).toLocaleTimeString()}</td>
                <td className="px-4 py-2">{appt.description}</td>
                <td className="px-4 py-2">{appt.status}</td>
                <td className="px-4 py-2 flex gap-2">
                  <button onClick={() => handleApprove(appt.id)} className="bg-green-600 text-white px-3 py-1 rounded text-xs">Approve</button>
                  <button onClick={() => handleDeny(appt.id)} className="bg-red-500 text-white px-3 py-1 rounded text-xs">Deny</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {appointments.filter(a => a.status === 'PENDING').length === 0 && (
          <div className="text-gray-500 text-center">No pending requests.</div>
        )}
      </div>
      {/* Calendar for approved appointments */}
      <Calendar
        localizer={localizer}
        events={events}
        startAccessor="start"
        endAccessor="end"
        style={{ height: 600, borderRadius: "1.5rem", background: "#f8fafc" }}
        date={currentDate}
        onNavigate={handleNavigate}
        min={minDate}
        max={maxDate}
        views={[Views.MONTH]}
        popup
        eventPropGetter={() => ({ style: { backgroundColor: "#3b82f6", color: "white", borderRadius: "0.5rem", border: "none" } })}
        toolbar={true}
      />
    </div>
  );
} 