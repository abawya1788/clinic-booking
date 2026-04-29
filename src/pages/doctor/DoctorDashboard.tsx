import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { DoctorLayout } from '../../components/DoctorLayout';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import {
  Wallet, Calendar, Users, Star,
  Stethoscope, Clock, X, FileText, Search, ChevronRight
} from 'lucide-react';

interface Appointment {
  id: string;
  time: string;
  patient_name: string;
  disease_type: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  patient_id: string;
}

interface Prescription {
  id: string;
  patient_name: string;
  date: string;
  medicines: string;
}

export const DoctorDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [showPatientModal, setShowPatientModal] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<Appointment | null>(null);
  const [diagnosis, setDiagnosis] = useState('');
  const [treatment, setTreatment] = useState('');
  const [medicines, setMedicines] = useState('');
  const [saving, setSaving] = useState(false);
  const [stats, setStats] = useState({ walletBalance: 0, todayAppointments: 0, totalPatients: 0, rating: 0 });
  const [todayAppointments, setTodayAppointments] = useState<Appointment[]>([]);
  const [recentPrescriptions, setRecentPrescriptions] = useState<Prescription[]>([]);

  useEffect(() => {
    if (user?.id) fetchDashboardData();
  }, [user]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const today = new Date().toISOString().split('T')[0];

      const { data: dpData } = await supabase
        .from('doctor_profiles')
        .select('id')
        .eq('user_id', user!.id)
        .maybeSingle();

      const doctorProfileId = dpData?.id;

      const [walletRes, apptRes, allApptRes, prescRes, ratingRes] = await Promise.all([
        supabase.from('wallets').select('balance').eq('user_id', user!.id).maybeSingle(),
        doctorProfileId
          ? supabase.from('appointments')
            .select('id, appointment_time, status, disease_type, patient_id')
            .eq('doctor_id', doctorProfileId)
            .eq('appointment_date', today)
            .order('appointment_time')
          : Promise.resolve({ data: [] }),
        doctorProfileId
          ? supabase.from('appointments').select('patient_id').eq('doctor_id', doctorProfileId)
          : Promise.resolve({ data: [] }),
        doctorProfileId
          ? supabase.from('prescriptions')
            .select('id, created_at, patient_id, medications')
            .eq('doctor_id', doctorProfileId)
            .order('created_at', { ascending: false })
            .limit(3)
          : Promise.resolve({ data: [] }),
        doctorProfileId
          ? supabase.from('doctor_ratings').select('rating').eq('doctor_id', doctorProfileId)
          : Promise.resolve({ data: [] }),
      ]);

      const walletBalance = walletRes.data?.balance || 0;
      const patientIds = [...new Set((allApptRes.data || []).map((a: { patient_id: string }) => a.patient_id))];
      const ratings = ratingRes.data || [];
      const avgRating = ratings.length > 0
        ? ratings.reduce((s: number, r: { rating: number }) => s + r.rating, 0) / ratings.length
        : 0;

      setStats({ walletBalance, todayAppointments: (apptRes.data || []).length, totalPatients: patientIds.length, rating: parseFloat(avgRating.toFixed(1)) });

      if (apptRes.data && apptRes.data.length > 0) {
        const apptPatientIds = apptRes.data.map((a: { patient_id: string }) => a.patient_id);
        const { data: pData } = await supabase.from('users').select('id, name').in('id', apptPatientIds);
        setTodayAppointments(apptRes.data.map((a: { id: string; appointment_time: string; status: string; disease_type: string; patient_id: string }) => {
          const p = pData?.find((u: { id: string; name: string }) => u.id === a.patient_id);
          return { id: a.id, time: a.appointment_time || '—', patient_name: p?.name || 'مريض', disease_type: a.disease_type || 'استشارة عامة', status: a.status as Appointment['status'], patient_id: a.patient_id };
        }));
      }

      if (prescRes.data && prescRes.data.length > 0) {
        const prescPatientIds = prescRes.data.map((p: { patient_id: string }) => p.patient_id);
        const { data: ppData } = await supabase.from('users').select('id, name').in('id', prescPatientIds);
        setRecentPrescriptions(prescRes.data.map((p: { id: string; created_at: string; patient_id: string; medications: unknown }) => {
          const pt = ppData?.find((u: { id: string; name: string }) => u.id === p.patient_id);
          let medsStr = '';
          if (Array.isArray(p.medications)) medsStr = p.medications.map((m: { name?: string }) => m.name || '').filter(Boolean).join('، ');
          return { id: p.id, patient_name: pt?.name || 'مريض', date: new Date(p.created_at).toLocaleDateString('ar-EG'), medicines: medsStr || 'أدوية' };
        }));
      }
    } catch {
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    { icon: Wallet, label: 'رصيد المحفظة', value: `${stats.walletBalance.toLocaleString()} ج.م`, color: 'text-blue-400', bgColor: 'bg-blue-500/10', border: 'border-blue-500/20' },
    { icon: Calendar, label: 'مواعيد اليوم', value: stats.todayAppointments, color: 'text-green-400', bgColor: 'bg-green-500/10', border: 'border-green-500/20' },
    { icon: Users, label: 'إجمالي المرضى', value: stats.totalPatients, color: 'text-yellow-400', bgColor: 'bg-yellow-500/10', border: 'border-yellow-500/20' },
    { icon: Star, label: 'تقييمي', value: stats.rating || '—', color: 'text-orange-400', bgColor: 'bg-orange-500/10', border: 'border-orange-500/20' },
  ];

  const getStatusConfig = (status: string) => {
    const map: Record<string, { label: string; color: string }> = {
      confirmed: { label: 'مؤكد', color: 'bg-green-500/20 text-green-300' },
      pending: { label: 'منتظر', color: 'bg-yellow-500/20 text-yellow-300' },
      completed: { label: 'مكتمل', color: 'bg-blue-500/20 text-blue-300' },
      cancelled: { label: 'ملغي', color: 'bg-red-500/20 text-red-300' },
    };
    return map[status] || { label: status, color: 'bg-gray-500/20 text-gray-300' };
  };

  const handleStartExamination = (appointment: Appointment) => {
    setSelectedPatient(appointment);
    setShowPatientModal(true);
  };

  const handleSubmitExamination = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatient || !user?.id) return;
    setSaving(true);
    try {
      await supabase.from('medical_records').insert({
        patient_id: selectedPatient.patient_id,
        doctor_id: user.id,
        appointment_id: selectedPatient.id,
        diagnosis,
        treatment,
        notes: medicines,
      });
      await supabase.from('appointments').update({ status: 'completed' }).eq('id', selectedPatient.id);
      setShowPatientModal(false);
      setSelectedPatient(null);
      setDiagnosis('');
      setTreatment('');
      setMedicines('');
      fetchDashboardData();
    } catch {
    } finally {
      setSaving(false);
    }
  };

  return (
    <DoctorLayout>
      <div className="space-y-6" dir="rtl">
        <div>
          <h2 className="text-3xl font-bold text-white mb-1">لوحة المعلومات</h2>
          <p className="text-white/50">نظرة شاملة على مواعيدك ومرضاك</p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-10 h-10 border-2 border-[#00d2ff] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {statCards.map((stat, index) => {
                const Icon = stat.icon;
                return (
                  <div key={index} className={`glass-effect rounded-xl p-5 border ${stat.border} hover:border-white/20 transition`}>
                    <div className="flex items-center gap-3 mb-3">
                      <div className={`w-10 h-10 rounded-lg ${stat.bgColor} flex items-center justify-center`}>
                        <Icon size={20} className={stat.color} />
                      </div>
                      <span className="text-white/50 text-sm">{stat.label}</span>
                    </div>
                    <div className="text-2xl font-bold text-white">{stat.value}</div>
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button onClick={() => navigate('/doctor/treatment-assistant')}
                className="flex items-center gap-4 p-5 glass-effect border border-blue-500/20 rounded-xl hover:border-blue-400/40 transition text-right">
                <div className="w-12 h-12 rounded-xl bg-blue-600 flex items-center justify-center flex-shrink-0">
                  <Search size={22} className="text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-white mb-0.5">مساعد البحث العلاجي</div>
                  <div className="text-sm text-white/50">ابحث عن علاجات وأدوية مناسبة لأي حالة</div>
                </div>
                <ChevronRight size={18} className="text-white/30 flex-shrink-0" />
              </button>
              <button onClick={() => navigate('/doctor/prescriptions')}
                className="flex items-center gap-4 p-5 glass-effect border border-green-500/20 rounded-xl hover:border-green-400/40 transition text-right">
                <div className="w-12 h-12 rounded-xl bg-green-600 flex items-center justify-center flex-shrink-0">
                  <FileText size={22} className="text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-white mb-0.5">إدارة الروشتات</div>
                  <div className="text-sm text-white/50">إنشاء وتتبع وصفات مرضاك</div>
                </div>
                <ChevronRight size={18} className="text-white/30 flex-shrink-0" />
              </button>
            </div>

            <div className="glass-effect rounded-xl border border-white/10">
              <div className="p-5 border-b border-white/10 flex items-center gap-3">
                <Clock className="text-[#00d2ff]" size={22} />
                <h3 className="text-lg font-bold text-white">مواعيد اليوم</h3>
                <span className="mr-auto text-white/40 text-sm">{new Date().toLocaleDateString('ar-EG')}</span>
              </div>
              {todayAppointments.length === 0 ? (
                <div className="text-center py-12">
                  <Calendar size={40} className="mx-auto text-white/20 mb-3" />
                  <p className="text-white/40">لا توجد مواعيد اليوم</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-white/10">
                        <th className="text-right py-3 px-4 text-xs font-semibold text-white/40">الوقت</th>
                        <th className="text-right py-3 px-4 text-xs font-semibold text-white/40">المريض</th>
                        <th className="text-right py-3 px-4 text-xs font-semibold text-white/40">السبب</th>
                        <th className="text-right py-3 px-4 text-xs font-semibold text-white/40">الحالة</th>
                        <th className="text-center py-3 px-4 text-xs font-semibold text-white/40">إجراء</th>
                      </tr>
                    </thead>
                    <tbody>
                      {todayAppointments.map(appointment => {
                        const sc = getStatusConfig(appointment.status);
                        return (
                          <tr key={appointment.id} className="border-b border-white/5 hover:bg-white/5 transition">
                            <td className="py-3 px-4 text-sm text-white font-semibold">{appointment.time}</td>
                            <td className="py-3 px-4 text-sm text-white">{appointment.patient_name}</td>
                            <td className="py-3 px-4 text-sm text-white/70">{appointment.disease_type}</td>
                            <td className="py-3 px-4">
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${sc.color}`}>{sc.label}</span>
                            </td>
                            <td className="py-3 px-4 text-center">
                              <button onClick={() => handleStartExamination(appointment)}
                                className="flex items-center gap-1 px-3 py-1.5 bg-[#00d2ff]/10 text-[#00d2ff] rounded-lg hover:bg-[#00d2ff]/20 transition text-sm font-semibold mx-auto">
                                <Stethoscope size={15} />
                                بدء الكشف
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="glass-effect rounded-xl border border-white/10">
              <div className="p-5 border-b border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <FileText className="text-[#00d2ff]" size={22} />
                  <h3 className="text-lg font-bold text-white">آخر الروشتات</h3>
                </div>
                <button onClick={() => navigate('/doctor/prescriptions')} className="text-[#00d2ff] text-sm hover:underline">عرض الكل</button>
              </div>
              {recentPrescriptions.length === 0 ? (
                <div className="text-center py-12">
                  <FileText size={40} className="mx-auto text-white/20 mb-3" />
                  <p className="text-white/40">لا توجد روشتات حتى الآن</p>
                </div>
              ) : (
                <div className="divide-y divide-white/5">
                  {recentPrescriptions.map(prescription => (
                    <div key={prescription.id} className="p-4 hover:bg-white/5 transition flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-green-500/10 flex items-center justify-center flex-shrink-0">
                        <FileText size={18} className="text-green-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-white text-sm">{prescription.patient_name}</div>
                        <div className="text-white/50 text-xs">{prescription.medicines}</div>
                      </div>
                      <div className="text-white/30 text-xs flex-shrink-0">{prescription.date}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {showPatientModal && selectedPatient && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4" dir="rtl">
          <div className="glass-effect rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto border border-white/10">
            <div className="sticky top-0 glass-effect border-b border-white/10 p-5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-[#00d2ff]/10 flex items-center justify-center">
                  <Stethoscope className="text-[#00d2ff]" size={20} />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">بدء الكشف</h3>
                  <p className="text-sm text-white/50">{selectedPatient.patient_name}</p>
                </div>
              </div>
              <button onClick={() => setShowPatientModal(false)} className="text-white/40 hover:text-white p-2 hover:bg-white/10 rounded-lg transition">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmitExamination} className="p-5 space-y-4">
              <div className="bg-white/5 rounded-lg p-4 border border-white/10">
                <h4 className="font-semibold text-white mb-2 text-sm">معلومات الموعد</h4>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div><span className="text-white/50">الوقت: </span><span className="text-white">{selectedPatient.time}</span></div>
                  <div><span className="text-white/50">السبب: </span><span className="text-white">{selectedPatient.disease_type}</span></div>
                </div>
              </div>

              {[
                { label: 'التشخيص', value: diagnosis, setter: setDiagnosis, placeholder: 'أدخل التشخيص التفصيلي للحالة' },
                { label: 'العلاج الموصى به', value: treatment, setter: setTreatment, placeholder: 'أدخل خطة العلاج والتعليمات' },
                { label: 'الأدوية والملاحظات', value: medicines, setter: setMedicines, placeholder: 'أدخل قائمة الأدوية والجرعات' },
              ].map(field => (
                <div key={field.label}>
                  <label className="block text-sm font-semibold text-white/70 mb-2">{field.label} <span className="text-red-400">*</span></label>
                  <textarea
                    required
                    value={field.value}
                    onChange={e => field.setter(e.target.value)}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/30 focus:outline-none focus:border-[#00d2ff]/50"
                    rows={3}
                    placeholder={field.placeholder}
                  />
                </div>
              ))}

              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={saving}
                  className="flex-1 gradient-primary text-white px-4 py-3 rounded-lg font-semibold disabled:opacity-50 flex items-center justify-center gap-2">
                  {saving && <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />}
                  حفظ وإنشاء روشتة
                </button>
                <button type="button" onClick={() => setShowPatientModal(false)}
                  className="flex-1 bg-white/5 text-white/70 px-4 py-3 rounded-lg hover:bg-white/10 transition font-semibold">
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DoctorLayout>
  );
};
