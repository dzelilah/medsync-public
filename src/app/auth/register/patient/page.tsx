"use client";
import React, { useState } from "react";
import Image from 'next/image';
import { useRouter } from 'next/navigation';

export default function RegisterPatientPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    surname: "",
    dateOfBirth: "",
    bloodType: "",
    allergies: "",
    address: "",
    jmbg: "",
    phoneNumber: "",
    email: "",
    password: ""
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const validate = () => {
    if (Object.values(form).some((v) => !v)) return "All fields are required.";
    if (!/^\d{13}$/.test(form.jmbg)) return "JMBG must be exactly 13 digits.";
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email)) return "Invalid email format.";
    if (form.password.length < 6) return "Password must be at least 6 characters.";
    return "";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess(false);
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("http://localhost:8081/api/patients/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      if (res.ok) {
        setSuccess(true);
        setForm({
          name: "",
          surname: "",
          dateOfBirth: "",
          bloodType: "",
          allergies: "",
          address: "",
          jmbg: "",
          phoneNumber: "",
          email: "",
          password: ""
        });
      } else {
        const msg = await res.text();
        setError(msg || "Registration failed. Try again.");
      }
    } catch {
      setError("Registration failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-[420px] bg-[#a7cff7] rounded-[40px] shadow-2xl p-8 flex flex-col items-center border-8 border-white">
      <Image src="/assets/logo.png" alt="MEDSYNC Logo" width={80} height={80} className="mb-2" />
      <h1 className="text-2xl font-bold text-[#205081] mb-6 mt-2 text-center tracking-wide">REGISTER AS PATIENT</h1>
      <form className="w-full flex flex-col gap-3" onSubmit={handleSubmit}>
        <div className="flex gap-2">
          <input name="name" value={form.name} onChange={handleChange} placeholder="Name" className="w-1/2 px-5 py-3 rounded-full bg-[#e3f0fb] border-none focus:ring-2 focus:ring-blue-400 text-[#205081] font-semibold placeholder-[#7da4c7] text-lg shadow" />
          <input name="surname" value={form.surname} onChange={handleChange} placeholder="Surname" className="w-1/2 px-5 py-3 rounded-full bg-[#e3f0fb] border-none focus:ring-2 focus:ring-blue-400 text-[#205081] font-semibold placeholder-[#7da4c7] text-lg shadow" />
        </div>
        <input name="dateOfBirth" type="date" value={form.dateOfBirth} onChange={handleChange} placeholder="Date of Birth" className="w-full px-5 py-3 rounded-full bg-[#e3f0fb] border-none focus:ring-2 focus:ring-blue-400 text-[#205081] font-semibold placeholder-[#7da4c7] text-lg shadow" />
        <input name="bloodType" value={form.bloodType} onChange={handleChange} placeholder="Blood Type" className="w-full px-5 py-3 rounded-full bg-[#e3f0fb] border-none focus:ring-2 focus:ring-blue-400 text-[#205081] font-semibold placeholder-[#7da4c7] text-lg shadow" />
        <input name="allergies" value={form.allergies} onChange={handleChange} placeholder="Allergies" className="w-full px-5 py-3 rounded-full bg-[#e3f0fb] border-none focus:ring-2 focus:ring-blue-400 text-[#205081] font-semibold placeholder-[#7da4c7] text-lg shadow" />
        <input name="address" value={form.address} onChange={handleChange} placeholder="Address" className="w-full px-5 py-3 rounded-full bg-[#e3f0fb] border-none focus:ring-2 focus:ring-blue-400 text-[#205081] font-semibold placeholder-[#7da4c7] text-lg shadow" />
        <input name="jmbg" value={form.jmbg} onChange={handleChange} placeholder="JMBG (13 digits)" className="w-full px-5 py-3 rounded-full bg-[#e3f0fb] border-none focus:ring-2 focus:ring-blue-400 text-[#205081] font-semibold placeholder-[#7da4c7] text-lg shadow" />
        <input name="phoneNumber" value={form.phoneNumber} onChange={handleChange} placeholder="Phone Number" className="w-full px-5 py-3 rounded-full bg-[#e3f0fb] border-none focus:ring-2 focus:ring-blue-400 text-[#205081] font-semibold placeholder-[#7da4c7] text-lg shadow" />
        <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="Email" className="w-full px-5 py-3 rounded-full bg-[#e3f0fb] border-none focus:ring-2 focus:ring-blue-400 text-[#205081] font-semibold placeholder-[#7da4c7] text-lg shadow" />
        <input name="password" type="password" value={form.password} onChange={handleChange} placeholder="Password" className="w-full px-5 py-3 rounded-full bg-[#e3f0fb] border-none focus:ring-2 focus:ring-blue-400 text-[#205081] font-semibold placeholder-[#7da4c7] text-lg shadow" />
        {error && <div className="text-red-600 text-sm text-center font-semibold">{error}</div>}
        {success && <div className="text-green-600 text-sm text-center font-semibold">Registration successful! You can now log in.</div>}
        <button type="submit" className="w-full bg-[#205081] text-white py-3 rounded-full font-bold shadow hover:bg-[#183a5a] transition text-lg mt-2 tracking-wide" disabled={loading}>{loading ? "Registering..." : "REGISTER"}</button>
      </form>
      <div className="w-full text-center mt-8 text-[#205081]">
        <span className="font-medium">Already have an account?</span>
        <button type="button" onClick={() => router.push('/login')} className="ml-2 px-6 py-2 rounded-full font-bold text-base transition bg-[#e3f0fb] text-[#205081] hover:bg-[#b6d6f7]">LOGIN</button>
      </div>
    </div>
  );
} 