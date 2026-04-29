import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { DoctorLayout } from '../../components/DoctorLayout';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { Users, Search, RefreshCw, User, Calendar, FileText, ChevronLeft, Phone, Activity } from 'lucide-react';

interface Patient {
  id: string;
  name: string;
  email: string;
  phone: string;
  last_visit: string;
  total_visits: number;
  last_diagnosis: string;
}

export const DoctorPatients: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (user?.id) fetchPatients();
  }, [user]);

  const fetchPatients = async () => {
    setLoading(true);
    try {
      const { data: dpData } = await supabase
        .from('doctor_profiles')
        .select('id')
        .eq('user_id', user!.id)
        .maybeSingle();

      const doctorProfileId = dpData?.id;
      if (!doctorProfileId) {
        setPatients([]);
        setLoading(false);
        return;
      }

      const { data: apptData } = await supabase
        .from('appointments')
        .select('patient_id, appointment_date, disease_type')
        .eq('doctor_id', doctorProfileId)
        .order('appointment_date', { ascending: false });

      if (!apptData || apptData.length === 0) {
        setPatients([]);
        setLoading(false);
        return;
      }

      const patientMap = new Map<string, { visits: number; last_visit: string; last_notes: string }>();
      apptData.forEach((a: { patient_id: string; appointment_date: string; disease_type: string }) => {
        if (!patientMap.has(a.patient_id)) {
          patientMap.set(a.patient_id, { visits: 1, last_visit: a.appointment_date, last_notes: a.disease_type || '' });
        } else {
          const existing = patientMap.get(a.patient_id)!;
          patientMap.set(a.patient_id, { ...existing, visits: existing.visits + 1 });
        }
      });

      const patientIds = [...patientMap.keys()];
      const { data: usersData } = await supabase
        .from('users')
        .select('id, name, email, phone')
        .in('id', patientIds);

      const enriched: Patient[] = (usersData || []).map((u: { id: string; name: string; email: string; phone: string }) => {
        const info = patientMap.get(u.id)!;
        return {
          id: u.id,
          name: u.name,
          email: u.email,
          phone: u.phone || '',
          last_visit: info.last_visit,
          total_visits: info.visits,
          last_diagnosis: info.last_notes,
        };
      });

      setPatients(enriched);
    } catch {
      setPatients([]);
    } finally {
      setLoading(false);
    }
  };

  const filtered = patients.filter(p =>
    p.name.includes(searchTerm) || p.phone.includes(searchTerm) || p.email.includes(searchTerm)
  );

  return (
    <DoctorLayout>
      <div className="space-y-6" dir="rtl">
        <div>
          <h2 className="text-3xl font-bold text-white mb-1">مرضاي</h2>
          <p className="text-white/50">قائمة بجميع مرضاك وسجلاتهم الطبية</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="glass-effect rounded-xl p-5 border border-white/10 text-center">
            <div className="text-3xl font-bold text-blue-400">{patients.length}</div>
            <div className="text-white/50 text-sm mt-1">إجمالي المرضى</div>
          </div>
          <div className="glass-effect rounded-xl p-5 border border-white/10 text-center">
            <div className="text-3xl font-bold text-green-400">
              {patients.filter(p => {
                const lastVisit = new Date(p.last_visit);
                const thirtyDaysAgo = new Date();
                thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
                return lastVisit >= thirtyDaysAgo;
              }).length}
            </div>
            <div className="text-white/50 text-sm mt-1">زيارة خلال 30 يوم</div>
          </div>
          <div className="glass-effect rounded-xl p-5 border border-white/10 text-center">
            <div className="text-3xl font-bold text-yellow-400">
              {patients.reduce((s, p) => s + p.total_visits, 0)}
            </div>
            <div className="text-white/50 text-sm mt-1">إجمالي الزيارات</div>
          </div>
        </div>

        <div className="glass-effect rounded-xl border border-white/10">
          <div className="p-5 border-b border-white/10 flex gap-3">
            <div className="relative flex-1">
              <Search size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40" />
              <input
                type="text"
                placeholder="بحث بالاسم أو الهاتف..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full pr-9 pl-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/30 text-sm focus:outline-none focus:border-white/30"
              />
            </div>
            <button onClick={fetchPatients} className="p-2 text-white/60 hover:text-white hover:bg-white/10 rounded-lg transition">
              <RefreshCw size={18} />
            </button>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="w-10 h-10 border-2 border-[#00d2ff] border-t-transparent rounded-full animate-spin" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16">
              <Users size={48} className="mx-auto text-white/20 mb-4" />
              <p className="text-white/40">لا يوجد مرضى حتى الآن</p>
              <p className="text-white/25 text-sm mt-1">ستظهر هنا قائمة مرضاك بعد حجز أول موعد</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4">
              {filtered.map(patient => (
                <div key={patient.id} className="glass-effect rounded-xl p-5 border border-white/10 hover:border-white/20 transition group">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#00d2ff] to-[#0099cc] flex items-center justify-center flex-shrink-0">
                      <User size={20} className="text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-white font-semibold truncate">{patient.name}</h3>
                      {patient.phone && (
                        <div className="flex items-center gap-1 text-white/50 text-xs mt-0.5">
                          <Phone size={12} />
                          <span>{patient.phone}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <div className="bg-white/5 rounded-lg p-3">
                      <div className="flex items-center gap-1.5 text-white/40 text-xs mb-1">
                        <Calendar size={12} />
                        <span>آخر زيارة</span>
                      </div>
                      <div className="text-white text-sm font-medium">
                        {patient.last_visit ? new Date(patient.last_visit).toLocaleDateString('ar-EG') : '—'}
                      </div>
                    </div>
                    <div className="bg-white/5 rounded-lg p-3">
                      <div className="flex items-center gap-1.5 text-white/40 text-xs mb-1">
                        <Activity size={12} />
                        <span>عدد الزيارات</span>
                      </div>
                      <div className="text-white text-sm font-medium">{patient.total_visits}</div>
                    </div>
                  </div>

                  {patient.last_diagnosis && (
                    <div className="mt-3 bg-white/5 rounded-lg p-3">
                      <div className="text-white/40 text-xs mb-1">آخر ملاحظات</div>
                      <p className="text-white/70 text-sm line-clamp-2">{patient.last_diagnosis}</p>
                    </div>
                  )}

                  <div className="mt-4 flex gap-2">
                    <button
                      onClick={() => navigate(`/doctor/patients/${patient.id}/record`)}
                      className="flex-1 flex items-center justify-center gap-2 py-2 bg-white/5 hover:bg-white/10 text-white/70 hover:text-white rounded-lg transition text-sm"
                    >
                      <FileText size={14} />
                      السجل الطبي
                    </button>
                    <button
                      onClick={() => navigate('/doctor/prescriptions')}
                      className="flex-1 flex items-center justify-center gap-2 py-2 gradient-primary text-white rounded-lg transition text-sm"
                    >
                      روشتة جديدة
                      <ChevronLeft size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DoctorLayout>
  );
};
