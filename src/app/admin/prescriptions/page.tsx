"use client";

export const dynamic = "force-dynamic";

import Card from '../../../components/layout/Card';
import { FaFileMedical } from 'react-icons/fa';

export default function PrescriptionsPage() {
  return (
    <div className="p-8 flex flex-col gap-6">
      <Card>
        <div className="font-bold text-lg mb-4 flex items-center gap-2">
          <FaFileMedical className="text-blue-600" /> Prescriptions
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="bg-gray-100">
                <th className="px-4 py-2">Medication Name</th>
                <th className="px-4 py-2">Doctor Name</th>
                <th className="px-4 py-2">Date</th>
                <th className="px-4 py-2">Dosage</th>
                <th className="px-4 py-2">Usage</th>
                <th className="px-4 py-2">Number of days</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="border px-4 py-2">Medication 1</td>
                <td className="border px-4 py-2">Dr. John Doe</td>
                <td className="border px-4 py-2">01/01/2024</td>
                <td className="border px-4 py-2">2x</td>
                <td className="border px-4 py-2">After meal</td>
                <td className="border px-4 py-2">7</td>
              </tr>
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
} 