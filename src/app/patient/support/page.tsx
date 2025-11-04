"use client";

import ProtectedRouteApp from '../../../components/ProtectedRouteApp';

export const dynamic = "force-dynamic";

//import Card from '../../components/layout/Card';
import { FaEnvelope, FaPhone, FaClock, FaExclamationCircle } from 'react-icons/fa';

export default function SupportPage() {
  return (
    <ProtectedRouteApp>
      <div className="flex flex-col gap-6 p-8">
        <div className="rounded-full bg-blue-700 text-white font-bold text-lg px-8 py-2 w-fit mb-2 shadow">Contact Us !</div>
        <div className="bg-blue-100 text-blue-900 rounded-xl px-8 py-4 font-semibold max-w-3xl mb-4 shadow">
          If you need any form of assistance or if you are experiencing trouble navigating through the page feel free to contact us:
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl">
          <div className="bg-white rounded-xl shadow flex flex-col items-start p-6 gap-2">
            <div className="flex items-center gap-2 mb-1">
              <FaEnvelope className="text-blue-600" size={28} />
              <span className="font-semibold text-lg">Email</span>
            </div>
            <div className="text-gray-900 text-base">support@medsync.com<br />info@medsync.com</div>
          </div>
          <div className="bg-white rounded-xl shadow flex flex-col items-start p-6 gap-2">
            <div className="flex items-center gap-2 mb-1">
              <FaPhone className="text-blue-600" size={28} />
              <span className="font-semibold text-lg">Phone</span>
            </div>
            <div className="text-gray-900 text-base">+387 00 000 000<br />+387 11 111 111</div>
          </div>
          <div className="bg-white rounded-xl shadow flex flex-col items-start p-6 gap-2">
            <div className="flex items-center gap-2 mb-1">
              <FaClock className="text-blue-600" size={28} />
              <span className="font-semibold text-lg">Working Hours</span>
            </div>
            <div className="text-gray-900 text-base">Monday - Friday:<br />07:00 - 22:00</div>
          </div>
          <div className="bg-white rounded-xl shadow flex flex-col items-start p-6 gap-2">
            <div className="flex items-center gap-2 mb-1">
              <FaExclamationCircle className="text-blue-600" size={28} />
              <span className="font-semibold text-lg">Emergency</span>
            </div>
            <div className="text-gray-900 text-base">In the case of emergency please contact us on:<br /><span className="font-bold text-blue-700">1001</span></div>
          </div>
        </div>
      </div>
    </ProtectedRouteApp>
  );
} 