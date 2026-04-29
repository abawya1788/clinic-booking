import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { PatientLayout } from '../../components/PatientLayout';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import {
  Calendar, FileText, MessageCircle, Clock, AlertCircle, CheckCircle,
  Users, ArrowRight, Activity, ChevronRight, Heart
} from 'lucide-react';

export const PatientDashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    upcomingAppointments: 0,
    completedVisits: 0,
    unreadMessages: 0,
  });
  const [upcomingAppointments, setUpcomingAppointments] = useState<any[]>([]);
  const [recentPrescriptions, setRecentPrescriptions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, [user]);

  const fetchDashboardData = async () => {
    if (!user) return;

    try {
      const today = new Date().toISOString().split('T')[0];

      const { data: appointmentsData } = await supabase
        .from('appointments')
        .select(`
          *,
          doctor_profiles(
            users(name),
            specialty,
            doctor_clinic(clinic_profiles(name, address))
          )
        `)
        .eq('patient_id', user.id)
        .gte('appointment_date', today)
        .order('appointment_date')
        .limit(5);

      const { data: completedData } = await supabase
        .from('appointments')
        .select('id')
        .eq('patient_id', user.id)
        .eq('status', 'completed');

      const { data: prescriptionsData } = await supabase
        .from('prescriptions')
        .select('*')
        .eq('patient_id', user.id)
        .order('created_at', { ascending: false })
        .limit(3);

      setStats({
        upcomingAppointments: appointmentsData?.length || 0,
        completedVisits: completedData?.length || 0,
        unreadMessages: 0,
      });

      setUpcomingAppointments(appointmentsData || []);
      setRecentPrescriptions(prescriptionsData || []);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const statuses: any = {
      pending: { label: 'قيد الانتظار', color: 'bg-yellow-500/20 text-yellow-400', icon: Clock },
      confirmed: { label: 'مؤكد', color: 'bg-blue-500/20 text-blue-400', icon: CheckCircle },
      on_the_way: { label: 'في الطريق', color: 'bg-green-500/20 text-green-400', icon: ArrowRight },
      completed: { label: 'مكتمل', color: 'bg-gray-500/20 text-gray-400', icon: CheckCircle },
      cancelled: { label: 'ملغي', color: 'bg-red-500/20 text-red-400', icon: AlertCircle },
    };
    return statuses[status] || statuses.pending;
  };

  if (loading) {
    return (
      <PatientLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-[#00d2ff] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-white/60">جاري التحميل...</p>
          </div>
        </div>
      </PatientLayout>
    );
  }

  return (
    <PatientLayout>
      <div className="space-y-6">
        <div>
          <h2 className="text-3xl font-bold text-white mb-2">لوحة التحكم</h2>
          <p className="text-white/60">نظرة عامة على مواعيدك وسجلاتك الطبية</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="card p-6 cursor-pointer hover:ring-2 hover:ring-[#00d2ff] transition" onClick={() => navigate('/patient/appointments')}>
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center">
                <Calendar size={24} className="text-blue-400" />
              </div>
            </div>
            <div className="text-3xl font-bold text-white mb-1">{stats.upcomingAppointments}</div>
            <div className="text-sm text-white/60">مواعيد قادمة</div>
          </div>

          <div className="card p-6 cursor-pointer hover:ring-2 hover:ring-[#00d2ff] transition" onClick={() => navigate('/patient/records')}>
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-green-500/20 flex items-center justify-center">
                <Users size={24} className="text-green-400" />
              </div>
            </div>
            <div className="text-3xl font-bold text-white mb-1">{stats.completedVisits}</div>
            <div className="text-sm text-white/60">زيارات مكتملة</div>
          </div>

          <div className="card p-6 cursor-pointer hover:ring-2 hover:ring-[#00d2ff] transition" onClick={() => navigate('/patient/messages')}>
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center">
                <MessageCircle size={24} className="text-purple-400" />
              </div>
            </div>
            <div className="text-3xl font-bold text-white mb-1">{stats.unreadMessages}</div>
            <div className="text-sm text-white/60">رسائل جديدة</div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button
            onClick={() => navigate('/patient/health-tracker')}
            className="flex items-center gap-4 p-5 bg-white/5 border border-white/10 rounded-xl hover:bg-white/8 hover:border-[#00d2ff]/30 transition text-right group"
          >
            <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: 'linear-gradient(135deg,#00d2ff,#0072ff)' }}>
              <Activity size={22} className="text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-bold text-white mb-0.5">متابعة صحتي</div>
              <div className="text-sm text-white/50">سجّل مؤشراتك الحيوية وأعراضك يومياً</div>
            </div>
            <ChevronRight size={18} className="text-white/30 group-hover:text-[#00d2ff] transition flex-shrink-0" />
          </button>
          <button
            onClick={() => navigate('/patient/medical-record')}
            className="flex items-center gap-4 p-5 bg-white/5 border border-white/10 rounded-xl hover:bg-white/8 hover:border-[#00d2ff]/30 transition text-right group"
          >
            <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: 'linear-gradient(135deg,#10b981,#059669)' }}>
              <Heart size={22} className="text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-bold text-white mb-0.5">ملفي الطبي</div>
              <div className="text-sm text-white/50">سجلاتك وتاريخك الصحي الكامل</div>
            </div>
            <ChevronRight size={18} className="text-white/30 group-hover:text-[#00d2ff] transition flex-shrink-0" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 card p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white">مواعيدي القادمة</h3>
              <button
                onClick={() => navigate('/patient/appointments')}
                className="text-[#00d2ff] hover:underline text-sm"
              >
                عرض الكل
              </button>
            </div>
            <div className="space-y-3">
              {upcomingAppointments.length > 0 ? (
                upcomingAppointments.slice(0, 3).map((appointment, index) => {
                  const status = getStatusBadge(appointment.status);
                  const StatusIcon = status.icon;
                  return (
                    <div
                      key={index}
                      className="p-4 bg-white/5 rounded-lg hover:bg-white/10 transition cursor-pointer"
                      onClick={() => navigate('/patient/appointments')}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <div className="text-sm font-bold text-white">
                            د. {appointment.doctor_profiles?.users?.name || 'طبيب'}
                          </div>
                          <div className="text-xs text-white/60">
                            {appointment.doctor_profiles?.specialty}
                          </div>
                        </div>
                        <span className={`px-3 py-1 text-xs rounded-full flex items-center gap-1 ${status.color}`}>
                          <StatusIcon size={14} />
                          {status.label}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 text-xs text-white/60">
                        <span>{appointment.appointment_date}</span>
                        <span>{appointment.appointment_time}</span>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-12">
                  <Calendar className="w-16 h-16 text-white/20 mx-auto mb-4" />
                  <p className="text-white/40 mb-4">لا توجد مواعيد قادمة</p>
                  <button
                    onClick={() => navigate('/search')}
                    className="btn-primary"
                  >
                    احجز موعد جديد
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="card p-6">
            <h3 className="text-xl font-bold text-white mb-6">روشتاتي الأخيرة</h3>
            <div className="space-y-3">
              {recentPrescriptions.length > 0 ? (
                recentPrescriptions.map((prescription, index) => (
                  <div key={index} className="p-3 bg-white/5 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <FileText size={16} className="text-[#00d2ff]" />
                      <div className="text-sm font-bold text-white">روشتة #{prescription.id.slice(0, 8)}</div>
                    </div>
                    <div className="text-xs text-white/60">
                      {new Date(prescription.created_at).toLocaleDateString('ar-EG')}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-12 text-white/40">لا توجد روشتات بعد</div>
              )}
            </div>
          </div>
        </div>

        <div className="card p-6 gradient-primary">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold text-white mb-2">ابحث عن طبيب جديد</h3>
              <p className="text-white/80">اعثر على أفضل الأطباء في تخصصك المطلوب</p>
            </div>
            <button
              onClick={() => navigate('/search')}
              className="bg-white text-[#0a0a1a] px-6 py-3 rounded-lg font-bold hover:bg-white/90 transition"
            >
              ابدأ البحث
            </button>
          </div>
        </div>
      </div>
    </PatientLayout>
  );
};
