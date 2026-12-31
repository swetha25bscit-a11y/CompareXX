import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, ClipboardCheck } from 'lucide-react';

export interface PersonalComparisonInfo {
  fullName: string;
  age: string;
  gender: string;
  socialCategory: string;
  residenceType: string;
  employmentStatus: string;
  annualIncome: string;
  state: string;
  district: string;
}

interface PersonalInfoFormProps {
  initialData?: Partial<PersonalComparisonInfo>;
  onSubmitValid: (data: PersonalComparisonInfo) => void;
}

type FormErrors = Partial<Record<keyof PersonalComparisonInfo, string>>;

export function PersonalInfoForm({ initialData, onSubmitValid }: PersonalInfoFormProps) {
  const [form, setForm] = useState<PersonalComparisonInfo>({
    fullName: initialData?.fullName ?? '',
    age: initialData?.age ?? '',
    gender: initialData?.gender ?? '',
    socialCategory: initialData?.socialCategory ?? '',
    residenceType: initialData?.residenceType ?? '',
    employmentStatus: initialData?.employmentStatus ?? '',
    annualIncome: initialData?.annualIncome ?? '',
    state: initialData?.state ?? '',
    district: initialData?.district ?? '',
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState(false);

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (!form.fullName.trim()) next.fullName = 'Full name is required.';
    const ageNum = Number(form.age);
    if (!form.age.trim() || Number.isNaN(ageNum) || ageNum < 1 || ageNum > 120) {
      next.age = 'Enter a valid age between 1 and 120.';
    }
    if (!form.gender) next.gender = 'Please select your gender.';
    if (!form.socialCategory) next.socialCategory = 'Please select a category.';
    if (!form.residenceType) next.residenceType = 'Please select residence type.';
    if (!form.employmentStatus) next.employmentStatus = 'Please select employment status.';
    const incNum = Number(form.annualIncome);
    if (form.annualIncome.trim() === '' || Number.isNaN(incNum) || incNum < 0) {
      next.annualIncome = 'Enter a valid annual income (0 or more).';
    }
    if (!form.state.trim()) next.state = 'State is required.';
    if (!form.district.trim()) next.district = 'District is required.';
    return next;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length === 0) {
      setSubmitted(true);
      onSubmitValid(form);
    } else {
      setSubmitted(false);
    }
  };

  const errorCount = Object.keys(errors).length;

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-2xl border border-neutral-200 bg-white p-4 space-y-3.5 shadow-sm"
    >
      <div className="flex items-center gap-2 pb-1 border-b border-neutral-100">
        <ClipboardCheck className="w-4 h-4 text-[#D4AF37]" />
        <h3 className="text-sm font-bold text-neutral-900">
          Scheme Comparison Personal Info
        </h3>
      </div>

      {errorCount > 0 && (
        <div className="flex items-start gap-2 rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-700">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>Please fill in all {errorCount} required field(s) highlighted below.</span>
        </div>
      )}

      {/* Full Name */}
      <div>
        <label className="block text-xs font-semibold text-neutral-700 mb-1">
          Full Name <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={form.fullName}
          onChange={(e) => setForm({ ...form, fullName: e.target.value })}
          placeholder="Enter your full name"
          className={`w-full px-3.5 py-2.5 text-sm rounded-xl border focus:outline-none focus:ring-2 focus:ring-[#D4AF37] ${
            errors.fullName ? 'border-red-400 bg-red-50/40' : 'border-neutral-200'
          }`}
        />
        {errors.fullName && <p className="text-[11px] text-red-600 mt-1">{errors.fullName}</p>}
      </div>

      {/* Age & Gender */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-neutral-700 mb-1">
            Age <span className="text-red-500">*</span>
          </label>
          <input
            type="number"
            value={form.age}
            onChange={(e) => setForm({ ...form, age: e.target.value })}
            placeholder="e.g. 28"
            className={`w-full px-3.5 py-2.5 text-sm rounded-xl border focus:outline-none focus:ring-2 focus:ring-[#D4AF37] ${
              errors.age ? 'border-red-400 bg-red-50/40' : 'border-neutral-200'
            }`}
          />
          {errors.age && <p className="text-[11px] text-red-600 mt-1">{errors.age}</p>}
        </div>

        <div>
          <label className="block text-xs font-semibold text-neutral-700 mb-1">
            Gender <span className="text-red-500">*</span>
          </label>
          <select
            value={form.gender}
            onChange={(e) => setForm({ ...form, gender: e.target.value })}
            className={`w-full px-3 py-2.5 text-sm rounded-xl border bg-white focus:outline-none focus:ring-2 focus:ring-[#D4AF37] ${
              errors.gender ? 'border-red-400 bg-red-50/40' : 'border-neutral-200'
            }`}
          >
            <option value="">Select</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>
          {errors.gender && <p className="text-[11px] text-red-600 mt-1">{errors.gender}</p>}
        </div>
      </div>

      {/* Social Category & Residence */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-neutral-700 mb-1">
            Category <span className="text-red-500">*</span>
          </label>
          <select
            value={form.socialCategory}
            onChange={(e) => setForm({ ...form, socialCategory: e.target.value })}
            className={`w-full px-3 py-2.5 text-sm rounded-xl border bg-white focus:outline-none focus:ring-2 focus:ring-[#D4AF37] ${
              errors.socialCategory ? 'border-red-400 bg-red-50/40' : 'border-neutral-200'
            }`}
          >
            <option value="">Select</option>
            <option value="General">General</option>
            <option value="OBC">OBC</option>
            <option value="SC">SC</option>
            <option value="ST">ST</option>
            <option value="EWS">EWS</option>
          </select>
          {errors.socialCategory && (
            <p className="text-[11px] text-red-600 mt-1">{errors.socialCategory}</p>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold text-neutral-700 mb-1">
            Area <span className="text-red-500">*</span>
          </label>
          <select
            value={form.residenceType}
            onChange={(e) => setForm({ ...form, residenceType: e.target.value })}
            className={`w-full px-3 py-2.5 text-sm rounded-xl border bg-white focus:outline-none focus:ring-2 focus:ring-[#D4AF37] ${
              errors.residenceType ? 'border-red-400 bg-red-50/40' : 'border-neutral-200'
            }`}
          >
            <option value="">Select</option>
            <option value="Urban">Urban</option>
            <option value="Rural">Rural</option>
          </select>
          {errors.residenceType && (
            <p className="text-[11px] text-red-600 mt-1">{errors.residenceType}</p>
          )}
        </div>
      </div>

      {/* Employment Status */}
      <div>
        <label className="block text-xs font-semibold text-neutral-700 mb-1">
          Employment Status <span className="text-red-500">*</span>
        </label>
        <select
          value={form.employmentStatus}
          onChange={(e) => setForm({ ...form, employmentStatus: e.target.value })}
          className={`w-full px-3 py-2.5 text-sm rounded-xl border bg-white focus:outline-none focus:ring-2 focus:ring-[#D4AF37] ${
            errors.employmentStatus ? 'border-red-400 bg-red-50/40' : 'border-neutral-200'
          }`}
        >
          <option value="">Select employment status</option>
          <option value="Farmer">Farmer</option>
          <option value="Student">Student</option>
          <option value="Self-Employed">Self-Employed / Business</option>
          <option value="Employed">Salaried / Employed</option>
          <option value="Unemployed">Unemployed</option>
          <option value="Retired">Retired / Senior Citizen</option>
        </select>
        {errors.employmentStatus && (
          <p className="text-[11px] text-red-600 mt-1">{errors.employmentStatus}</p>
        )}
      </div>

      {/* Annual Income */}
      <div>
        <label className="block text-xs font-semibold text-neutral-700 mb-1">
          Annual Household Income (₹) <span className="text-red-500">*</span>
        </label>
        <input
          type="number"
          value={form.annualIncome}
          onChange={(e) => setForm({ ...form, annualIncome: e.target.value })}
          placeholder="e.g. 180000"
          className={`w-full px-3.5 py-2.5 text-sm rounded-xl border focus:outline-none focus:ring-2 focus:ring-[#D4AF37] ${
            errors.annualIncome ? 'border-red-400 bg-red-50/40' : 'border-neutral-200'
          }`}
        />
        {errors.annualIncome && (
          <p className="text-[11px] text-red-600 mt-1">{errors.annualIncome}</p>
        )}
      </div>

      {/* State & District */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-neutral-700 mb-1">
            State <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={form.state}
            onChange={(e) => setForm({ ...form, state: e.target.value })}
            placeholder="e.g. Tamil Nadu"
            className={`w-full px-3.5 py-2.5 text-sm rounded-xl border focus:outline-none focus:ring-2 focus:ring-[#D4AF37] ${
              errors.state ? 'border-red-400 bg-red-50/40' : 'border-neutral-200'
            }`}
          />
          {errors.state && <p className="text-[11px] text-red-600 mt-1">{errors.state}</p>}
        </div>

        <div>
          <label className="block text-xs font-semibold text-neutral-700 mb-1">
            District <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={form.district}
            onChange={(e) => setForm({ ...form, district: e.target.value })}
            placeholder="e.g. Coimbatore"
            className={`w-full px-3.5 py-2.5 text-sm rounded-xl border focus:outline-none focus:ring-2 focus:ring-[#D4AF37] ${
              errors.district ? 'border-red-400 bg-red-50/40' : 'border-neutral-200'
            }`}
          />
          {errors.district && <p className="text-[11px] text-red-600 mt-1">{errors.district}</p>}
        </div>
      </div>

      <button
        type="submit"
        className="w-full py-3 px-4 rounded-xl bg-[#111111] text-[#D4AF37] font-bold text-sm hover:bg-neutral-900 active:scale-[0.99] transition"
      >
        Save &amp; Use for Comparison
      </button>

      {submitted && errorCount === 0 && (
        <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl py-2">
          <CheckCircle2 className="w-4 h-4" />
          Details validated and ready for scheme comparison!
        </div>
      )}
    </form>
  );
}
