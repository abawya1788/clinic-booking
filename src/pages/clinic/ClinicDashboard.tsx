import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ClinicLayout } from '../../components/ClinicLayout';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import {
  Wallet, CreditCard, UserCog, Calendar,
  Users, DollarSign, ExternalLink, BarChart3, ChevronRight
} from 'lucide-react';

export const ClinicDashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    walletBalance: 0,
    subscriptionPlan: 'احترافية',
    subscriptionEndDate: '',
    totalDoctors: 0,
    todayAppointments: 0,
    totalPatients: 0,
    monthlyRevenue: 0,
  });
  const [todayAppointments, setTodayAppointments] = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, [user]);

  const fetchDashboardData = async () => {
    if (!user) return;

    try {
      const { data: clinicData } = await supabase
        .from('clinic_profiles')
        .select('*, wallet_balance, subscription_plan, subscription_end_date')
        .eq('user_id', user.id)
        .single();

      const { data: doctorsData } = await supabase
        .from('doctor_clinic')
        .select('doctor_id, doctor_profiles(*)')
        .eq('clinic_id', clinicData?.id);

      const today = new Date().toISOString().split('T')[0];
      const { data: appointmentsData } = await supabase
        .from('appointments')
        .select('*, doctor_profiles(name), users(name)')
        .eq('clinic_id', clinicData?.id)
        .eq('appointment_date', today);

      setStats({
        walletBalance: clinicData?.wallet_balance || 0,
        subscriptionPlan: clinicData?.subscription_plan || 'احترافية',
        subscriptionEndDate: clinicData?.subscription_end_date || '',
        totalDoctors: doctorsData?.length || 0,
        todayAppointments: appointmentsData?.length || 0,
        totalPatients: 0,
        monthlyRevenue: 0,
      });

      setTodayAppointments(appointmentsData || []);
      setDoctors(doctorsData?.map(d => d.doctor_profiles) || []);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      icon: Wallet,
      label: 'رصيد المحفظة',
      value: `${stats.walletBalance.toLocaleString()} ج.م`,
      color: '#00d2ff',
      bgColor: 'rgba(0, 210, 255, 0.1)',
    },
    {
      icon: CreditCard,
      label: 'الاشتراك',
      value: stats.subscriptionPlan,
      subValue: stats.subscriptionEndDate ? `ينتهي: ${new Date(stats.subscriptionEndDate).toLocaleDateString('ar-EG')}` : '',
      color: '#7b2ff7',
      bgColor: 'rgba(123, 47, 247, 0.1)',
    },
    {
      icon: UserCog,
      label: 'إجمالي الأطباء',
      value: stats.totalDoctors,
      color: '#FFD700',
      bgColor: 'rgba(255, 215, 0, 0.1)',
    },
    {
      icon: Calendar,
      label: 'مواعيد اليوم',
      value: stats.todayAppointments,
      color: '#25D366',
      bgColor: 'rgba(37, 211, 102, 0.1)',
    },
    {
      icon: Users,
      label: 'إجمالي المرضى',
      value: stats.totalPatients,
      color: '#00d2ff',
      bgColor: 'rgba(0, 210, 255, 0.1)',
    },
    {
      icon: DollarSign,
      label: 'الإيرادات الشهرية',
      value: `${stats.monthlyRevenue.toLocaleString()} ج.م`,
      color: '#FFA500',
      bgColor: 'rgba(255, 165, 0, 0.1)',
    },
  ];

  if (loading) {
    return (
      <ClinicLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-[#00d2ff] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-white/60">جاري التحميل...</p>
          </div>
        </div>
      </ClinicLayout>
    );
  }

  return (
    <ClinicLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold text-white mb-2">لوحة التحكم</h2>
            <p className="text-white/60">نظرة عامة على العيادة</p>
          </div>
          <button
            onClick={() => navigate('/clinic/public')}
            className="btn-primary flex items-center gap-2"
          >
            <ExternalLink size={20} />
            الصفحة العامة
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {statCards.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <div key={index} className="card p-6">
                <div className="flex items-center justify-between mb-4">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: stat.bgColor }}
                  >
                    <Icon size={24} style={{ color: stat.color }} />
                  </div>
                </div>
                <div className="text-3xl font-bold text-white mb-1">{stat.value}</div>
                <div className="text-sm text-white/60">{stat.label}</div>
                {stat.subValue && <div className="text-xs text-white/40 mt-1">{stat.subValue}</div>}
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button
            onClick={() => navigate('/clinic/analytics')}
            className="flex items-center gap-4 p-5 bg-white/5 border border-white/10 rounded-xl hover:bg-white/8 hover:border-[#00d2ff]/30 transition text-right group"
          >
            <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: 'linear-gradient(135deg,#00d2ff,#0072ff)' }}>
              <BarChart3 size={22} className="text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-bold text-white mb-0.5">تحليلات العيادة</div>
              <div className="text-sm text-white/50">إحصائيات مفصلة للأداء والإيرادات</div>
            </div>
            <ChevronRight size={18} className="text-white/30 group-hover:text-[#00d2ff] transition flex-shrink-0" />
          </button>
          <button
            onClick={() => navigate('/clinic/subscription')}
            className="flex items-center gap-4 p-5 bg-white/5 border border-white/10 rounded-xl hover:bg-white/8 hover:border-[#00d2ff]/30 transition text-right group"
          >
            <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: 'linear-gradient(135deg,#f59e0b,#d97706)' }}>
              <CreditCard size={22} className="text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-bold text-white mb-0.5">إدارة الاشتراك</div>
              <div className="text-sm text-white/50">تجديد الخطة وعرض تفاصيل الاشتراك</div>
            </div>
            <ChevronRight size={18} className="text-white/30 group-hover:text-[#00d2ff] transition flex-shrink-0" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card p-6">
            <h3 className="text-xl font-bold text-white mb-6">مواعيد اليوم</h3>
            <div className="space-y-3">
              {todayAppointments.length > 0 ? (
                todayAppointments.map((appointment, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                    <div>
                      <div className="text-sm font-bold text-white">{appointment.users?.name || 'مريض'}</div>
                      <div className="text-xs text-white/60">
                        دكتور: {appointment.doctor_profiles?.name || 'غير محدد'}
                      </div>
                      <div className="text-xs text-white/60">
                        {appointment.appointment_time}
                      </div>
                    </div>
                    <span className={`px-3 py-1 text-xs rounded-full ${
                      appointment.status === 'confirmed'
                        ? 'bg-green-500/20 text-green-400'
                        : appointment.status === 'pending'
                        ? 'bg-yellow-500/20 text-yellow-400'
                        : 'bg-gray-500/20 text-gray-400'
                    }`}>
                      {appointment.status === 'confirmed' ? 'مؤكد' : appointment.status === 'pending' ? 'قيد الانتظار' : appointment.status}
                    </span>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-white/40">لا توجد مواعيد اليوم</div>
              )}
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white">الأطباء</h3>
              <button
                onClick={() => navigate('/clinic/doctors/add')}
                className="btn-secondary text-sm"
              >
                + إضافة دكتور
              </button>
            </div>
            <div className="space-y-3">
              {doctors.length > 0 ? (
                doctors.slice(0, 5).map((doctor, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full gradient-primary flex items-center justify-center">
                        <UserCog size={20} className="text-white" />
                      </div>
                      <div>
                        <div className="text-sm font-bold text-white">{doctor.name}</div>
                        <div className="text-xs text-white/60">{doctor.specialty}</div>
                      </div>
                    </div>
                    <div className="text-xs text-white/60">{doctor.consultation_fee} ج.م</div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8">
                  <UserCog className="w-12 h-12 text-white/20 mx-auto mb-3" />
                  <p className="text-white/40 mb-3">لا يوجد أطباء بعد</p>
                  <button
                    onClick={() => navigate('/clinic/doctors/add')}
                    className="btn-primary text-sm"
                  >
                    إضافة أول دكتور
                  </button>
                </div>
              )}
              {doctors.length > 5 && (
                <button
                  onClick={() => navigate('/clinic/doctors')}
                  className="w-full text-center text-[#00d2ff] hover:underline text-sm mt-3"
                >
                  عرض جميع الأطباء
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </ClinicLayout>
  );
};
