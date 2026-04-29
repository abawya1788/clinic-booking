import React, { useState, useEffect } from 'react';
import { ClinicLayout } from '../../components/ClinicLayout';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { Calendar, Search, RefreshCw, Clock, User, CheckCircle, XCircle, AlertCircle } from 'lucide-react';

interface Appointment {
  id: string;
  patient_name: string;
  doctor_name: string;
  appointment_date: string;
  appointment_time: string;
  status: string;
  notes: string;
  fee: number;
}

const STATUS_CONFIG: Record<string, { label: string; color: string; icon: React.FC<{ size?: number }> }> = {
  pending: { label: 'معلق', color: 'bg-yellow-500/20 text-yellow-300', icon: AlertCircle },
  confirmed: { label: 'مؤكد', color: 'bg-blue-500/20 text-blue-300', icon: CheckCircle },
  completed: { label: 'مكتمل', color: 'bg-green-500/20 text-green-300', icon: CheckCircle },
  cancelled: { label: 'ملغي', color: 'bg-red-500/20 text-red-300', icon: XCircle },
};

export const ClinicAppointments: React.FC = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');

  useEffect(() => {
    if (user?.id) fetchAppointments();
  }, [user]);

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const { data: clinicData } = await supabase
        .from('clinic_profiles')
        .select('id')
        .eq('user_id', user!.id)
        .maybeSingle();

      if (!clinicData) { setLoading(false); return; }

      const { data: doctorsData } = await supabase
        .from('doctor_profiles')
        .select('id, user_id, name')
        .eq('clinic_id', clinicData.id);

      if (!doctorsData || doctorsData.length === 0) { setLoading(false); return; }

      const doctorProfileIds = doctorsData.map((d: { id: string }) => d.id);

      const { data: apptData } = await supabase
        .from('appointments')
        .select('id, appointment_date, appointment_time, status, disease_type, fee, patient_id, doctor_id')
        .in('doctor_id', doctorProfileIds)
        .order('appointment_date', { ascending: false });

      if (!apptData) { setLoading(false); return; }

      const patientIds = [...new Set(apptData.map((a: { patient_id: string }) => a.patient_id))];
      const { data: patientsData } = await supabase
        .from('users')
        .select('id, name')
        .in('id', patientIds);

      const enriched: Appointment[] = apptData.map((a: { id: string; appointment_date: string; appointment_time: string; status: string; disease_type: string; fee: number; patient_id: string; doctor_id: string }) => {
        const patient = patientsData?.find((p: { id: string; name: string }) => p.id === a.patient_id);
        const doctor = doctorsData?.find((d: { id: string; name: string }) => d.id === a.doctor_id);
        return {
          id: a.id,
          patient_name: patient?.name || 'مريض غير معروف',
          doctor_name: doctor?.name || 'طبيب غير معروف',
          appointment_date: a.appointment_date,
          appointment_time: a.appointment_time || '',
          status: a.status || 'pending',
          notes: a.disease_type || '',
          fee: a.fee || 0,
        };
      });

      setAppointments(enriched);
    } catch {
      setAppointments([]);
    } finally {
      setLoading(false);
    }
  };

  const today = new Date().toISOString().split('T')[0];

  const filtered = appointments.filter(a => {
    const matchSearch = a.patient_name.includes(searchTerm) || a.doctor_name.includes(searchTerm);
    const matchStatus = statusFilter === 'all' || a.status === statusFilter;
    const matchDate = dateFilter === 'all' ||
      (dateFilter === 'today' && a.appointment_date === today) ||
      (dateFilter === 'upcoming' && a.appointment_date >= today) ||
      (dateFilter === 'past' && a.appointment_date < today);
    return matchSearch && matchStatus && matchDate;
  });

  const stats = {
    total: appointments.length,
    today: appointments.filter(a => a.appointment_date === today).length,
    completed: appointments.filter(a => a.status === 'completed').length,
    pending: appointments.filter(a => a.status === 'pending' || a.status === 'confirmed').length,
  };

  return (
    <ClinicLayout>
      <div className="space-y-6" dir="rtl">
        <div>
          <h2 className="text-3xl font-bold text-white mb-1">الحجوزات</h2>
          <p className="text-white/50">إدارة ومتابعة جميع مواعيد العيادة</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'إجمالي الحجوزات', value: stats.total, color: 'text-blue-400' },
            { label: 'مواعيد اليوم', value: stats.today, color: 'text-green-400' },
            { label: 'مكتملة', value: stats.completed, color: 'text-teal-400' },
            { label: 'قيد الانتظار', value: stats.pending, color: 'text-yellow-400' },
          ].map((s, i) => (
            <div key={i} className="glass-effect rounded-xl p-5 border border-white/10 text-center">
              <div className={`text-3xl font-bold ${s.color}`}>{s.value}</div>
              <div className="text-white/50 text-sm mt-1">{s.label}</div>
            </div>
          ))}
        </div>

        <div className="glass-effect rounded-xl border border-white/10">
          <div className="p-5 border-b border-white/10 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40" />
              <input
                type="text"
                placeholder="بحث بالمريض أو الطبيب..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full pr-9 pl-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/30 text-sm focus:outline-none focus:border-white/30"
              />
            </div>
            <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
              className="px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white text-sm focus:outline-none">
              <option value="all">جميع الحالات</option>
              <option value="pending">معلق</option>
              <option value="confirmed">مؤكد</option>
              <option value="completed">مكتمل</option>
              <option value="cancelled">ملغي</option>
            </select>
            <select value={dateFilter} onChange={e => setDateFilter(e.target.value)}
              className="px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white text-sm focus:outline-none">
              <option value="all">جميع التواريخ</option>
              <option value="today">اليوم</option>
              <option value="upcoming">القادمة</option>
              <option value="past">السابقة</option>
            </select>
            <button onClick={fetchAppointments} className="p-2 text-white/60 hover:text-white hover:bg-white/10 rounded-lg transition">
              <RefreshCw size={18} />
            </button>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="w-10 h-10 border-2 border-[#00d2ff] border-t-transparent rounded-full animate-spin" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16">
              <Calendar size={48} className="mx-auto text-white/20 mb-4" />
              <p className="text-white/40">لا توجد حجوزات</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="text-right py-3 px-4 text-xs font-semibold text-white/40">المريض</th>
                    <th className="text-right py-3 px-4 text-xs font-semibold text-white/40">الطبيب</th>
                    <th className="text-right py-3 px-4 text-xs font-semibold text-white/40">التاريخ</th>
                    <th className="text-right py-3 px-4 text-xs font-semibold text-white/40">الوقت</th>
                    <th className="text-right py-3 px-4 text-xs font-semibold text-white/40">الحالة</th>
                    <th className="text-right py-3 px-4 text-xs font-semibold text-white/40">الرسوم</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(a => {
                    const sc = STATUS_CONFIG[a.status] || STATUS_CONFIG.pending;
                    return (
                      <tr key={a.id} className="border-b border-white/5 hover:bg-white/5 transition">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                              <User size={14} className="text-white/60" />
                            </div>
                            <span className="text-white text-sm">{a.patient_name}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-white/70 text-sm">{a.doctor_name}</td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-1 text-white/70 text-sm">
                            <Calendar size={14} />
                            {new Date(a.appointment_date).toLocaleDateString('ar-EG')}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-1 text-white/70 text-sm">
                            <Clock size={14} />
                            {a.appointment_time || '—'}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${sc.color}`}>{sc.label}</span>
                        </td>
                        <td className="py-3 px-4 text-white font-semibold text-sm">{a.fee ? `${a.fee} ج.م` : '—'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </ClinicLayout>
  );
};
