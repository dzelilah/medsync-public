"use client";

import { useState, useEffect, useRef } from 'react';
import VideoConsultation from './VideoConsultation';
import { useAuth } from '../contexts/AuthContext';
import stompService from '../utils/socket';
import { api } from '../utils/api';
import { IMessage } from '@stomp/stompjs';

interface Message {
  id?: string; // ID might be assigned by backend
  senderId: string;
  receiverId: string;
  content: string;
  timestamp: string;
  type: 'TEXT' | 'IMAGE' | 'FILE';
}

interface ChatProps {
  receiverId: string;
  receiverName: string;
  receiverType: 'doctor' | 'patient';
  isStompConnected: boolean;
}

export default function Chat({ receiverId, receiverName, receiverType, isStompConnected }: ChatProps) {
  const { token, user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isVideoCall, setIsVideoCall] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [typingTimeout, setTypingTimeout] = useState<NodeJS.Timeout | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Check if we're on the client side
  useEffect(() => {
    setIsClient(true);
  }, []);

  // Connect to WebSocket when component mounts
  useEffect(() => {
    if (!isClient || !token || !user) return;

    const connectAndSubscribe = async () => {
      try {
        await stompService.connect(token);
        
        // Private subscription for messages from the specific user
        stompService.subscribe(`/user/${user.id}/queue/messages`, (message: IMessage) => {
          const receivedMessage: Message = JSON.parse(message.body);
          if (receivedMessage.senderId === receiverId) {
            setMessages((prev) => [...prev, receivedMessage]);
          }
        });

      } catch (error) {
        console.error('Failed to connect to STOMP:', error);
      }
    };

    connectAndSubscribe();

    // Disconnect when component unmounts or user changes
    return () => {
      stompService.disconnect();
    };
  }, [receiverId, token, user, isClient]);

  // Fetch existing messages
  useEffect(() => {
    if (!isClient || !token || !user) return;

    const fetchMessages = async () => {
      try {
        // The backend DTO sends numbers, but our Message interface wants strings.
        const data = await api.get<any[]>(`/messages/between?senderId=${user.id}&receiverId=${receiverId}`);
        const formattedMessages: Message[] = data.map(m => ({
            ...m,
            id: m.id?.toString(),
            senderId: m.senderId?.toString(),
            receiverId: m.receiverId?.toString(),
        }));
        setMessages(formattedMessages);
      } catch (error) {
        console.error('Error fetching messages:', error);
      }
    };

    fetchMessages();
  }, [receiverId, token, isClient, user]);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Handle typing status
  const handleTyping = () => {
    if (typingTimeout) {
      clearTimeout(typingTimeout);
    }
    // Typing status not implemented in this STOMP setup yet
  };

  const sendMessage = () => {
    if (!newMessage.trim() || !user) return;
    
    const messageToSend: Message = {
      senderId: user.id.toString(),
      receiverId: receiverId,
      content: newMessage,
      timestamp: new Date().toISOString(),
      type: 'TEXT',
    };

    try {
      stompService.sendMessage('/app/chat', messageToSend);
      
      // Optimistically update the UI
      setMessages((prev) => [...prev, messageToSend]);
      setNewMessage('');
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  if (!isClient || !user) {
    return (
      <div className="flex flex-col h-full">
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-xl font-semibold">{receiverName}</h2>
        </div>
        <div className="flex-1 flex items-center justify-center">
          <div className="text-gray-500">Loading chat...</div>
        </div>
      </div>
    );
  }

  if (isVideoCall) {
    return (
      <VideoConsultation
        receiverId={receiverId}
        receiverName={receiverName}
        receiverType={receiverType}
        onEndCall={() => setIsVideoCall(false)}
      />
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between p-4 border-b">
        <h2 className="text-xl font-semibold">{receiverName}</h2>
        <button
          onClick={() => setIsVideoCall(true)}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Start Video Call
        </button>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${
              message.senderId === receiverId ? 'justify-start' : 'justify-end'
            }`}
          >
            <div
              className={`max-w-[70%] rounded-lg p-3 ${
                message.senderId === receiverId
                  ? 'bg-gray-100'
                  : 'bg-blue-600 text-white'
              }`}
            >
              <p>{message.content}</p>
              <p className="text-xs mt-1 opacity-70">
                {new Date(message.timestamp).toLocaleTimeString()}
              </p>
            </div>
          </div>
        ))}
        
        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-gray-100 rounded-lg p-3">
              <p className="text-sm text-gray-500 italic">
                {receiverName} is typing...
              </p>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>
      
      <div className="p-4 border-t">
        <div className="flex gap-2">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => {
              setNewMessage(e.target.value);
              handleTyping();
            }}
            onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
            placeholder="Type a message..."
            className="flex-1 p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            disabled={!isStompConnected}
          />
          <button
            onClick={sendMessage}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-400"
            disabled={!isStompConnected}
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
} 