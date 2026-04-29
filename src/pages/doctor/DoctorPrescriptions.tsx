import React, { useState, useEffect, useRef } from 'react';
import { DoctorLayout } from '../../components/DoctorLayout';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import {
  Search,
  User,
  Plus,
  Trash2,
  FileText,
  Printer,
  ChevronRight,
  Save,
  CheckCircle,
  AlertCircle,
  Download,
  Pill,
  Stethoscope,
  Calendar,
} from 'lucide-react';

interface Patient {
  id: string;
  name: string;
  phone: string | null;
  date_of_birth: string | null;
  age?: number;
  lastVisit?: string;
}

const MOCK_PATIENTS: Patient[] = [
  { id: 'mock_1', name: 'أحمد علي', age: 35, phone: '0123456789', date_of_birth: null, lastVisit: '2026-04-01' },
  { id: 'mock_2', name: 'سارة محمود', age: 28, phone: '0123456780', date_of_birth: null, lastVisit: '2026-03-25' },
  { id: 'mock_3', name: 'محمد حسن', age: 42, phone: '0123456781', date_of_birth: null, lastVisit: '2026-04-05' },
];

const MOCK_PRESCRIPTIONS: Record<string, Prescription[]> = {
  mock_1: [
    {
      id: 'rx_1',
      patient_id: 'mock_1',
      diagnosis: 'التهاب الحلق',
      medications: [{ name: 'أموكسيسيلين', dosage: '500mg', frequency: 'مرتين يومياً', duration: '7', instructions: 'بعد الأكل' }],
      notes: null,
      created_at: '2026-04-01T10:00:00Z',
    },
    {
      id: 'rx_2',
      patient_id: 'mock_1',
      diagnosis: 'حساسية',
      medications: [{ name: 'كلاريتين', dosage: '10mg', frequency: 'مرة يومياً', duration: '14', instructions: '' }],
      notes: 'تجنب مسببات الحساسية',
      created_at: '2026-03-15T09:00:00Z',
    },
  ],
  mock_2: [],
  mock_3: [],
};

interface Medication {
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions: string;
}

interface Prescription {
  id: string;
  patient_id: string;
  diagnosis: string;
  medications: Medication[];
  notes: string | null;
  created_at: string;
}

const FREQUENCY_OPTIONS = [
  { value: 'مرة يومياً', label: 'مرة يومياً' },
  { value: 'مرتين يومياً', label: 'مرتين يومياً' },
  { value: 'ثلاث مرات يومياً', label: 'ثلاث مرات يومياً' },
  { value: 'أربع مرات يومياً', label: 'أربع مرات يومياً' },
  { value: 'كل 8 ساعات', label: 'كل 8 ساعات' },
  { value: 'كل 12 ساعة', label: 'كل 12 ساعة' },
  { value: 'عند الحاجة', label: 'عند الحاجة' },
];

const emptyMedication = (): Medication => ({
  name: '',
  dosage: '',
  frequency: 'مرة يومياً',
  duration: '',
  instructions: '',
});

const calculateAge = (dob: string | null): string => {
  if (!dob) return '';
  const today = new Date();
  const birth = new Date(dob);
  let age = today.getFullYear() - birth.getFullYear();
  if (
    today.getMonth() < birth.getMonth() ||
    (today.getMonth() === birth.getMonth() && today.getDate() < birth.getDate())
  ) age--;
  return `${age} سنة`;
};

export const DoctorPrescriptions: React.FC = () => {
  const { user } = useAuth();
  const printRef = useRef<HTMLDivElement>(null);

  const [patients, setPatients] = useState<Patient[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredPatients, setFilteredPatients] = useState<Patient[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);

  const [diagnosis, setDiagnosis] = useState('');
  const [medications, setMedications] = useState<Medication[]>([emptyMedication()]);
  const [notes, setNotes] = useState('');

  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [loadingPatients, setLoadingPatients] = useState(true);
  const [loadingPrescriptions, setLoadingPrescriptions] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const [doctorInfo, setDoctorInfo] = useState<{ name: string; specialty: string; license: string }>({
    name: '', specialty: '', license: '',
  });

  useEffect(() => {
    fetchPatients();
    fetchDoctorInfo();
  }, [user]);

  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredPatients(patients);
    } else {
      const q = searchQuery.toLowerCase();
      setFilteredPatients(patients.filter((p) => p.name.toLowerCase().includes(q) || (p.phone || '').includes(q)));
    }
  }, [searchQuery, patients]);

  const fetchDoctorInfo = async () => {
    if (!user) return;
    const { data } = await supabase
      .from('doctor_profiles')
      .select('specialty, license_number, users(name)')
      .eq('user_id', user.id)
      .maybeSingle();
    if (data) {
      setDoctorInfo({
        name: (data.users as any)?.name || user.name || '',
        specialty: data.specialty || '',
        license: data.license_number || '',
      });
    }
  };

  const fetchPatients = async () => {
    if (!user) return;
    setLoadingPatients(true);
    try {
      const { data: appts } = await supabase
        .from('appointments')
        .select('patient_id, users!appointments_patient_id_fkey(id, name, phone, date_of_birth)')
        .eq('doctor_id', user.id);

      if (appts) {
        const seen = new Set<string>();
        const unique: Patient[] = [];
        for (const a of appts) {
          const u = a.users as any;
          if (u && !seen.has(u.id)) {
            seen.add(u.id);
            unique.push({ id: u.id, name: u.name, phone: u.phone, date_of_birth: u.date_of_birth });
          }
        }
        setPatients(unique);
        setFilteredPatients(unique);
      } else {
        setPatients([]);
        setFilteredPatients([]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingPatients(false);
    }
  };

  const fetchPrescriptions = async (patientId: string) => {
    setLoadingPrescriptions(true);
    try {
      const { data } = await supabase
        .from('prescriptions')
        .select('*')
        .eq('patient_id', patientId)
        .eq('doctor_id', user?.id)
        .order('created_at', { ascending: false });
      setPrescriptions((data || []).map((p: any) => ({
        ...p,
        medications: typeof p.medications === 'string' ? JSON.parse(p.medications) : p.medications || [],
      })));
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingPrescriptions(false);
    }
  };

  const handleSelectPatient = (patient: Patient) => {
    setSelectedPatient(patient);
    setDiagnosis('');
    setMedications([emptyMedication()]);
    setNotes('');
    fetchPrescriptions(patient.id);
  };

  const addMedication = () => setMedications((prev) => [...prev, emptyMedication()]);

  const removeMedication = (index: number) =>
    setMedications((prev) => prev.filter((_, i) => i !== index));

  const updateMedication = (index: number, field: keyof Medication, value: string) =>
    setMedications((prev) => prev.map((m, i) => (i === index ? { ...m, [field]: value } : m)));

  const showToast = (type: 'success' | 'error', message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3500);
  };

  const handleSave = async () => {
    if (!user || !selectedPatient) return;
    if (selectedPatient.id.startsWith('mock_')) { showToast('error', 'هذا مريض تجريبي - لا يمكن الحفظ'); return; }
    if (!diagnosis.trim()) { showToast('error', 'يرجى إدخال التشخيص'); return; }
    const validMeds = medications.filter((m) => m.name.trim());
    if (validMeds.length === 0) { showToast('error', 'يرجى إضافة دواء واحد على الأقل'); return; }

    setSaving(true);
    try {
      const { error } = await supabase.from('prescriptions').insert({
        patient_id: selectedPatient.id,
        doctor_id: user.id,
        diagnosis: diagnosis.trim(),
        medications: validMeds,
        notes: notes.trim() || null,
      });
      if (error) throw error;
      showToast('success', 'تم حفظ الروشتة بنجاح');
      setDiagnosis('');
      setMedications([emptyMedication()]);
      setNotes('');
      fetchPrescriptions(selectedPatient.id);
    } catch (err) {
      console.error(err);
      showToast('error', 'حدث خطأ أثناء الحفظ');
    } finally {
      setSaving(false);
    }
  };

  const handlePrint = (prescription?: Prescription) => {
    const meds = prescription ? prescription.medications : medications.filter((m) => m.name.trim());
    const diag = prescription ? prescription.diagnosis : diagnosis;
    const notesVal = prescription ? prescription.notes || '' : notes;
    const date = prescription ? prescription.created_at : new Date().toISOString();
    const patientName = selectedPatient?.name || '';
    const patientAge = calculateAge(selectedPatient?.date_of_birth || null);

    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html dir="rtl" lang="ar">
      <head>
        <meta charset="UTF-8" />
        <title>روشتة طبية - د. ${doctorInfo.name}</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { font-family: 'Segoe UI', Tahoma, Arial, sans-serif; color: #111; background: #fff; direction: rtl; }
          .page { max-width: 800px; margin: 0 auto; padding: 40px; }
          .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 3px solid #00d2ff; padding-bottom: 20px; margin-bottom: 30px; }
          .clinic-brand { font-size: 26px; font-weight: 900; color: #00d2ff; }
          .doctor-info { font-size: 13px; color: #555; margin-top: 6px; line-height: 1.6; }
          .rx-badge { font-size: 64px; font-weight: 900; color: #e0f7ff; line-height: 1; }
          .section { margin-bottom: 24px; }
          .section-title { font-size: 13px; font-weight: 700; color: #888; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 8px; border-right: 3px solid #00d2ff; padding-right: 8px; }
          .section-value { font-size: 16px; color: #111; }
          .patient-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 16px; background: #f8f9fa; padding: 16px; border-radius: 8px; }
          .patient-field label { font-size: 11px; color: #888; display: block; margin-bottom: 3px; }
          .patient-field span { font-size: 14px; font-weight: 600; color: #111; }
          .med-list { list-style: none; }
          .med-item { background: #f0fbff; border-right: 4px solid #00d2ff; border-radius: 6px; padding: 14px 16px; margin-bottom: 10px; }
          .med-name { font-size: 16px; font-weight: 700; color: #0a2a40; margin-bottom: 6px; }
          .med-details { display: flex; gap: 20px; flex-wrap: wrap; font-size: 13px; color: #555; }
          .med-details span { background: white; padding: 3px 10px; border-radius: 20px; border: 1px solid #ddd; }
          .med-instructions { margin-top: 6px; font-size: 12px; color: #777; font-style: italic; }
          .notes-box { background: #fffde7; border: 1px solid #ffe082; border-radius: 6px; padding: 12px 16px; font-size: 14px; color: #555; }
          .footer { margin-top: 60px; display: flex; justify-content: space-between; align-items: flex-end; border-top: 1px solid #eee; padding-top: 20px; }
          .sig-block { text-align: center; }
          .sig-line { border-top: 2px solid #333; width: 180px; margin-bottom: 6px; }
          .sig-label { font-size: 12px; color: #666; }
          .disclaimer { margin-top: 30px; font-size: 11px; color: #999; background: #f9f9f9; border: 1px dashed #ddd; padding: 10px 14px; border-radius: 6px; line-height: 1.6; }
          @media print { body { print-color-adjust: exact; -webkit-print-color-adjust: exact; } }
        </style>
      </head>
      <body>
        <div class="page">
          <div class="header">
            <div>
              <div class="clinic-brand">MedBook</div>
              <div class="doctor-info">
                <div>د. ${doctorInfo.name}</div>
                <div>${doctorInfo.specialty}</div>
                ${doctorInfo.license ? `<div>رقم الترخيص: ${doctorInfo.license}</div>` : ''}
              </div>
            </div>
            <div class="rx-badge">Rx</div>
          </div>

          <div class="section">
            <div class="section-title">بيانات المريض</div>
            <div class="patient-grid">
              <div class="patient-field"><label>الاسم</label><span>${patientName}</span></div>
              <div class="patient-field"><label>العمر</label><span>${patientAge || '—'}</span></div>
              <div class="patient-field"><label>تاريخ الروشتة</label><span>${new Date(date).toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' })}</span></div>
            </div>
          </div>

          <div class="section">
            <div class="section-title">التشخيص</div>
            <div class="section-value">${diag}</div>
          </div>

          <div class="section">
            <div class="section-title">الأدوية الموصوفة</div>
            <ul class="med-list">
              ${meds.map((m, i) => `
                <li class="med-item">
                  <div class="med-name">${i + 1}. ${m.name}</div>
                  <div class="med-details">
                    <span>الجرعة: ${m.dosage}</span>
                    <span>${m.frequency}</span>
                    <span>المدة: ${m.duration} يوم</span>
                  </div>
                  ${m.instructions ? `<div class="med-instructions">${m.instructions}</div>` : ''}
                </li>
              `).join('')}
            </ul>
          </div>

          ${notesVal ? `<div class="section"><div class="section-title">ملاحظات</div><div class="notes-box">${notesVal}</div></div>` : ''}

          <div class="footer">
            <div></div>
            <div class="sig-block">
              <div class="sig-line"></div>
              <div class="sig-label">توقيع الطبيب</div>
            </div>
          </div>

          <div class="disclaimer">
            <strong>تنبيه:</strong> هذه الروشتة صالحة لمدة 30 يوماً من تاريخ الإصدار. لا تتوقف عن استخدام الأدوية دون استشارة طبيبك.
          </div>
        </div>
        <script>window.onload = function() { window.print(); window.onafterprint = function() { window.close(); }; }</script>
      </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <DoctorLayout>
      {toast && (
        <div
          className={`fixed top-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-5 py-3 rounded-xl shadow-xl text-white text-sm font-medium transition-all ${
            toast.type === 'success' ? 'bg-green-600' : 'bg-red-600'
          }`}
        >
          {toast.type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
          {toast.message}
        </div>
      )}

      <div className="space-y-6" dir="rtl">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">الروشتات الطبية</h2>
          <p className="text-gray-500 text-sm mt-1">اختر مريضاً لإنشاء أو عرض الروشتات</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
              <h3 className="font-bold text-gray-700 mb-3 flex items-center gap-2">
                <User size={18} className="text-blue-500" />
                قائمة المرضى
              </h3>
              <div className="relative mb-3">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ابحث بالاسم أو الهاتف..."
                  className="w-full pr-9 pl-3 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 text-gray-700"
                />
              </div>

              {loadingPatients ? (
                <div className="text-center py-8">
                  <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto" />
                </div>
              ) : filteredPatients.length === 0 ? (
                <div className="text-center py-10 text-gray-400 text-sm">
                  <User size={36} className="mx-auto mb-2 opacity-30" />
                  لا يوجد مرضى بعد
                </div>
              ) : (
                <div className="space-y-1.5 max-h-[480px] overflow-y-auto">
                  {filteredPatients.map((patient) => (
                    <button
                      key={patient.id}
                      onClick={() => handleSelectPatient(patient)}
                      className={`w-full flex items-center gap-3 p-3 rounded-xl text-right transition ${
                        selectedPatient?.id === patient.id
                          ? 'bg-blue-50 border-2 border-blue-400'
                          : 'hover:bg-gray-50 border-2 border-transparent'
                      }`}
                    >
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-400 to-cyan-500 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                        {patient.name.charAt(0)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-semibold text-gray-800 truncate">{patient.name}</div>
                        <div className="flex items-center gap-2 flex-wrap">
                          {patient.phone && (
                            <div className="text-xs text-gray-400 truncate">{patient.phone}</div>
                          )}
                          {(patient.age || patient.date_of_birth) && (
                            <div className="text-xs text-gray-300">
                              {patient.age ? `${patient.age} سنة` : calculateAge(patient.date_of_birth)}
                            </div>
                          )}
                        </div>
                        {patient.lastVisit && (
                          <div className="text-[10px] text-gray-300 mt-0.5">
                            آخر زيارة: {new Date(patient.lastVisit).toLocaleDateString('ar-EG', { month: 'short', day: 'numeric' })}
                          </div>
                        )}
                      </div>
                      {selectedPatient?.id === patient.id && (
                        <ChevronRight size={16} className="text-blue-500 flex-shrink-0" />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-2 space-y-6">
            {!selectedPatient ? (
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-16 text-center">
                <Stethoscope size={56} className="mx-auto text-gray-200 mb-4" />
                <p className="text-gray-400 text-lg font-semibold">اختر مريضاً من القائمة</p>
                <p className="text-gray-300 text-sm mt-1">لإنشاء روشتة جديدة أو عرض الروشتات السابقة</p>
              </div>
            ) : (
              <>
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                  <div className="flex items-center justify-between mb-5">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-400 to-cyan-500 flex items-center justify-center text-white text-lg font-bold">
                        {selectedPatient.name.charAt(0)}
                      </div>
                      <div>
                        <div className="font-bold text-gray-800">{selectedPatient.name}</div>
                        <div className="text-sm text-gray-400 flex items-center gap-3 flex-wrap">
                          {selectedPatient.phone && <span>{selectedPatient.phone}</span>}
                          {selectedPatient.date_of_birth ? (
                            <span className="flex items-center gap-1">
                              <Calendar size={12} />
                              {calculateAge(selectedPatient.date_of_birth)}
                            </span>
                          ) : selectedPatient.age ? (
                            <span className="flex items-center gap-1">
                              <Calendar size={12} />
                              {selectedPatient.age} سنة
                            </span>
                          ) : null}
                          {selectedPatient.lastVisit && (
                            <span className="flex items-center gap-1 text-xs text-gray-300">
                              آخر زيارة: {new Date(selectedPatient.lastVisit).toLocaleDateString('ar-EG', { year: 'numeric', month: 'short', day: 'numeric' })}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => handlePrint()}
                      disabled={!diagnosis.trim() || medications.filter((m) => m.name.trim()).length === 0}
                      className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-lg text-sm font-semibold hover:bg-blue-100 transition disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <Printer size={16} />
                      طباعة PDF
                    </button>
                  </div>

                  <div className="border-t border-gray-100 pt-5 space-y-5">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                        التشخيص <span className="text-red-400">*</span>
                      </label>
                      <textarea
                        value={diagnosis}
                        onChange={(e) => setDiagnosis(e.target.value)}
                        rows={2}
                        placeholder="اكتب التشخيص الطبي..."
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm text-gray-800 placeholder:text-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400 resize-none"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                          <Pill size={16} className="text-blue-500" />
                          الأدوية <span className="text-red-400">*</span>
                        </label>
                        <button
                          onClick={addMedication}
                          className="flex items-center gap-1.5 text-sm text-blue-600 font-semibold hover:text-blue-700 transition"
                        >
                          <Plus size={16} />
                          إضافة دواء آخر
                        </button>
                      </div>

                      <div className="space-y-3">
                        {medications.map((med, index) => (
                          <div key={index} className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                            <div className="flex items-center justify-between mb-3">
                              <span className="text-xs font-bold text-gray-400 uppercase">دواء {index + 1}</span>
                              {medications.length > 1 && (
                                <button
                                  onClick={() => removeMedication(index)}
                                  className="text-red-400 hover:text-red-600 transition"
                                >
                                  <Trash2 size={15} />
                                </button>
                              )}
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <div>
                                <label className="block text-xs text-gray-500 mb-1 font-medium">اسم الدواء *</label>
                                <input
                                  type="text"
                                  value={med.name}
                                  onChange={(e) => updateMedication(index, 'name', e.target.value)}
                                  placeholder="مثل: باراسيتامول 500mg"
                                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 bg-white"
                                />
                              </div>
                              <div>
                                <label className="block text-xs text-gray-500 mb-1 font-medium">الجرعة</label>
                                <input
                                  type="text"
                                  value={med.dosage}
                                  onChange={(e) => updateMedication(index, 'dosage', e.target.value)}
                                  placeholder="مثل: حبة واحدة"
                                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 bg-white"
                                />
                              </div>
                              <div>
                                <label className="block text-xs text-gray-500 mb-1 font-medium">عدد المرات</label>
                                <select
                                  value={med.frequency}
                                  onChange={(e) => updateMedication(index, 'frequency', e.target.value)}
                                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 bg-white"
                                >
                                  {FREQUENCY_OPTIONS.map((opt) => (
                                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                                  ))}
                                </select>
                              </div>
                              <div>
                                <label className="block text-xs text-gray-500 mb-1 font-medium">المدة (أيام)</label>
                                <input
                                  type="number"
                                  min="1"
                                  value={med.duration}
                                  onChange={(e) => updateMedication(index, 'duration', e.target.value)}
                                  placeholder="مثل: 7"
                                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 bg-white"
                                />
                              </div>
                              <div className="sm:col-span-2">
                                <label className="block text-xs text-gray-500 mb-1 font-medium">تعليمات إضافية (اختياري)</label>
                                <input
                                  type="text"
                                  value={med.instructions}
                                  onChange={(e) => updateMedication(index, 'instructions', e.target.value)}
                                  placeholder="مثل: بعد الأكل، قبل النوم..."
                                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 bg-white"
                                />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">ملاحظات عامة (اختياري)</label>
                      <textarea
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        rows={2}
                        placeholder="أي ملاحظات إضافية للمريض..."
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm text-gray-800 placeholder:text-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400 resize-none"
                      />
                    </div>

                    <button
                      onClick={handleSave}
                      disabled={saving}
                      className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-l from-blue-500 to-cyan-500 text-white rounded-xl font-bold text-sm hover:opacity-90 transition disabled:opacity-60"
                    >
                      {saving ? (
                        <div className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                      ) : (
                        <Save size={18} />
                      )}
                      {saving ? 'جاري الحفظ...' : 'حفظ الروشتة'}
                    </button>
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                  <h3 className="font-bold text-gray-700 mb-4 flex items-center gap-2">
                    <FileText size={18} className="text-blue-500" />
                    الروشتات السابقة
                    {prescriptions.length > 0 && (
                      <span className="bg-blue-100 text-blue-600 text-xs font-bold px-2 py-0.5 rounded-full">
                        {prescriptions.length}
                      </span>
                    )}
                  </h3>

                  {loadingPrescriptions ? (
                    <div className="text-center py-8">
                      <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto" />
                    </div>
                  ) : prescriptions.length === 0 ? (
                    <div className="text-center py-10 text-gray-300">
                      <FileText size={40} className="mx-auto mb-2 opacity-50" />
                      <p className="text-sm">لا توجد روشتات سابقة لهذا المريض</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {prescriptions.map((rx) => (
                        <div key={rx.id} className="flex items-start gap-4 p-4 bg-gray-50 rounded-xl border border-gray-100 hover:border-blue-200 transition">
                          <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center flex-shrink-0">
                            <FileText size={20} className="text-blue-500" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="font-semibold text-gray-800 text-sm">{rx.diagnosis}</div>
                            <div className="text-xs text-gray-400 mt-0.5 flex items-center gap-1">
                              <Calendar size={11} />
                              {new Date(rx.created_at).toLocaleDateString('ar-EG', {
                                year: 'numeric', month: 'long', day: 'numeric',
                              })}
                            </div>
                            <div className="flex flex-wrap gap-1 mt-2">
                              {rx.medications.map((m, i) => (
                                <span key={i} className="bg-white border border-gray-200 text-gray-600 text-xs px-2 py-0.5 rounded-full">
                                  {m.name}
                                </span>
                              ))}
                            </div>
                          </div>
                          <button
                            onClick={() => handlePrint(rx)}
                            className="flex items-center gap-1.5 px-3 py-2 bg-blue-50 text-blue-600 rounded-lg text-xs font-semibold hover:bg-blue-100 transition flex-shrink-0"
                          >
                            <Download size={14} />
                            تحميل
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </DoctorLayout>
  );
};
