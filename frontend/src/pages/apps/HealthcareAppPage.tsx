import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { HeartPulse } from 'lucide-react';
import { ApiError, apiRequest, formatINR } from '../../api/client';
import { useApp } from '../../context/AppContext';

interface HealthRecord {
  id: number;
  recordType: string;
  title: string;
  status: string;
  data: Record<string, any>;
}

export const HealthcareAppPage: React.FC = () => {
  const { targetEnv, showToast } = useApp();
  const [records, setRecords] = useState<HealthRecord[]>([]);
  const [specialtyFilter, setSpecialtyFilter] = useState('ALL');
  const [selectedDoctor, setSelectedDoctor] = useState<HealthRecord | null>(null);
  const [selectedSlot, setSelectedSlot] = useState('10:00 AM');
  const [apptDate, setApptDate] = useState('2026-12-20');
  const [patientName, setPatientName] = useState('Arjun Kulkarni (Fictional)');
  const [patientPhone, setPatientPhone] = useState('+91 98450 22001');
  const [patientAge, setPatientAge] = useState('31');

  const loadData = useCallback(async () => {
    try {
      const res = await apiRequest<{ records: HealthRecord[] }>('/playground/apps/healthcare');
      setRecords(res.records || []);
      const firstDoc = (res.records || []).find((r) => r.recordType === 'doctor');
      if (firstDoc) setSelectedDoctor((prev) => prev || firstDoc);
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to load clinic data.', 'error');
    }
  }, [showToast]);

  useEffect(() => {
    void loadData();
  }, [loadData, targetEnv]);

  const doctors = records
    .filter((r) => r.recordType === 'doctor')
    .filter((d) => specialtyFilter === 'ALL' || d.data.specialty === specialtyFilter);
  const patients = records.filter((r) => r.recordType === 'patient');
  const appointments = records.filter((r) => r.recordType === 'appointment');

  const registerFictionalPatient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientName.trim()) return;
    try {
      await apiRequest('/playground/apps/healthcare', {
        method: 'POST',
        body: JSON.stringify({
          recordType: 'patient',
          title: `Fictional Patient: ${patientName.trim()}`,
          status: 'Active',
          data: {
            patientId: `PAT-${targetEnv}-${Math.floor(10 + Math.random() * 89)}`,
            name: patientName.trim(),
            age: Number(patientAge || 30),
            phone: patientPhone,
            bloodGroup: 'B+',
            notes: 'Fictional demo patient record',
          },
        }),
      });
      showToast('Fictional patient registered.', 'success');
      await loadData();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Registration failed.', 'error');
    }
  };

  const bookAppointment = async () => {
    if (!selectedDoctor) return;
    try {
      await apiRequest('/playground/apps/healthcare', {
        method: 'POST',
        body: JSON.stringify({
          recordType: 'appointment',
          title: `${selectedDoctor.data.name} — ${patientName}`,
          status: 'Booked',
          data: {
            apptNo: `APT-${targetEnv}-${Math.floor(100 + Math.random() * 899)}`,
            doctorName: selectedDoctor.data.name,
            specialty: selectedDoctor.data.specialty,
            patientName,
            date: apptDate,
            slot: selectedSlot,
            feeINR: selectedDoctor.data.feeINR,
          },
        }),
      });
      showToast(`Appointment booked with ${selectedDoctor.data.name} at ${selectedSlot}`, 'success');
      await loadData();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Booking failed.', 'error');
    }
  };

  const cancelAppointment = async (id: number) => {
    try {
      await apiRequest(`/playground/apps/healthcare/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ status: 'Cancelled' }),
      });
      await loadData();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Cancel failed.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-teal-200 bg-teal-50 p-4 text-xs text-teal-900">
        <strong>Practice Sandbox Disclaimer:</strong> All doctors, patients, and medical records shown below are strictly
        fictional QA test records created for software automation practice.
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div>
          <span className="rounded-full bg-teal-100 px-2.5 py-0.5 text-xs font-bold text-teal-800">
            Fictional Clinic Portal • {targetEnv}
          </span>
          <h1 className="mt-2 text-2xl font-bold text-slate-900">Healthcare Practice Application</h1>
        </div>
        <Link to="/apps" className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700">
          All Apps
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Doctor Directory */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <HeartPulse className="h-4 w-4 text-teal-600" /> Doctor Directory
            </h2>
            <select
              value={specialtyFilter}
              onChange={(e) => setSpecialtyFilter(e.target.value)}
              data-testid="health-specialty-filter"
              className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
            >
              <option value="ALL">All Specialties</option>
              <option value="General Medicine">General Medicine</option>
              <option value="Orthopedics">Orthopedics</option>
            </select>
          </div>

          <div className="space-y-3">
            {doctors.map((doc) => (
              <div
                key={doc.id}
                className={`rounded-xl border p-3.5 ${
                  selectedDoctor?.id === doc.id ? 'border-teal-500 bg-teal-50/40' : 'border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-bold text-slate-900">{doc.data.name}</p>
                  <span className="text-xs font-bold text-slate-800">{formatINR(doc.data.feeINR)}</span>
                </div>
                <p className="text-xs text-slate-500">
                  {doc.data.specialty} • {doc.data.hospital}
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {(doc.data.slots || []).map((slot: string) => (
                    <button
                      key={slot}
                      type="button"
                      data-testid={`health-slot-${doc.id}-${slot.replace(/\s+/g, '')}`}
                      onClick={() => {
                        setSelectedDoctor(doc);
                        setSelectedSlot(slot);
                      }}
                      className={`rounded px-2.5 py-1 text-[11px] font-semibold ${
                        selectedDoctor?.id === doc.id && selectedSlot === slot
                          ? 'bg-teal-600 text-white'
                          : 'border border-slate-300 bg-white text-slate-700'
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <input
              type="date"
              value={apptDate}
              onChange={(e) => setApptDate(e.target.value)}
              data-testid="health-appt-date"
              className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
            <button
              type="button"
              data-testid="health-book-btn"
              onClick={bookAppointment}
              className="rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700"
            >
              Book Slot ({selectedSlot})
            </button>
          </div>
        </div>

        {/* Fictional Patient Registration */}
        <div className="space-y-4">
          <form onSubmit={registerFictionalPatient} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
            <h2 className="text-base font-bold text-slate-900">Register Fictional Patient</h2>
            <input
              type="text"
              value={patientName}
              onChange={(e) => setPatientName(e.target.value)}
              placeholder="Fictional Patient Name"
              data-testid="health-patient-name"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="number"
                value={patientAge}
                onChange={(e) => setPatientAge(e.target.value)}
                placeholder="Age"
                data-testid="health-patient-age"
                className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
              <input
                type="tel"
                value={patientPhone}
                onChange={(e) => setPatientPhone(e.target.value)}
                placeholder="+91 Phone"
                data-testid="health-patient-phone"
                className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <button
              type="submit"
              data-testid="health-patient-submit"
              className="w-full rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white"
            >
              Save Fictional Patient
            </button>
          </form>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="text-sm font-bold text-slate-900">Registered Fictional Patients ({patients.length})</h3>
            <ul className="mt-2 divide-y divide-slate-100 text-xs">
              {patients.map((p) => (
                <li key={p.id} className="py-1.5">
                  <strong>{p.data.patientId}</strong> — {p.data.name} (Age {p.data.age})
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Appointments */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-base font-bold text-slate-900">Appointments & Visit History ({appointments.length})</h2>
        {appointments.length === 0 ? (
          <p className="mt-2 text-xs text-slate-500">No appointments booked yet.</p>
        ) : (
          <ul data-testid="health-appt-list" className="mt-3 divide-y divide-slate-200 text-xs">
            {appointments.map((a) => (
              <li key={a.id} className="flex items-center justify-between py-2.5">
                <div>
                  <p className="font-bold text-slate-900">
                    {a.data.apptNo} — {a.title}
                  </p>
                  <p className="text-slate-500">
                    {a.data.date} at {a.data.slot} • Fee {formatINR(a.data.feeINR)} • <strong>{a.status}</strong>
                  </p>
                </div>
                {a.status !== 'Cancelled' && (
                  <button
                    type="button"
                    data-testid={`health-cancel-${a.id}`}
                    onClick={() => cancelAppointment(a.id)}
                    className="rounded border border-rose-300 px-2.5 py-1 font-semibold text-rose-700"
                  >
                    Cancel
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

