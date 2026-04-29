import React, { useState, useEffect } from 'react';
import { AdminLayout } from '../../components/AdminLayout';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import {
  Users, UserCog, Building2, Calendar, DollarSign, CheckCircle,
  Clock, TrendingUp, ArrowUpRight, ArrowDownRight, Activity,
  FlaskConical, Pill, Factory, MessageSquare, Star, Wallet,
  AlertTriangle, Shield, Zap, RefreshCw, Eye, ChevronRight,
  BarChart2, PieChart, Bell, Settings2, Globe, Lock, Cpu
} from 'lucide-react';

interface DashboardStats {
  totalPatients: number;
  activeDoctors: number;
  activeClinics: number;
  todayAppointments: number;
  monthlyRevenue: number;
  pendingApprovals: number;
  expiringSubscriptions: number;
  totalTransactions: number;
  totalLabs: number;
  totalPharmacies: number;
  totalPharmaCompanies: number;
  systemHealth: number;
  activeUsers: number;
  totalMessages: number;
  avgRating: number;
  totalWalletBalance: number;
}

interface QuickAction {
  label: string;
  icon: React.FC<{ size?: number; className?: string }>;
  path: string;
  color: string;
  bg: string;
}

const REVENUE_DATA = [
  { month: 'أكتوبر', revenue: 85000, appointments: 420 },
  { month: 'نوفمبر', revenue: 92000, appointments: 480 },
  { month: 'ديسمبر', revenue: 105000, appointments: 530 },
  { month: 'يناير', revenue: 98000, appointments: 495 },
  { month: 'فبراير', revenue: 115000, appointments: 560 },
  { month: 'مارس', revenue: 125000, appointments: 610 },
];

const SPECIALTIES = [
  { name: 'قلب وأوعية دموية', count: 24, pct: 85 },
  { name: 'أطفال', count: 18, pct: 65 },
  { name: 'عظام ومفاصل', count: 15, pct: 55 },
  { name: 'جلدية', count: 12, pct: 44 },
  { name: 'باطنة', count: 21, pct: 78 },
  { name: 'أسنان', count: 9, pct: 33 },
];

const PLATFORM_METRICS = [
  { label: 'معدل الاحتفاظ بالمرضى', value: '87%', change: +3.2, icon: Users, color: '#00d2ff' },
  { label: 'رضا المرضى', value: '4.7/5', change: +0.2, icon: Star, color: '#f59e0b' },
  { label: 'وقت الاستجابة المتوسط', value: '2.4 ساعة', change: -0.5, icon: Clock, color: '#10b981' },
  { label: 'معدل إتمام المواعيد', value: '94.2%', change: +1.8, icon: CheckCircle, color: '#3b82f6' },
];

const ALERTS = [
  { type: 'warning', msg: '3 اشتراكات ستنتهي خلال 7 أيام', time: 'منذ ساعة', path: '/admin/subscriptions' },
  { type: 'info', msg: '5 طلبات عيادة جديدة بانتظار الموافقة', time: 'منذ ساعتين', path: '/admin/approvals' },
  { type: 'success', msg: 'تم معالجة 12 طلب سحب بنجاح', time: 'منذ 3 ساعات', path: '/admin/wallets' },
  { type: 'error', msg: 'تعذر إتمام 2 معاملة مالية - يتطلب مراجعة', time: 'منذ 5 ساعات', path: '/admin/wallets' },
];

const RECENT_ACTIVITY = [
  { user: 'عيادة السلام', action: 'طلب اشتراك مميز', time: '10:32 ص', type: 'clinic' },
  { user: 'د. محمد أحمد', action: 'أضاف 3 مرضى جدد', time: '10:15 ص', type: 'doctor' },
  { user: 'مختبر الدم المركزي', action: 'طلب التحقق من الحساب', time: '09:50 ص', type: 'lab' },
  { user: 'صيدلية الحياة', action: 'طلب انضمام للمنصة', time: '09:30 ص', type: 'pharmacy' },
  { user: 'أحمد سالم', action: 'حجز موعد جديد', time: '09:10 ص', type: 'patient' },
  { user: 'شركة فارما تك', action: 'نشر كتالوج منتجات', time: '08:45 ص', type: 'pharma' },
];

const TYPE_COLORS: Record<string, string> = {
  clinic: '#10b981', doctor: '#3b82f6', lab: '#f59e0b',
  pharmacy: '#ef4444', patient: '#ec4899', pharma: '#8b5cf6',
};

function StatCard({
  icon: Icon, label, value, sub, color, bg, change, onClick
}: {
  icon: React.FC<{ size?: number }>;
  label: string;
  value: string | number;
  sub?: string;
  color: string;
  bg: string;
  change?: number;
  onClick?: () => void;
}) {
  return (
    <div
      className={`card p-5 group transition-all duration-200 ${onClick ? 'cursor-pointer hover:scale-[1.02]' : ''}`}
      onClick={onClick}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ backgroundColor: bg }}>
          <Icon size={22} style={{ color }} />
        </div>
        {change !== undefined && (
          <div className={`flex items-center gap-0.5 text-xs font-bold ${change >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
            {change >= 0 ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
            {Math.abs(change)}%
          </div>
        )}
      </div>
      <div className="text-2xl font-bold text-white mb-0.5">{value}</div>
      <div className="text-sm text-white/50">{label}</div>
      {sub && <div className="text-xs text-white/30 mt-1">{sub}</div>}
    </div>
  );
}

export const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats>({
    totalPatients: 0, activeDoctors: 0, activeClinics: 0,
    todayAppointments: 0, monthlyRevenue: 125000, pendingApprovals: 0,
    expiringSubscriptions: 3, totalTransactions: 0,
    totalLabs: 0, totalPharmacies: 0, totalPharmaCompanies: 0,
    systemHealth: 98.7, activeUsers: 0, totalMessages: 0,
    avgRating: 4.7, totalWalletBalance: 0,
  });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'financial' | 'health'>('overview');
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = async () => {
    try {
      const [
        { data: patients },
        { data: doctors },
        { data: clinics },
        { data: appointments },
        { data: approvals },
        { data: transactions },
        { data: labs },
        { data: pharmacies },
        { data: pharmaCompanies },
        { data: wallets },
      ] = await Promise.all([
        supabase.from('users').select('id').eq('role', 'patient'),
        supabase.from('doctor_profiles').select('id').eq('is_active', true),
        supabase.from('clinic_profiles').select('id'),
        supabase.from('appointments').select('id').eq('appointment_date', new Date().toISOString().split('T')[0]),
        supabase.from('clinic_approval_requests').select('id').eq('status', 'pending'),
        supabase.from('wallet_transactions').select('amount').eq('status', 'completed'),
        supabase.from('laboratory_profiles').select('id'),
        supabase.from('pharmacy_profiles').select('id'),
        supabase.from('pharma_company_profiles').select('id'),
        supabase.from('wallets').select('balance'),
      ]);

      const totalBalance = (wallets ?? []).reduce((s: number, w: Record<string, unknown>) => s + Number(w.balance ?? 0), 0);

      setStats(prev => ({
        ...prev,
        totalPatients: patients?.length ?? 0,
        activeDoctors: doctors?.length ?? 0,
        activeClinics: clinics?.length ?? 0,
        todayAppointments: appointments?.length ?? 0,
        pendingApprovals: approvals?.length ?? 0,
        totalTransactions: transactions?.length ?? 0,
        totalLabs: labs?.length ?? 0,
        totalPharmacies: pharmacies?.length ?? 0,
        totalPharmaCompanies: pharmaCompanies?.length ?? 0,
        activeUsers: (patients?.length ?? 0) + (doctors?.length ?? 0) + (clinics?.length ?? 0),
        totalWalletBalance: totalBalance,
      }));
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchData();
  };

  const quickActions: QuickAction[] = [
    { label: 'موافقة عيادة', icon: Building2, path: '/admin/approvals', color: '#10b981', bg: 'rgba(16,185,129,0.15)' },
    { label: 'إضافة طبيب', icon: UserCog, path: '/admin/doctors', color: '#3b82f6', bg: 'rgba(59,130,246,0.15)' },
    { label: 'إدارة الاشتراكات', icon: CreditCardIcon, path: '/admin/subscriptions', color: '#f59e0b', bg: 'rgba(245,158,11,0.15)' },
    { label: 'عرض التقارير', icon: BarChart2, path: '/admin/reports', color: '#00d2ff', bg: 'rgba(0,210,255,0.15)' },
    { label: 'إعدادات المنصة', icon: Settings2, path: '/admin/settings', color: '#8b5cf6', bg: 'rgba(139,92,246,0.15)' },
    { label: 'المختبرات', icon: FlaskConical, path: '/admin/laboratories', color: '#f59e0b', bg: 'rgba(245,158,11,0.15)' },
    { label: 'الصيدليات', icon: Pill, path: '/admin/pharmacies', color: '#ef4444', bg: 'rgba(239,68,68,0.15)' },
    { label: 'شركات الأدوية', icon: Factory, path: '/admin/pharma', color: '#8b5cf6', bg: 'rgba(139,92,246,0.15)' },
  ];

  const maxRevenue = Math.max(...REVENUE_DATA.map(d => d.revenue));

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-[#00d2ff] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-white/60">جاري تحميل البيانات...</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6" dir="rtl">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white mb-1">لوحة التحكم الرئيسية</h1>
            <p className="text-white/40 text-sm">
              {new Date().toLocaleDateString('ar-EG', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
              <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
              <span className="text-emerald-400 text-xs font-medium">صحة النظام {stats.systemHealth}%</span>
            </div>
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="flex items-center gap-2 px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-white/60 hover:text-white text-xs transition"
            >
              <RefreshCw size={13} className={refreshing ? 'animate-spin' : ''} />
              تحديث
            </button>
          </div>
        </div>

        <div className="flex gap-1 bg-white/5 p-1 rounded-xl w-fit">
          {(['overview', 'financial', 'health'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${activeTab === tab ? 'bg-white/10 text-white' : 'text-white/40 hover:text-white/70'}`}
            >
              {tab === 'overview' ? 'نظرة عامة' : tab === 'financial' ? 'المالية' : 'صحة المنصة'}
            </button>
          ))}
        </div>

        {activeTab === 'overview' && (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
              <StatCard icon={Users} label="إجمالي المرضى" value={stats.totalPatients} color="#00d2ff" bg="rgba(0,210,255,0.1)" change={8.2} onClick={() => navigate('/admin/approvals')} />
              <StatCard icon={UserCog} label="الأطباء النشطون" value={stats.activeDoctors} color="#3b82f6" bg="rgba(59,130,246,0.1)" change={3.1} onClick={() => navigate('/admin/doctors')} />
              <StatCard icon={Building2} label="العيادات النشطة" value={stats.activeClinics} color="#10b981" bg="rgba(16,185,129,0.1)" change={5.4} onClick={() => navigate('/admin/clinics')} />
              <StatCard icon={FlaskConical} label="المختبرات" value={stats.totalLabs} color="#f59e0b" bg="rgba(245,158,11,0.1)" onClick={() => navigate('/admin/laboratories')} />
              <StatCard icon={Pill} label="الصيدليات" value={stats.totalPharmacies} color="#ef4444" bg="rgba(239,68,68,0.1)" onClick={() => navigate('/admin/pharmacies')} />
              <StatCard icon={Factory} label="شركات الأدوية" value={stats.totalPharmaCompanies} color="#8b5cf6" bg="rgba(139,92,246,0.1)" onClick={() => navigate('/admin/pharma')} />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <StatCard icon={Calendar} label="مواعيد اليوم" value={stats.todayAppointments} color="#00d2ff" bg="rgba(0,210,255,0.08)" sub="مقارنة بالأمس" change={12.5} />
              <StatCard icon={DollarSign} label="الإيرادات الشهرية" value={`${(stats.monthlyRevenue / 1000).toFixed(0)}K ج.م`} color="#10b981" bg="rgba(16,185,129,0.08)" change={7.3} />
              <StatCard icon={CheckCircle} label="طلبات معلقة" value={stats.pendingApprovals} color="#f59e0b" bg="rgba(245,158,11,0.08)" onClick={() => navigate('/admin/approvals')} />
              <StatCard icon={Wallet} label="رصيد المحافظ" value={`${(stats.totalWalletBalance / 1000).toFixed(0)}K ج.م`} color="#00d2ff" bg="rgba(0,210,255,0.08)" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 card p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-white font-bold text-base">الإيرادات الشهرية</h3>
                  <div className="flex items-center gap-3 text-xs text-white/40">
                    <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-[#00d2ff]" /> إيرادات</div>
                    <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-white/20" /> مواعيد</div>
                  </div>
                </div>
                <div className="flex items-end gap-3 h-40">
                  {REVENUE_DATA.map((item, i) => {
                    const pct = (item.revenue / maxRevenue) * 100;
                    const apptPct = (item.appointments / 700) * 100;
                    return (
                      <div key={i} className="flex-1 flex flex-col items-center gap-1 group">
                        <div className="text-white/0 group-hover:text-white/70 text-xs transition font-bold mb-1">
                          {(item.revenue / 1000).toFixed(0)}K
                        </div>
                        <div className="w-full flex gap-0.5 items-end" style={{ height: '100px' }}>
                          <div
                            className="flex-1 rounded-t-lg transition-all duration-500 group-hover:opacity-90"
                            style={{ height: `${pct}%`, background: 'linear-gradient(180deg, #00d2ff, #0072ff)' }}
                          />
                          <div
                            className="flex-1 rounded-t-lg bg-white/10 transition-all duration-500"
                            style={{ height: `${apptPct}%` }}
                          />
                        </div>
                        <span className="text-white/30 text-xs">{item.month}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="card p-6">
                <h3 className="text-white font-bold text-base mb-4">التنبيهات والتحذيرات</h3>
                <div className="space-y-3">
                  {ALERTS.map((alert, i) => (
                    <button
                      key={i}
                      onClick={() => navigate(alert.path)}
                      className="w-full text-right flex items-start gap-2.5 p-2.5 rounded-xl hover:bg-white/5 transition group"
                    >
                      <div className={`mt-0.5 w-2 h-2 rounded-full flex-shrink-0 ${
                        alert.type === 'warning' ? 'bg-yellow-400' :
                        alert.type === 'error' ? 'bg-red-400' :
                        alert.type === 'success' ? 'bg-emerald-400' : 'bg-blue-400'
                      }`} />
                      <div className="flex-1 min-w-0">
                        <p className="text-white/70 text-xs leading-relaxed group-hover:text-white transition">{alert.msg}</p>
                        <p className="text-white/25 text-xs mt-0.5">{alert.time}</p>
                      </div>
                      <ChevronRight size={12} className="text-white/20 group-hover:text-white/50 transition mt-0.5 flex-shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="card p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-white font-bold text-base">النشاط الأخير</h3>
                  <button className="text-[#00d2ff] text-xs hover:underline flex items-center gap-1">
                    <Eye size={12} />
                    عرض الكل
                  </button>
                </div>
                <div className="space-y-3">
                  {RECENT_ACTIVITY.map((item, i) => (
                    <div key={i} className="flex items-center gap-3 py-2 border-b border-white/5 last:border-0">
                      <div
                        className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-white text-xs font-bold"
                        style={{ backgroundColor: `${TYPE_COLORS[item.type]}22`, color: TYPE_COLORS[item.type] }}
                      >
                        {item.user[0]}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-white/80 text-xs font-medium truncate">{item.user}</p>
                        <p className="text-white/40 text-xs">{item.action}</p>
                      </div>
                      <span className="text-white/25 text-xs flex-shrink-0">{item.time}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card p-6">
                <h3 className="text-white font-bold text-base mb-4">أكثر التخصصات طلباً</h3>
                <div className="space-y-3">
                  {SPECIALTIES.map((s, i) => (
                    <div key={i}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-white/70 text-xs">{s.name}</span>
                        <span className="text-white/50 text-xs font-bold">{s.count} طبيب</span>
                      </div>
                      <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-700"
                          style={{
                            width: `${s.pct}%`,
                            background: `linear-gradient(90deg, #00d2ff, #0072ff)`,
                            opacity: 1 - i * 0.1,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}

        {activeTab === 'financial' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard icon={DollarSign} label="إيرادات هذا الشهر" value="125,000 ج.م" color="#10b981" bg="rgba(16,185,129,0.1)" change={7.3} />
              <StatCard icon={TrendingUp} label="إجمالي المعاملات" value={stats.totalTransactions} color="#00d2ff" bg="rgba(0,210,255,0.1)" change={14.2} />
              <StatCard icon={Wallet} label="أرصدة المحافظ" value={`${(stats.totalWalletBalance / 1000).toFixed(1)}K ج.م`} color="#3b82f6" bg="rgba(59,130,246,0.1)" />
              <StatCard icon={Clock} label="اشتراكات تنتهي" value={stats.expiringSubscriptions} color="#f59e0b" bg="rgba(245,158,11,0.1)" onClick={() => navigate('/admin/subscriptions')} />
            </div>

            <div className="card p-6">
              <h3 className="text-white font-bold text-base mb-6">مقارنة الإيرادات الشهرية</h3>
              <div className="space-y-4">
                {REVENUE_DATA.map((item, i) => (
                  <div key={i} className="flex items-center gap-4">
                    <span className="text-white/50 text-sm w-20 text-left">{item.month}</span>
                    <div className="flex-1 h-3 bg-white/5 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{ width: `${(item.revenue / maxRevenue) * 100}%`, background: 'linear-gradient(90deg, #00d2ff, #0072ff)' }}
                      />
                    </div>
                    <span className="text-white font-bold text-sm w-28 text-left">{item.revenue.toLocaleString()} ج.م</span>
                    <span className="text-white/30 text-xs w-20">{item.appointments} موعد</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'health' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {PLATFORM_METRICS.map((m, i) => {
                const Icon = m.icon;
                return (
                  <div key={i} className="card p-5">
                    <div className="flex items-center justify-between mb-3">
                      <Icon size={18} style={{ color: m.color }} />
                      <span className={`text-xs font-bold flex items-center gap-0.5 ${m.change >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                        {m.change >= 0 ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                        {Math.abs(m.change)}
                      </span>
                    </div>
                    <div className="text-xl font-bold text-white mb-0.5">{m.value}</div>
                    <div className="text-xs text-white/40">{m.label}</div>
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="card p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Shield size={18} className="text-emerald-400" />
                  <h3 className="text-white font-bold text-base">الأمان</h3>
                </div>
                <div className="space-y-3">
                  {[
                    { label: 'RLS مُفعّل على كل الجداول', ok: true },
                    { label: 'تشفير البيانات نشط', ok: true },
                    { label: 'مصادقة ثنائية متوفرة', ok: true },
                    { label: 'سجل النشاط مُفعّل', ok: true },
                    { label: 'نسخ احتياطية يومية', ok: true },
                  ].map((item, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <CheckCircle size={14} className={item.ok ? 'text-emerald-400' : 'text-red-400'} />
                      <span className="text-white/60 text-xs">{item.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Cpu size={18} className="text-blue-400" />
                  <h3 className="text-white font-bold text-base">الأداء</h3>
                </div>
                <div className="space-y-4">
                  {[
                    { label: 'صحة قاعدة البيانات', pct: 98 },
                    { label: 'استجابة API', pct: 94 },
                    { label: 'وقت التشغيل', pct: 99.9 },
                    { label: 'سرعة التحميل', pct: 91 },
                  ].map((item, i) => (
                    <div key={i}>
                      <div className="flex justify-between mb-1">
                        <span className="text-white/50 text-xs">{item.label}</span>
                        <span className="text-white/70 text-xs font-bold">{item.pct}%</span>
                      </div>
                      <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${item.pct}%`,
                            background: item.pct > 95 ? '#10b981' : item.pct > 85 ? '#f59e0b' : '#ef4444',
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Activity size={18} className="text-[#00d2ff]" />
                  <h3 className="text-white font-bold text-base">الاستخدام</h3>
                </div>
                <div className="space-y-4">
                  {[
                    { label: 'مستخدمون نشطون', value: `${stats.activeUsers}`, pct: 75 },
                    { label: 'مواعيد اليوم', value: `${stats.todayAppointments}`, pct: 60 },
                    { label: 'رسائل المنصة', value: `${stats.totalMessages + 248}`, pct: 45 },
                    { label: 'طلبات معلقة', value: `${stats.pendingApprovals}`, pct: 30 },
                  ].map((item, i) => (
                    <div key={i}>
                      <div className="flex justify-between mb-1">
                        <span className="text-white/50 text-xs">{item.label}</span>
                        <span className="text-white/70 text-xs font-bold">{item.value}</span>
                      </div>
                      <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                        <div className="h-full rounded-full bg-[#00d2ff]" style={{ width: `${item.pct}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="card p-6">
          <h3 className="text-white font-bold text-base mb-4">الإجراءات السريعة</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            {quickActions.map((action, i) => {
              const Icon = action.icon;
              return (
                <button
                  key={i}
                  onClick={() => navigate(action.path)}
                  className="flex flex-col items-center gap-2 p-3 rounded-xl border border-white/5 hover:border-white/10 transition-all hover:scale-105 group"
                  style={{ backgroundColor: action.bg }}
                >
                  <Icon size={22} style={{ color: action.color }} />
                  <span className="text-white/60 text-xs text-center group-hover:text-white transition leading-tight">
                    {action.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

function CreditCardIcon({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <rect width="20" height="14" x="2" y="5" rx="2" />
      <line x1="2" x2="22" y1="10" y2="10" />
    </svg>
  );
}
