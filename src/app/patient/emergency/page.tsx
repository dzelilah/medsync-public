import Image from 'next/image';

export default function EmergencyPage() {
  return (
    <div className="flex flex-col gap-6 items-center">
      <div className="bg-white rounded-lg shadow p-8 w-full max-w-lg flex flex-col items-center">
        <div className="flex items-center gap-3 mb-4">
          <Image src="/assets/ICON_EMERGENCY.png" alt="Emergency" width={40} height={40} className="h-10 w-10" />
          <span className="text-2xl font-bold text-red-600">Emergency Data</span>
        </div>
        <div className="w-full">
          <div className="mb-2">
            <span className="font-semibold">Full Name:</span> John Doe
          </div>
          <div className="mb-2">
            <span className="font-semibold">Allergies:</span> None
          </div>
          <div className="mb-2">
            <span className="font-semibold">Blood Type:</span> O+
          </div>
          <div className="mb-2">
            <span className="font-semibold">Conditions:</span>
            <ul className="list-disc ml-6 text-sm">
              <li>Hypertension</li>
              <li>Asthma</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
} 