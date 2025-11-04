"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../../hooks/useAuth';
import Image from 'next/image';

type UserRole = 'PATIENT' | 'DOCTOR' | 'ADMIN';

const roleConfig = {
  PATIENT: {
    label: "JMBG",
    placeholder: "Enter your JMBG",
    type: "text",
  },
  DOCTOR: {
    label: "Badge Number",
    placeholder: "Enter your badge number",
    type: "text",
  },
  ADMIN: {
    label: "Email",
    placeholder: "Enter your email",
    type: "email",
  },
};

export default function LoginPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState<UserRole>('PATIENT');
  const router = useRouter();
  const { login } = useAuth();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier || !password) {
      setError("Please enter your credentials.");
      return;
    }
    setLoading(true);
    setError('');
    
    try {
      await login({
        identifier,
        password,
        role: selectedRole,
      });
      
      // Redirect based on role after successful login
      switch (selectedRole) {
        case 'ADMIN':
          router.push('/admin/dashboard');
          break;
        case 'DOCTOR':
          router.push('/doctor/dashboard');
          break;
        case 'PATIENT':
          router.push('/patient/dashboard');
          break;
        default:
          router.push('/'); // Fallback
      }
    } catch (error) {
      console.error('Login error:', error);
      setError('Invalid credentials. Please try again.');
    } finally {
      setLoading(false);
    }
  };
  
  const currentConfig = roleConfig[selectedRole];

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8 flex flex-col items-center border">
        <Image src="/assets/logo.png" alt="MEDSYNC Logo" width={80} height={80} className="mb-4" />
        <h1 className="text-2xl font-bold text-gray-800 mb-4">Welcome to MedSync</h1>
        
        <div className="w-full flex justify-center border-b mb-6">
          {(['PATIENT', 'DOCTOR', 'ADMIN'] as UserRole[]).map((role) => (
            <button
              key={role}
              onClick={() => {
                setSelectedRole(role);
                setIdentifier('');
                setPassword('');
                setError('');
              }}
              className={`px-4 py-2 text-sm font-semibold transition-colors duration-300 ${
                selectedRole === role
                  ? 'border-b-2 border-blue-500 text-blue-600'
                  : 'text-gray-500 hover:text-blue-500'
              }`}
            >
              {role.charAt(0) + role.slice(1).toLowerCase()}
            </button>
          ))}
        </div>

        <form className="w-full flex flex-col gap-4" onSubmit={handleLogin}>
          <div>
            <label htmlFor="identifier" className="text-sm font-medium text-gray-700">{currentConfig.label}</label>
            <input
              id="identifier"
              name="identifier"
              type={currentConfig.type}
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder={currentConfig.placeholder}
              className="mt-1 w-full px-4 py-3 rounded-lg bg-gray-50 border border-gray-300 focus:ring-2 focus:ring-blue-400 focus:border-transparent text-gray-800"
              required
            />
          </div>
          <div>
            <label htmlFor="password" className="text-sm font-medium text-gray-700">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="mt-1 w-full px-4 py-3 rounded-lg bg-gray-50 border border-gray-300 focus:ring-2 focus:ring-blue-400 focus:border-transparent text-gray-800"
              required
            />
          </div>
          
          {error && <div className="text-red-600 text-sm text-center font-semibold mt-2">{error}</div>}
          
          <button 
            type="submit" 
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-bold shadow-md hover:bg-blue-700 transition duration-300 disabled:bg-blue-300" 
            disabled={loading}
          >
            {loading ? "Signing In..." : "Sign In"}
          </button>
        </form>
        
        <div className="w-full text-center mt-6 text-sm">
          <span className="text-gray-600">Don&apos;t have an account?</span>
          <button type="button" onClick={() => router.push('/auth/register/patient')} className="ml-2 font-semibold text-blue-600 hover:underline">Sign up as Patient</button>
          <span className="text-gray-400 mx-2">|</span>
          <button type="button" onClick={() => router.push('/auth/register/doctor')} className="font-semibold text-blue-600 hover:underline">Sign up as Doctor</button>
        </div>
      </div>
    </div>
  );
} 