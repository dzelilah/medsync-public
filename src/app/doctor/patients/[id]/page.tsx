import React from 'react';
import Link from 'next/link';

export default function DoctorPatientInfoPage() {
  // Mock patient data
  const patient = {
    name: 'John Doe',
    dateOfBirth: '01/01/1990',
    bloodType: 'O+',
    phone: '+123456789',
    email: 'john@example.com',
    jmbg: '1234567890123',
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-[#f4f8fc]">
      <div className="bg-white rounded-2xl shadow-xl p-10 w-full max-w-xl flex flex-col items-center">
        <h2 className="text-2xl font-bold text-blue-800 mb-6 text-center">Patient Information</h2>
        <div className="w-full flex flex-col gap-2 mb-8">
          <div><span className="font-bold">Name</span>: {patient.name}</div>
          <div><span className="font-bold">Date of Birth</span>: {patient.dateOfBirth}</div>
          <div><span className="font-bold">Blood Type</span>: {patient.bloodType}</div>
          <div><span className="font-bold">Phone</span>: {patient.phone}</div>
          <div><span className="font-bold">Email</span>: {patient.email}</div>
          <div><span className="font-bold">JMBG</span>: {patient.jmbg}</div>
        </div>
        <div className="w-full flex flex-col gap-4">
          <Link href={`/doctor/patients/${patient.jmbg}/medical-history`} passHref legacyBehavior>
            <button className="w-full flex items-center justify-between px-6 py-3 border-2 border-blue-600 rounded-full font-bold text-blue-700 text-lg hover:bg-blue-50 transition">
              Medical history <span className="ml-2 text-2xl">&rarr;</span>
            </button>
          </Link>
          <Link href={`/doctor/patients/${patient.jmbg}/appointments`} passHref legacyBehavior>
            <button className="w-full flex items-center justify-between px-6 py-3 border-2 border-blue-600 rounded-full font-bold text-blue-700 text-lg hover:bg-blue-50 transition">
              Visit history <span className="ml-2 text-2xl">&rarr;</span>
            </button>
          </Link>
          <Link href={`/doctor/patients/${patient.jmbg}/test-results`} passHref legacyBehavior>
            <button className="w-full flex items-center justify-between px-6 py-3 border-2 border-blue-600 rounded-full font-bold text-blue-700 text-lg hover:bg-blue-50 transition">
              Documents <span className="ml-2 text-2xl">&rarr;</span>
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
} 