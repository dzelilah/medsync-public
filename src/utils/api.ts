const API_BASE_URL = 'http://localhost:8081/api';

// Type definitions
export interface ApiError {
  message: string;
  status: number;
  details?: Record<string, unknown>;
}

export interface ApiResponse<T> {
  data: T;
  status: number;
  message?: string;
}

export interface User {
  id: number;
  email: string;
  role: string;
  name: string;
  dateOfBirth: string;
  bloodType: string | null;
  allergies: string | null;
  address: string;
  jmbg: string;
  phone: string;
  specialty?: string;
  badgeNumber?: string;
}

export interface Appointment {
  id: number;
  dateTime: string;
  status: string;
  description?: string;
  doctorName: string;
  patientName: string;
  reason?: string;
  specialty: string;
  patientId: number;
  doctorId: number;
}

export interface TestResult {
  id: number;
  date: string;
  resultUrl: string;
  patientId: number;
  doctorId: number;
  doctorName: string;
  type: string;
  result: string;
}

export interface UserProfile {
  id: number;
  name: string;
  email: string;
  dateOfBirth: string;
  bloodType: string;
  role: string;
}

export interface MedicalRecord {
  id: number;
  patientId: number;
  patientName: string;
  doctorId: number;
  doctorName: string;
  diagnosis: string;
  treatment: string;
  date: string;
  notes: string;
}

export interface Prescription {
  id: number;
  patientId: number;
  doctorId: number;
  doctor?: User;
  doctorName: string;
  medicationName: string;
  dosage: string;
  usage: string;
  numberOfDays: number;
  date: string;
}

export interface Vaccination {
  id: number;
  patientId: number;
  vaccineName: string;
  date: string;
}

export interface SurgeryHistory {
  id: number;
  patientId: number;
  doctorId: number;
  doctorName: string;
  surgeryName: string;
  date: string;
  reason: string;
  description: string;
}

export interface Condition {
  id: number;
  patientId: number;
  conditionName: string;
  duration: string;
  treatment: string;
  date: string;
}

export interface Message {
  id: number;
  senderId: number;
  receiverId: number;
  content: string;
  timestamp: string;
}

export interface SickLeaveRequest {
  id: number;
  patientId: number;
  doctorId: number;
  description: string;
  startDate: string;
  endDate: string;
  status: string;
}

interface RequestOptions extends RequestInit {
  token?: string;
}

async function handleResponse(response: Response) {
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'An error occurred' }));
    throw new Error(error.message || 'Request failed');
  }
  return response.json();
}

async function fetchApi(endpoint: string, options: RequestOptions = {}) {
  const token = localStorage.getItem('token');
  
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` }),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  return handleResponse(response);
}

// Convenience methods
export const api = {
  get: <T>(endpoint: string) => fetchApi(endpoint, { method: 'GET' }) as Promise<T>,
  post: <T>(endpoint: string, data: unknown) => fetchApi(endpoint, {
    method: 'POST',
    body: JSON.stringify(data),
  }) as Promise<T>,
  put: <T>(endpoint: string, data: unknown) => fetchApi(endpoint, {
    method: 'PUT',
    body: JSON.stringify(data),
  }) as Promise<T>,
  delete: <T>(endpoint: string) => fetchApi(endpoint, { method: 'DELETE' }) as Promise<T>,
}; 