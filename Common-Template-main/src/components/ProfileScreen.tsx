import React, { useState } from 'react';
import { User, CheckCircle2, Save } from 'lucide-react';
import { CitizenProfile, GenderOption } from '../types/scheme';

interface ProfileScreenProps {
  profile: CitizenProfile;
  onSaveProfile: (updated: CitizenProfile) => void;
  savedCount: number;
  compareCount: number;
}

const GENDER_OPTIONS: GenderOption[] = ['Male', 'Female', 'Other', 'Prefer not to say'];

export function ProfileScreen({
  profile,
  onSaveProfile,
  savedCount,
  compareCount,
}: ProfileScreenProps) {
  const [form, setForm] = useState<CitizenProfile>(profile);
  const [savedToast, setSavedToast] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile(form);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2500);
  };

  return (
    <div className="space-y-4">
      {/* Header Card */}
      <div className="bg-[#111111] text-white border border-[#D4AF37]/30 rounded-2xl p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37] flex items-center justify-center">
            <User className="w-5 h-5 text-[#D4AF37]" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white">
              {form.name.trim() ? form.name : 'Citizen Profile'}
            </h2>
            <p className="text-xs text-neutral-300">
              {savedCount} saved • {compareCount} comparing
            </p>
          </div>
        </div>
      </div>

      {/* Profile Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-neutral-200 bg-white p-4 space-y-3.5 shadow-sm"
      >
        <div>
          <label className="block text-xs font-semibold text-neutral-700 mb-1">Full Name</label>
          <input
            type="text"
            required
            placeholder="Enter your full name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-neutral-200 focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-neutral-700 mb-1">Age (Years)</label>
            <input
              type="number"
              min={0}
              max={120}
              required
              value={form.age}
              onChange={(e) => setForm({ ...form, age: Number(e.target.value) })}
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-neutral-200 focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-700 mb-1">Gender</label>
            <select
              value={form.gender}
              onChange={(e) => setForm({ ...form, gender: e.target.value as GenderOption })}
              className="w-full px-3 py-2.5 text-sm rounded-xl border border-neutral-200 bg-white focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
            >
              {GENDER_OPTIONS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-neutral-700 mb-1">Occupation</label>
          <input
            type="text"
            required
            placeholder="e.g. Farmer, Student, Small Business, Salaried"
            value={form.occupation}
            onChange={(e) => setForm({ ...form, occupation: e.target.value })}
            className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-neutral-200 focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-neutral-700 mb-1">
            Annual Household Income (₹)
          </label>
          <input
            type="number"
            min={0}
            step={1000}
            required
            value={form.annualIncome}
            onChange={(e) => setForm({ ...form, annualIncome: Number(e.target.value) })}
            className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-neutral-200 focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-neutral-700 mb-1">State</label>
            <input
              type="text"
              required
              placeholder="e.g. Tamil Nadu"
              value={form.state}
              onChange={(e) => setForm({ ...form, state: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-neutral-200 focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-700 mb-1">District</label>
            <input
              type="text"
              required
              placeholder="e.g. Coimbatore"
              value={form.district}
              onChange={(e) => setForm({ ...form, district: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-neutral-200 focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
            />
          </div>
        </div>

        <button
          type="submit"
          className="w-full py-3 px-4 rounded-xl bg-[#111111] text-[#D4AF37] font-bold text-sm flex items-center justify-center gap-2 hover:bg-neutral-900 active:scale-[0.99] transition"
        >
          <Save className="w-4 h-4" />
          Update Profile
        </button>

        {savedToast && (
          <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl py-2">
            <CheckCircle2 className="w-4 h-4" />
            Profile details updated!
          </div>
        )}
      </form>
    </div>
  );
}
