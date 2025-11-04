"use client";
import { useState, useEffect } from 'react';
import ProtectedRouteApp from '../../../components/ProtectedRouteApp';
import Card from '../../../components/layout/Card';
import { FaUser, FaEnvelope, FaPhone, FaIdCard } from 'react-icons/fa';
import { api, type User } from '../../../utils/api';
import { useAuth } from '../../../hooks/useAuth';

export default function ProfilePage() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const { user: authUser } = useAuth();

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        if (authUser?.id) {
          const userData = await api.get<User>(`/users/profile?id=${authUser.id}`);
          setUser(userData);
        }
      } catch (error) {
        console.error('Error fetching user data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [authUser?.id]);

  if (loading) {
    return (
      <ProtectedRouteApp>
        <div className="p-8 flex justify-center">
          Loading profile...
        </div>
      </ProtectedRouteApp>
    );
  }

  if (!user) {
    return (
      <ProtectedRouteApp>
        <div className="p-8 flex justify-center text-red-600">
          Error loading profile data
        </div>
      </ProtectedRouteApp>
    );
  }

  return (
    <ProtectedRouteApp>
      <div className="p-8 flex flex-col gap-6">
        <Card>
          <div className="flex items-center gap-4">
            <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center">
              <FaUser className="w-12 h-12 text-blue-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-blue-900">{user.name}</h1>
              <p className="text-blue-600">{user.role}</p>
            </div>
          </div>
        </Card>

        <Card>
          <h2 className="text-xl font-semibold text-blue-900 mb-4">Personal Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center gap-3">
              <FaEnvelope className="w-5 h-5 text-blue-600" />
              <div>
                <p className="text-sm text-gray-600">Email</p>
                <p className="font-medium">{user.email}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <FaPhone className="w-5 h-5 text-blue-600" />
              <div>
                <p className="text-sm text-gray-600">Phone</p>
                <p className="font-medium">{user.phone}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <FaIdCard className="w-5 h-5 text-blue-600" />
              <div>
                <p className="text-sm text-gray-600">JMBG</p>
                <p className="font-medium">{user.jmbg}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <FaIdCard className="w-5 h-5 text-blue-600" />
              <div>
                <p className="text-sm text-gray-600">Address</p>
                <p className="font-medium">{user.address}</p>
              </div>
            </div>
          </div>
        </Card>

        <Card>
          <h2 className="text-xl font-semibold text-blue-900 mb-4">Medical Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-600">Blood Type</p>
              <p className="font-medium">{user.bloodType || 'Not specified'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Allergies</p>
              <p className="font-medium">{user.allergies || 'None'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Date of Birth</p>
              <p className="font-medium">{new Date(user.dateOfBirth).toLocaleDateString()}</p>
            </div>
          </div>
        </Card>
      </div>
    </ProtectedRouteApp>
  );
} 