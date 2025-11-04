"use client";
import ProtectedRouteApp from '../../../components/ProtectedRouteApp';
import { useState, useEffect } from 'react';
import { api, type User } from '../../../utils/api';

const SPECIALTIES = [
  "Dermatology",
  "Pediatrics",
  "Endocrinology",
  "Ginecology",
  "Cardiology",
  "Orthopedy",
  "Otorhinolaryngology",
  "Pulmology",
  "Urology",
  "Neurology",
  "Ophthalmology",
  "Neuropsychiatry",
  "General"
];

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editUser, setEditUser] = useState<User | null>(null);
  const [form, setForm] = useState({ name: '', email: '', role: 'PATIENT' as User['role'] });
  const [showCreate, setShowCreate] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [createForm, setCreateForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'PATIENT' as User['role'],
    dateOfBirth: '',
    phone: '',
    address: '',
    bloodType: '',
    allergies: '',
    jmbg: '',
    badgeNumber: '',
    specialty: ''
  });

  const fetchUsers = async () => {
    try {
      const data = await api.get<User[]>('/users');
      setUsers(data);
    } catch (error) {
      setError('Failed to load users');
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleEdit = (user: User) => {
    setEditUser(user);
    setForm({ name: user.name, email: user.email, role: user.role });
  };

  const handleDelete = async (id: number) => {
    try {
      await api.delete<void>(`/users/${id}`);
      fetchUsers();
    } catch (error) {
      alert('Failed to delete user');
      console.error('Error deleting user:', error);
    }
  };

  const handleSave = async () => {
    if (!editUser) return;
    try {
      await api.put<void>(`/users/${editUser.id}`, { ...editUser, ...form });
      setEditUser(null);
      fetchUsers();
    } catch (error) {
      alert('Failed to update user');
      console.error('Error updating user:', error);
    }
  };

  const handleCreate = async () => {
    try {
      await api.post<void>('/users', createForm);
      setShowCreate(false);
      setCreateForm({
        name: '', email: '', password: '', role: 'PATIENT',
        dateOfBirth: '', phone: '', address: '', bloodType: '',
        allergies: '', jmbg: '', badgeNumber: '', specialty: ''
      });
      fetchUsers();
    } catch (error) {
      alert('Failed to create user');
      console.error('Error creating user:', error);
    }
  };

  const filteredUsers = users.filter(user =>
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.role.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <ProtectedRouteApp>
        <div className="p-8 flex justify-center">
          Loading users...
        </div>
      </ProtectedRouteApp>
    );
  }

  if (error) {
    return (
      <ProtectedRouteApp>
        <div className="p-8 flex justify-center text-red-600">
          {error}
        </div>
      </ProtectedRouteApp>
    );
  }

  return (
    <ProtectedRouteApp>
      <div>
        <div className="flex items-center justify-between mb-6">
          <div className="font-bold text-2xl text-blue-900">Users Management</div>
          <button onClick={() => setShowCreate(true)} className="bg-green-600 text-white px-4 py-2 rounded font-semibold hover:bg-green-700 transition">Create User</button>
        </div>
        
        <div className="mb-4">
          <input
            type="text"
            placeholder="Search users..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="border px-3 py-2 rounded"
          />
        </div>

        <table className="min-w-full bg-white rounded shadow mb-8">
          <thead>
            <tr className="bg-gray-100">
              <th className="px-4 py-2">Name</th>
              <th className="px-4 py-2">Email</th>
              <th className="px-4 py-2">Role</th>
              <th className="px-4 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.map((user) => (
              <tr key={user.id} className="border-b">
                <td className="px-4 py-2">{user.name}</td>
                <td className="px-4 py-2">{user.email}</td>
                <td className="px-4 py-2">{user.role}</td>
                <td className="px-4 py-2 flex gap-2">
                  <button onClick={() => handleEdit(user)} className="bg-blue-500 text-white px-3 py-1 rounded text-xs">Edit</button>
                  <button onClick={() => handleDelete(user.id)} className="bg-red-500 text-white px-3 py-1 rounded text-xs">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Edit Modal */}
        {editUser && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
            <div className="bg-white p-8 rounded-lg w-full max-w-md">
              <h2 className="text-xl font-bold mb-4">Edit User</h2>
              <div className="mb-1">
                <label className="block mb-1">Name</label>
                <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="w-full border px-3 py-2 rounded" />
              </div>
              <div className="mb-1">
                <label className="block mb-1">Email</label>
                <input value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} className="w-full border px-3 py-2 rounded" />
              </div>
              <div className="mb-1">
                <label className="block mb-1">Role</label>
                <select value={form.role} onChange={e => setForm({ ...form, role: e.target.value as User['role'] })} className="w-full border px-3 py-2 rounded">
                  <option value="PATIENT">Patient</option>
                  <option value="DOCTOR">Doctor</option>
                  <option value="ADMIN">Admin</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 mt-4">
                <button onClick={() => setEditUser(null)} className="bg-gray-500 text-white px-4 py-2 rounded">Cancel</button>
                <button onClick={handleSave} className="bg-blue-600 text-white px-4 py-2 rounded">Save</button>
              </div>
            </div>
          </div>
        )}

        {/* Create Modal */}
        {showCreate && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
            <div className="bg-white p-8 rounded-lg w-full max-w-md">
              <h2 className="text-xl font-bold mb-4">Create User</h2>
              <div className="mb-2">
                <label className="block mb-1">Name</label>
                <input value={createForm.name} onChange={e => setCreateForm({ ...createForm, name: e.target.value })} className="w-full border px-3 py-2 rounded" />
              </div>
              <div className="mb-2">
                <label className="block mb-1">Email</label>
                <input value={createForm.email} onChange={e => setCreateForm({ ...createForm, email: e.target.value })} className="w-full border px-3 py-2 rounded" />
              </div>
              <div className="mb-2">
                <label className="block mb-1">Password</label>
                <input type="password" value={createForm.password} onChange={e => setCreateForm({ ...createForm, password: e.target.value })} className="w-full border px-3 py-2 rounded" />
              </div>
              <div className="mb-2">
                <label className="block mb-1">Role</label>
                <select value={createForm.role} onChange={e => setCreateForm({ ...createForm, role: e.target.value as User['role'] })} className="w-full border px-3 py-2 rounded">
                  <option value="PATIENT">Patient</option>
                  <option value="DOCTOR">Doctor</option>
                  <option value="ADMIN">Admin</option>
                </select>
              </div>
              <div className="mb-2">
                <label className="block mb-1">Date of Birth</label>
                <input type="date" value={createForm.dateOfBirth} onChange={e => setCreateForm({ ...createForm, dateOfBirth: e.target.value })} className="w-full border px-3 py-2 rounded" />
              </div>
              <div className="mb-2">
                <label className="block mb-1">Phone</label>
                <input value={createForm.phone} onChange={e => setCreateForm({ ...createForm, phone: e.target.value })} className="w-full border px-3 py-2 rounded" />
              </div>
              <div className="mb-2">
                <label className="block mb-1">Address</label>
                <input value={createForm.address} onChange={e => setCreateForm({ ...createForm, address: e.target.value })} className="w-full border px-3 py-2 rounded" />
              </div>
              <div className="mb-2">
                <label className="block mb-1">Blood Type</label>
                <input value={createForm.bloodType} onChange={e => setCreateForm({ ...createForm, bloodType: e.target.value })} className="w-full border px-3 py-2 rounded" />
              </div>
              <div className="mb-2">
                <label className="block mb-1">Allergies</label>
                <input value={createForm.allergies} onChange={e => setCreateForm({ ...createForm, allergies: e.target.value })} className="w-full border px-3 py-2 rounded" />
              </div>
              <div className="mb-2">
                <label className="block mb-1">JMBG</label>
                <input value={createForm.jmbg} onChange={e => setCreateForm({ ...createForm, jmbg: e.target.value })} className="w-full border px-3 py-2 rounded" />
              </div>
              <div className="mb-2">
                <label className="block mb-1">Badge Number</label>
                <input value={createForm.badgeNumber} onChange={e => setCreateForm({ ...createForm, badgeNumber: e.target.value })} className="w-full border px-3 py-2 rounded" />
              </div>
              <div className="mb-2">
                <label className="block mb-1">Specialty</label>
                <select value={createForm.specialty} onChange={e => setCreateForm({ ...createForm, specialty: e.target.value })} className="w-full border px-3 py-2 rounded">
                  <option value="">Select specialty</option>
                  {SPECIALTIES.map((specialty) => (
                    <option key={specialty} value={specialty}>{specialty}</option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end gap-2 mt-4">
                <button onClick={() => setShowCreate(false)} className="bg-gray-500 text-white px-4 py-2 rounded">Cancel</button>
                <button onClick={handleCreate} className="bg-green-600 text-white px-4 py-2 rounded">Create</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </ProtectedRouteApp>
  );
} 