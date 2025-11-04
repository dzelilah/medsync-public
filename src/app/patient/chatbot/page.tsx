"use client";

import ProtectedRouteApp from '../../../components/ProtectedRouteApp';
import { useState, useRef, useEffect } from 'react';
import Card from '../../../components/layout/Card';
import { FaRobot, FaPaperPlane, FaUser, FaSpinner, FaExclamationTriangle, FaCheckCircle } from 'react-icons/fa';
import { api } from '../../../utils/api';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  timestamp: Date;
  type?: 'symptom-analysis' | 'general';
  analysis?: AIResponse;
}

interface AIResponse {
  specialist: string;
  reasoning: string;
  urgency: string;
  additionalNotes: string;
  error?: string;
}

function isAIResponse(data: any): data is AIResponse {
    return data && typeof data.specialist === 'string' && typeof data.reasoning === 'string';
}

export default function ChatbotPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: "Hi! I'm AskMedi, your AI health assistant. I can help you identify which medical specialist you should see based on your symptoms. Please describe your symptoms in detail.",
      sender: 'ai',
      timestamp: new Date(),
      type: 'general'
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const analyzeSymptoms = async (symptoms: string) => {
    try {
      const data = await api.post<AIResponse>('/chatbot/analyze-symptoms', { symptoms });
      return data;
    } catch (error) {
      console.error('Error analyzing symptoms:', error);
      return { error: 'Unable to analyze symptoms at this time. Please try again.' };
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputText,
      sender: 'user',
      timestamp: new Date(),
      type: 'symptom-analysis'
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsLoading(true);

    try {
      const analysis = await analyzeSymptoms(inputText);
      
      let aiResponse: Message;
      
      if (isAIResponse(analysis)) {
        const urgencyColor = analysis.urgency === 'immediate' ? 'text-red-600' : 
                           analysis.urgency === 'soon' ? 'text-orange-600' : 'text-green-600';
        
        const urgencyIcon = analysis.urgency === 'immediate' ? <FaExclamationTriangle className="text-red-600" /> :
                          analysis.urgency === 'soon' ? <FaExclamationTriangle className="text-orange-600" /> :
                          <FaCheckCircle className="text-green-600" />;

        aiResponse = {
          id: (Date.now() + 1).toString(),
          text: `Based on your symptoms, I recommend seeing a **${analysis.specialist}**.\n\n**Reasoning:** ${analysis.reasoning}\n\n**Urgency:** ${analysis.urgency}\n\n**Additional Notes:** ${analysis.additionalNotes}`,
          sender: 'ai',
          timestamp: new Date(),
          type: 'symptom-analysis',
          analysis: analysis
        };
      } else {
        aiResponse = {
          id: (Date.now() + 1).toString(),
          text: analysis.error || 'An unknown error occurred.',
          sender: 'ai',
          timestamp: new Date(),
          type: 'general'
        };
      }

      setMessages(prev => [...prev, aiResponse]);
    } catch (error) {
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: 'Sorry, I encountered an error while analyzing your symptoms. Please try again or consult with a healthcare provider.',
        sender: 'ai',
        timestamp: new Date(),
        type: 'general'
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const formatMessage = (message: Message) => {
    if (message.type === 'symptom-analysis' && message.analysis) {
      return (
        <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
          <div className="font-semibold text-lg text-blue-600 mb-2">
            Recommended Specialist: {message.analysis.specialist}
          </div>
          <div className="space-y-2 text-sm">
            <div>
              <span className="font-medium text-gray-700">Reasoning:</span>
              <p className="text-gray-600 mt-1">{message.analysis.reasoning}</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-medium text-gray-700">Urgency:</span>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                message.analysis.urgency === 'immediate' ? 'bg-red-100 text-red-800' :
                message.analysis.urgency === 'soon' ? 'bg-orange-100 text-orange-800' :
                'bg-green-100 text-green-800'
              }`}>
                {message.analysis.urgency.toUpperCase()}
              </span>
            </div>
            {message.analysis.additionalNotes && (
              <div>
                <span className="font-medium text-gray-700">Additional Notes:</span>
                <p className="text-gray-600 mt-1">{message.analysis.additionalNotes}</p>
              </div>
            )}
          </div>
        </div>
      );
    }
    
    return message.text;
  };

  return (
    <ProtectedRouteApp>
      <div className="p-8 flex flex-col gap-6 h-[80vh]">
        <Card className="flex-1 flex flex-col">
          <div className="font-bold text-lg p-4 border-b flex items-center gap-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-t-lg">
            <FaRobot /> AskMedi - AI Health Assistant
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
            {messages.map((message) => (
              <div key={message.id} className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`flex items-start gap-2 max-w-[80%] ${message.sender === 'user' ? 'flex-row-reverse' : ''}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-sm ${
                    message.sender === 'user' ? 'bg-blue-600' : 'bg-gray-600'
                  }`}>
                    {message.sender === 'user' ? <FaUser /> : <FaRobot />}
                  </div>
                  <div className={`${
                    message.sender === 'user' 
                      ? 'bg-blue-600 text-white rounded-2xl rounded-br-md' 
                      : 'bg-white text-gray-800 rounded-2xl rounded-bl-md shadow-sm'
                  } px-4 py-3`}>
                    {formatMessage(message)}
                  </div>
                </div>
              </div>
            ))}
            
            {isLoading && (
              <div className="flex justify-start">
                <div className="flex items-center gap-2 bg-white rounded-2xl rounded-bl-md shadow-sm px-4 py-3">
                  <FaRobot className="w-8 h-8 rounded-full bg-gray-600 text-white p-1" />
                  <div className="flex items-center gap-2">
                    <FaSpinner className="animate-spin text-blue-600" />
                    <span className="text-gray-600">Analyzing your symptoms...</span>
                  </div>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>
          
          <form onSubmit={handleSubmit} className="flex items-center gap-2 p-4 border-t bg-white rounded-b-lg">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Describe your symptoms in detail..."
              className="flex-1 border border-gray-300 rounded-full px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              disabled={isLoading}
            />
            <button
              type="submit"
              disabled={isLoading || !inputText.trim()}
              className="bg-blue-600 text-white px-6 py-3 rounded-full hover:bg-blue-700 transition flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? <FaSpinner className="animate-spin" /> : <FaPaperPlane />}
            </button>
          </form>
        </Card>
      </div>
    </ProtectedRouteApp>
  );
} 