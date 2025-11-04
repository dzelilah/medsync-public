"use client";

import { useState, useEffect } from 'react';
import ProtectedRouteApp from '../../../components/ProtectedRouteApp';
import { useAuth } from '../../../hooks/useAuth';
import { api, type Condition } from '../../../utils/api';

export default function ConditionsPage() {
  const { user: authUser } = useAuth();
  const [conditions, setConditions] = useState<Condition[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchConditions = async () => {
      try {
        if (!authUser?.id) return;
        const data = await api.get<Condition[]>(`/conditions/patient/${authUser.id}`);
        setConditions(data);
      } catch (error) {
        console.error('Error fetching conditions:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchConditions();
  }, [authUser?.id]);

  if (loading) {
    return (
      <ProtectedRouteApp>
        <div className="p-8 flex justify-center">
          Loading conditions...
        </div>
      </ProtectedRouteApp>
    );
  }

  return (
    <ProtectedRouteApp>
      <div className="p-8">
        <div className="rounded-full bg-blue-200 px-6 py-2 w-fit font-bold text-blue-900 text-lg mb-4">Past Conditions</div>
        <div className="bg-white rounded-2xl shadow p-4">
          {conditions.length > 0 ? (
            conditions.map((condition) => (
              <div key={condition.id} className="border-b last:border-b-0 py-4">
                <div className="font-semibold">Condition Name</div>
                <div>{condition.conditionName}</div>
                <div className="font-semibold mt-2">Duration</div>
                <div>{condition.duration}</div>
                <div className="font-semibold mt-2">Treatment</div>
                <div>{condition.treatment}</div>
                <div className="font-semibold mt-2">Date</div>
                <div>{new Date(condition.date).toLocaleDateString()}</div>
              </div>
            ))
          ) : (
            <div className="text-center py-8 text-gray-500">
              No conditions found
            </div>
          )}
        </div>
      </div>
    </ProtectedRouteApp>
  );
} 