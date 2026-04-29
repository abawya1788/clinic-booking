import React, { useState } from 'react';
import { ClinicLayout } from '../../components/ClinicLayout';
import {
  BarChart3, TrendingUp, TrendingDown, Users, Calendar,
  DollarSign, Star, Clock, ArrowUpRight, ArrowDownRight,
  Activity, UserCog, Target, Award
} from 'lucide-react';

type Period = 'week' | 'month' | 'quarter';

interface MetricCard {
  label: string;
  value: string;
  change: number;
  Icon: React.FC<{ size?: number; className?: string }>;
  color: string;
}

const WEEKLY_DATA = [
  { day: 'السبت', appointments: 12, revenue: 1800, newPatients: 3 },
  { day: 'الأحد', appointments: 18, revenue: 2700, newPatients: 5 },
  { day: 'الاثنين', appointments: 22, revenue: 3300, newPatients: 7 },
  { day: 'الثلاثاء', appointments: 16, revenue: 2400, newPatients: 4 },
  { day: 'الأربعاء', appointments: 25, revenue: 3750, newPatients: 8 },
  { day: 'الخميس', appointments: 20, revenue: 3000, newPatients: 6 },
  { day: 'الجمعة', appointments: 8, revenue: 1200, newPatients: 2 },
];

const MONTHLY_DATA = [
  { day: 'يناير', appointments: 320, revenue: 48000, newPatients: 65 },
  { day: 'فبراير', appointments: 290, revenue: 43500, newPatients: 58 },
  { day: 'مارس', appointments: 380, revenue: 57000, newPatients: 78 },
  { day: 'أبريل', appointments: 410, revenue: 61500, newPatients: 85 },
];

const DOCTOR_PERFORMANCE = [
  { name: 'د. محمد الأحمد', specialty: 'باطنية', appointments: 142, revenue: 21300, rating: 4.9, satisfaction: 96 },
  { name: 'د. سارة العمر', specialty: 'أطفال', appointments: 118, revenue: 17700, rating: 4.7, satisfaction: 92 },
  { name: 'د. خالد النجار', specialty: 'قلب', appointments: 95, revenue: 14250, rating: 4.8, satisfaction: 94 },
  { name: 'د. فاطمة الزهراني', specialty: 'نساء وتوليد', appointments: 87, revenue: 13050, rating: 4.6, satisfaction: 89 },
];

const APPOINTMENT_TYPES = [
  { type: 'كشف جديد', count: 185, color: '#00d2ff' },
  { type: 'متابعة', count: 240, color: '#10b981' },
  { type: 'استشارة', count: 65, color: '#f59e0b' },
  { type: 'طارئ', count: 28, color: '#ef4444' },
];

const PATIENT_AGE_GROUPS = [
  { group: 'أقل من 18', count: 95, pct: 18 },
  { group: '18-35', count: 168, pct: 31 },
  { group: '36-50', count: 185, pct: 34 },
  { group: '51-65', count: 75, pct: 14 },
  { group: 'أكثر من 65', count: 19, pct: 3 },
];

export const ClinicAnalytics: React.FC = () => {
  const [period, setPeriod] = useState<Period>('month');

  const chartData = period === 'week' ? WEEKLY_DATA : period === 'month' ? MONTHLY_DATA : MONTHLY_DATA;
  const maxAppointments = Math.max(...chartData.map(d => d.appointments));
  const maxRevenue = Math.max(...chartData.map(d => d.revenue));
  const totalAppointments = chartData.reduce((a, d) => a + d.appointments, 0);
  const totalRevenue = chartData.reduce((a, d) => a + d.revenue, 0);
  const totalNew = chartData.reduce((a, d) => a + d.newPatients, 0);

  const metrics: MetricCard[] = [
    { label: 'إجمالي المواعيد', value: totalAppointments.toLocaleString('ar-EG'), change: 12.5, Icon: Calendar, color: '#00d2ff' },
    { label: 'الإيرادات', value: `${(totalRevenue / 1000).toFixed(1)}k ج.م`, change: 8.3, Icon: DollarSign, color: '#10b981' },
    { label: 'مرضى جدد', value: totalNew.toLocaleString('ar-EG'), change: 15.2, Icon: Users, color: '#f59e0b' },
    { label: 'متوسط التقييم', value: '4.8 / 5', change: 2.1, Icon: Star, color: '#f59e0b' },
    { label: 'معدل الإلغاء', value: '6.2%', change: -1.5, Icon: Activity, color: '#ef4444' },
    { label: 'متوسط وقت الانتظار', value: '18 دقيقة', change: -5.3, Icon: Clock, color: '#8b5cf6' },
  ];

  return (
    <ClinicLayout>
      <div className="space-y-6" dir="rtl">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h2 className="text-3xl font-bold text-white">تحليلات العيادة</h2>
            <p className="text-white/50 mt-1">تقارير الأداء والإيرادات التفصيلية</p>
          </div>
          <div className="flex gap-2 bg-white/5 p-1 rounded-xl">
            {([['week', 'أسبوع'], ['month', 'شهر'], ['quarter', 'ربع سنة']] as const).map(([v, l]) => (
              <button
                key={v}
                onClick={() => setPeriod(v)}
                className={`px-4 py-1.5 rounded-lg text-sm font-medium transition ${period === v ? 'bg-[#00d2ff]/20 text-[#00d2ff]' : 'text-white/50 hover:text-white'}`}
              >
                {l}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {metrics.map((m, i) => {
            const Icon = m.Icon;
            const isUp = m.change >= 0;
            const isGoodDown = m.label.includes('إلغاء') || m.label.includes('انتظار');
            const isPositive = isGoodDown ? !isUp : isUp;
            return (
              <div key={i} className="card p-5">
                <div className="flex items-center justify-between mb-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${m.color}18` }}>
                    <Icon size={18} style={{ color: m.color }} />
                  </div>
                  <div className={`flex items-center gap-1 text-xs font-bold ${isPositive ? 'text-green-400' : 'text-red-400'}`}>
                    {isUp ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                    {Math.abs(m.change)}%
                  </div>
                </div>
                <div className="text-2xl font-bold text-white mb-1">{m.value}</div>
                <div className="text-white/45 text-xs">{m.label}</div>
              </div>
            );
          })}
        </div>

        <div className="card p-5">
          <h3 className="text-white font-bold mb-5">المواعيد والإيرادات</h3>
          <div className="space-y-3">
            {chartData.map((d, i) => (
              <div key={i} className="flex items-center gap-3">
                <span className="text-white/50 text-xs w-16 flex-shrink-0 text-left">{d.day}</span>
                <div className="flex-1 space-y-1">
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-3 bg-white/5 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{ width: `${(d.appointments / maxAppointments) * 100}%`, background: 'linear-gradient(90deg, #00d2ff, #0072ff)' }}
                      />
                    </div>
                    <span className="text-xs text-white/50 w-8 text-left">{d.appointments}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-2 bg-white/5 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all bg-green-400/60"
                        style={{ width: `${(d.revenue / maxRevenue) * 100}%` }}
                      />
                    </div>
                    <span className="text-xs text-white/30 w-16 text-left">{d.revenue.toLocaleString('ar-EG')}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="flex gap-4 mt-4 pt-4 border-t border-white/5">
            <div className="flex items-center gap-2 text-xs text-white/40">
              <div className="w-3 h-3 rounded-full" style={{ background: 'linear-gradient(90deg, #00d2ff, #0072ff)' }} />
              المواعيد
            </div>
            <div className="flex items-center gap-2 text-xs text-white/40">
              <div className="w-3 h-3 rounded-full bg-green-400/60" />
              الإيرادات
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card p-5">
            <h3 className="text-white font-bold mb-4 flex items-center gap-2">
              <UserCog size={18} className="text-[#00d2ff]" />
              أداء الأطباء
            </h3>
            <div className="space-y-4">
              {DOCTOR_PERFORMANCE.map((doc, i) => (
                <div key={i} className="flex items-center gap-3 p-3 bg-white/3 rounded-xl">
                  <div className="w-9 h-9 rounded-full gradient-primary flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                    {i + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-white text-sm font-semibold truncate">{doc.name}</span>
                      <div className="flex items-center gap-1 text-yellow-400 text-xs flex-shrink-0">
                        <Star size={11} fill="currentColor" />
                        {doc.rating}
                      </div>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-white/40">
                      <span>{doc.appointments} موعد</span>
                      <span>{doc.revenue.toLocaleString('ar-EG')} ج.م</span>
                      <span>{doc.satisfaction}% رضا</span>
                    </div>
                    <div className="mt-1.5 h-1 bg-white/5 rounded-full overflow-hidden">
                      <div className="h-full rounded-full bg-[#00d2ff]/60" style={{ width: `${doc.satisfaction}%` }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <div className="card p-5">
              <h3 className="text-white font-bold mb-4 flex items-center gap-2">
                <Target size={18} className="text-[#00d2ff]" />
                أنواع المواعيد
              </h3>
              <div className="space-y-3">
                {APPOINTMENT_TYPES.map((t, i) => {
                  const total = APPOINTMENT_TYPES.reduce((a, x) => a + x.count, 0);
                  const pct = Math.round((t.count / total) * 100);
                  return (
                    <div key={i}>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="text-white/70">{t.type}</span>
                        <span className="text-white/40">{t.count} ({pct}%)</span>
                      </div>
                      <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: t.color }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="card p-5">
              <h3 className="text-white font-bold mb-4 flex items-center gap-2">
                <Users size={18} className="text-[#00d2ff]" />
                توزيع أعمار المرضى
              </h3>
              <div className="space-y-3">
                {PATIENT_AGE_GROUPS.map((g, i) => (
                  <div key={i}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="text-white/70">{g.group}</span>
                      <span className="text-white/40">{g.count} ({g.pct}%)</span>
                    </div>
                    <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                      <div className="h-full rounded-full bg-[#00d2ff]/60" style={{ width: `${g.pct}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="card p-5">
          <h3 className="text-white font-bold mb-4 flex items-center gap-2">
            <Award size={18} className="text-[#00d2ff]" />
            مؤشرات الجودة
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'رضا المرضى', value: 92, color: '#10b981' },
              { label: 'معدل العودة', value: 78, color: '#00d2ff' },
              { label: 'الالتزام بالمواعيد', value: 94, color: '#3b82f6' },
              { label: 'استكمال العلاج', value: 86, color: '#f59e0b' },
            ].map((kpi, i) => (
              <div key={i} className="text-center p-4 bg-white/3 rounded-xl">
                <div className="relative w-20 h-20 mx-auto mb-3">
                  <svg className="w-20 h-20 -rotate-90" viewBox="0 0 36 36">
                    <circle cx="18" cy="18" r="15.9" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="3" />
                    <circle
                      cx="18" cy="18" r="15.9" fill="none"
                      stroke={kpi.color} strokeWidth="3" strokeLinecap="round"
                      strokeDasharray={`${kpi.value} 100`}
                      style={{ transition: 'stroke-dasharray 1s ease' }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-lg font-bold text-white">{kpi.value}%</span>
                  </div>
                </div>
                <p className="text-white/60 text-xs">{kpi.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </ClinicLayout>
  );
};
