"use client";

import { useState, useEffect } from 'react';
import { useAuth } from '../../../contexts/AuthContext';
import { api, type User } from '../../../utils/api';
import Image from 'next/image';
import dynamic from 'next/dynamic';
import stompService from '../../../utils/socket';

// Dynamically import Chat component to prevent SSR issues
const DynamicChat = dynamic(() => import('../../../components/Chat'), {
  ssr: false,
  loading: () => (
    <div className="flex-1 flex items-center justify-center">
      <div className="text-gray-500">Loading chat...</div>
    </div>
  ),
});

interface ChatHistory {
  patientId: string;
  patientName: string;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
}

export default function DoctorMessagingPage() {
  const { user, token } = useAuth();
  const [patients, setPatients] = useState<User[]>([]);
  const [chatHistory, setChatHistory] = useState<ChatHistory[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isClient, setIsClient] = useState(false);
  const [isStompConnected, setIsStompConnected] = useState(false);

  // Check if we're on the client side
  useEffect(() => {
    setIsClient(true);
  }, []);

  // Establish STOMP connection
  useEffect(() => {
    if (!token || !isClient) return;

    stompService.connect(token)
      .then(() => {
        setIsStompConnected(true);
      })
      .catch((err: Error) => console.error("Stomp Connection Error", err));
    
    return () => {
      stompService.disconnect();
      setIsStompConnected(false);
    };
  }, [token, isClient]);

  // Fetch patients and chat history
  useEffect(() => {
    if (!isClient || !token || !user) return;

    const fetchData = async () => {
      try {
        const [patientsData, historyData] = await Promise.all([
          api.get<User[]>('/users/patients'),
          api.get<ChatHistory[]>(`/messages/doctor/history?doctorId=${user.id}`)
        ]);
        
        setPatients(patientsData);
        setChatHistory(historyData);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [token, isClient, user]);

  if (!isClient) {
    return (
      <div className="flex h-[600px] bg-white rounded-lg shadow overflow-hidden">
        <div className="flex-1 flex items-center justify-center">
          <div className="text-gray-500">Loading messaging...</div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex h-[600px] bg-white rounded-lg shadow overflow-hidden">
        <div className="flex-1 flex items-center justify-center">
          <div className="text-gray-500">Loading...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-[600px] bg-white rounded-lg shadow overflow-hidden">
      {/* Sidebar with patients and chat history */}
      <aside className="w-80 border-r bg-gray-50 flex flex-col">
        <div className="flex items-center gap-2 p-4 border-b">
          <Image src="/assets/ICON_MESSAGING.png" alt="Messaging" width={24} height={24} className="h-6 w-6" />
          <span className="font-bold text-lg">Messages</span>
        </div>
        
        {/* Chat History Section */}
        <div className="flex-1 overflow-y-auto">
          <div className="p-3 border-b bg-blue-50">
            <h3 className="font-semibold text-sm text-blue-800">Recent Conversations</h3>
          </div>
          
          {chatHistory.length > 0 ? (
            chatHistory.map((chat) => (
              <div
                key={chat.patientId}
                onClick={() => {
                  const patient = patients.find(p => p.id.toString() === chat.patientId);
                  if (patient) setSelectedPatient(patient);
                }}
                className={`px-4 py-3 border-b hover:bg-blue-50 cursor-pointer flex flex-col ${
                  selectedPatient?.id.toString() === chat.patientId ? 'bg-blue-50' : ''
                }`}
              >
                <div className="flex justify-between items-start">
                  <span className="font-semibold text-sm">{chat.patientName}</span>
                  {chat.unreadCount > 0 && (
                    <span className="bg-red-500 text-white text-xs rounded-full px-2 py-1">
                      {chat.unreadCount}
                    </span>
                  )}
                </div>
                <span className="text-xs text-gray-500 truncate">{chat.lastMessage}</span>
                <span className="text-xs text-gray-400">{new Date(chat.lastMessageTime).toLocaleDateString()}</span>
              </div>
            ))
          ) : (
            <div className="p-4 text-center text-gray-500 text-sm">
              No previous conversations
            </div>
          )}
          
          {/* Available Patients Section */}
          <div className="p-3 border-b bg-green-50">
            <h3 className="font-semibold text-sm text-green-800">Start New Conversation</h3>
          </div>
          
          {patients.map((patient) => {
            const hasHistory = chatHistory.some(chat => chat.patientId === patient.id.toString());
            if (hasHistory) return null; // Skip if already in chat history
            
            return (
              <div
                key={patient.id}
                onClick={() => setSelectedPatient(patient)}
                className={`px-4 py-3 border-b hover:bg-green-50 cursor-pointer flex flex-col ${
                  selectedPatient?.id === patient.id ? 'bg-green-50' : ''
                }`}
              >
                <span className="font-semibold text-sm">{patient.name}</span>
                <span className="text-xs text-gray-500">{patient.email}</span>
                <span className="text-xs text-green-600">Click to start chat</span>
              </div>
            );
          })}
        </div>
      </aside>

      {/* Chat Window */}
      <div className="flex-1 flex flex-col">
        {selectedPatient ? (
          <DynamicChat
            receiverId={selectedPatient.id.toString()}
            receiverName={selectedPatient.name}
            receiverType="patient"
            isStompConnected={isStompConnected}
          />
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-500">
            <div className="text-center">
              <Image src="/assets/ICON_MESSAGING.png" alt="Messaging" width={48} height={48} className="mx-auto mb-4 opacity-50" />
              <p className="text-lg font-medium">Select a patient to start chatting</p>
              <p className="text-sm">Choose from your recent conversations or start a new one</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
} 