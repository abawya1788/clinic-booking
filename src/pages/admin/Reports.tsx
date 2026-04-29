import React, { useState, useMemo, useCallback } from 'react';
import { AdminLayout } from '../../components/AdminLayout';
import {
  TrendingUp,
  Calendar,
  Download,
  Filter,
  DollarSign,
  CalendarCheck,
  Users,
  Building2,
  ChevronDown,
  BarChart2,
  ArrowUpRight,
  Wallet,
  Sparkles,
  Brain,
  Clock,
  PieChart,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';
import { getAIAnalyticsSummary } from '../../services/aiService';

type ReportType = 'revenue' | 'subscriptions' | 'bookings' | 'users' | 'wallets' | 'ai';
type PeriodType = 'today' | 'week' | 'month' | 'year' | 'custom';

const MONTHLY_REVENUE = [
  { month: 'يناير', value: 6200 },
  { month: 'فبراير', value: 7000 },
  { month: 'مارس', value: 7800 },
  { month: 'أبريل', value: 8500 },
  { month: 'مايو', value: 9500 },
  { month: 'يونيو', value: 11000 },
];

const MOCK_REVENUE_DETAILS = [
  { date: '2026-04-01', source: 'اشتراكات', amount: 5000, percentage: 45 },
  { date: '2026-04-01', source: 'عمولة حجوزات', amount: 1200, percentage: 11 },
  { date: '2026-04-02', source: 'اشتراكات', amount: 3000, percentage: 27 },
  { date: '2026-04-02', source: 'عمولة حجوزات', amount: 800, percentage: 7 },
  { date: '2026-04-03', source: 'اشتراكات', amount: 4500, percentage: 40 },
  { date: '2026-04-03', source: 'عمولة حجوزات', amount: 1100, percentage: 10 },
];

const MOCK_SUBSCRIPTION_DETAILS = [
  { date: '2026-04-01', plan: 'أساسي', count: 12, amount: 2400 },
  { date: '2026-04-02', plan: 'مميز', count: 8, amount: 3200 },
  { date: '2026-04-03', plan: 'أساسي', count: 15, amount: 3000 },
  { date: '2026-04-03', plan: 'مميز', count: 5, amount: 2000 },
];

const MOCK_BOOKING_DETAILS = [
  { date: '2026-04-01', clinic: 'عيادة النور', count: 35, revenue: 1750 },
  { date: '2026-04-02', clinic: 'مستشفى الأمل', count: 28, revenue: 1400 },
  { date: '2026-04-03', clinic: 'عيادة النور', count: 42, revenue: 2100 },
  { date: '2026-04-03', clinic: 'مستشفى الأمل', count: 19, revenue: 950 },
];

const MONTHLY_BOOKINGS = [
  { month: 'يناير', value: 180 },
  { month: 'فبراير', value: 210 },
  { month: 'مارس', value: 240 },
  { month: 'أبريل', value: 195 },
  { month: 'مايو', value: 270 },
  { month: 'يونيو', value: 310 },
];

const MONTHLY_USERS = [
  { month: 'يناير', value: 320 },
  { month: 'فبراير', value: 410 },
  { month: 'مارس', value: 380 },
  { month: 'أبريل', value: 500 },
  { month: 'مايو', value: 460 },
  { month: 'يونيو', value: 580 },
];

const MOCK_WALLET_BALANCES = [
  { name: 'منصة', balance: 125000, color: '#3b82f6', bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-100' },
  { name: 'عيادات', balance: 450000, color: '#14b8a6', bg: 'bg-teal-50', text: 'text-teal-700', border: 'border-teal-100' },
  { name: 'أطباء', balance: 120000, color: '#f59e0b', bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-100' },
  { name: 'صيدليات', balance: 80000, color: '#10b981', bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-100' },
  { name: 'مختبرات', balance: 60000, color: '#ef4444', bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-100' },
  { name: 'شركات أدوية', balance: 225000, color: '#64748b', bg: 'bg-slate-50', text: 'text-slate-700', border: 'border-slate-100' },
];

const CLINICS = ['الكل', 'عيادة النور', 'مستشفى الأمل', 'عيادة الشروق', 'مركز الصحة'];

const REPORT_TYPES: { value: ReportType; label: string }[] = [
  { value: 'revenue', label: 'إيرادات المنصة' },
  { value: 'subscriptions', label: 'الاشتراكات' },
  { value: 'bookings', label: 'الحجوزات' },
  { value: 'users', label: 'المستخدمين' },
  { value: 'wallets', label: 'المحافظ' },
  { value: 'ai', label: '✨ تحليلات ذكاء اصطناعي' },
];

const PERIOD_TYPES: { value: PeriodType; label: string }[] = [
  { value: 'today', label: 'اليوم' },
  { value: 'week', label: 'هذا الأسبوع' },
  { value: 'month', label: 'هذا الشهر' },
  { value: 'year', label: 'هذا العام' },
  { value: 'custom', label: 'مخصص' },
];

export const Reports: React.FC = () => {
  const [reportType, setReportType] = useState<ReportType>('revenue');
  const [period, setPeriod] = useState<PeriodType>('month');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [clinic, setClinic] = useState('الكل');
  const [applied, setApplied] = useState(false);

  const handleApply = () => setApplied(true);

  const isWallets = reportType === 'wallets';
  const isAI = reportType === 'ai';

  const chartData = useMemo(() => {
    if (reportType === 'bookings') return MONTHLY_BOOKINGS;
    if (reportType === 'users') return MONTHLY_USERS;
    return MONTHLY_REVENUE;
  }, [reportType]);

  const maxVal = Math.max(...chartData.map((d) => d.value));
  const chartHeight = 180;

  const tableContent = useMemo(() => {
    if (reportType === 'subscriptions') return 'subscriptions';
    if (reportType === 'bookings') return 'bookings';
    return 'revenue';
  }, [reportType]);

  const chartLabel = useMemo(() => {
    if (reportType === 'bookings') return 'عدد الحجوزات';
    if (reportType === 'users') return 'عدد المستخدمين';
    return 'الإيرادات (ج.م)';
  }, [reportType]);

  const chartTitle = useMemo(() => {
    if (reportType === 'bookings') return 'الحجوزات الشهرية';
    if (reportType === 'users') return 'نمو المستخدمين';
    if (reportType === 'subscriptions') return 'الاشتراكات الشهرية';
    return 'الإيرادات الشهرية';
  }, [reportType]);

  return (
    <AdminLayout>
      <div className="space-y-6" dir="rtl">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">التقارير والإحصائيات</h2>
          <p className="text-gray-500 text-sm mt-0.5">عرض وتحليل بيانات المنصة</p>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
          <div className="flex flex-wrap items-end gap-3">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-gray-500">نوع التقرير</label>
              <SelectField
                value={reportType}
                onChange={(v) => { setReportType(v as ReportType); setApplied(false); }}
                options={REPORT_TYPES.map((r) => ({ value: r.value, label: r.label }))}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-gray-500">الفترة</label>
              <SelectField
                value={period}
                onChange={(v) => setPeriod(v as PeriodType)}
                options={PERIOD_TYPES.map((p) => ({ value: p.value, label: p.label }))}
              />
            </div>

            {period === 'custom' && (
              <>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-gray-500">من</label>
                  <input
                    type="date"
                    value={fromDate}
                    onChange={(e) => setFromDate(e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-gray-500">إلى</label>
                  <input
                    type="date"
                    value={toDate}
                    onChange={(e) => setToDate(e.target.value)}
                    className={inputCls}
                  />
                </div>
              </>
            )}

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-gray-500">العيادة</label>
              <SelectField
                value={clinic}
                onChange={setClinic}
                options={CLINICS.map((c) => ({ value: c, label: c }))}
              />
            </div>

            <div className="flex items-center gap-2 mt-auto">
              <button
                onClick={handleApply}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium px-5 py-2.5 rounded-xl transition-colors shadow-sm"
              >
                <Filter size={15} />
                تطبيق
              </button>
              <button className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium px-5 py-2.5 rounded-xl transition-colors shadow-sm">
                <Download size={15} />
                تصدير
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-4">
          <KPICard
            icon={<DollarSign size={20} className="text-blue-500" />}
            label="إجمالي الإيرادات"
            value="125,000 ج.م"
            trend="+12%"
            color="blue"
          />
          <KPICard
            icon={<CalendarCheck size={20} className="text-teal-500" />}
            label="إجمالي الحجوزات"
            value="1,250"
            trend="+8%"
            color="teal"
          />
          <KPICard
            icon={<Users size={20} className="text-orange-500" />}
            label="إجمالي المستخدمين"
            value="2,500"
            trend="+15%"
            color="orange"
          />
          <KPICard
            icon={<Building2 size={20} className="text-green-500" />}
            label="إجمالي العيادات"
            value="25"
            trend="+4%"
            color="green"
          />
        </div>

        {isAI ? (
          <AIAnalyticsSection />
        ) : isWallets ? (
          <WalletsSection />
        ) : (
          <>
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="font-bold text-gray-900 text-base flex items-center gap-2">
                    <BarChart2 size={18} className="text-blue-500" />
                    {chartTitle}
                  </h3>
                  <p className="text-gray-400 text-xs mt-0.5">{chartLabel}</p>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-gray-400">
                  <span className="w-3 h-3 bg-blue-500 rounded-full inline-block" />
                  {chartLabel}
                </div>
              </div>

              <div className="relative" style={{ height: chartHeight + 50 }}>
                <svg width="100%" height={chartHeight} viewBox={`0 0 ${chartData.length * 100} ${chartHeight}`} preserveAspectRatio="none" className="overflow-visible">
                  <defs>
                    <linearGradient id="lineGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.25" />
                      <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.02" />
                    </linearGradient>
                  </defs>

                  {[0, 0.25, 0.5, 0.75, 1].map((t) => {
                    const y = chartHeight - chartHeight * t;
                    return (
                      <line key={t} x1="0" y1={y} x2={chartData.length * 100} y2={y} stroke="#f3f4f6" strokeWidth="1.5" />
                    );
                  })}

                  <polyline
                    points={chartData.map((d, i) => `${i * 100 + 50},${chartHeight - (d.value / maxVal) * (chartHeight - 20) - 10}`).join(' ')}
                    fill="none"
                    stroke="#3b82f6"
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                  />

                  <polygon
                    points={[
                      ...chartData.map((d, i) => `${i * 100 + 50},${chartHeight - (d.value / maxVal) * (chartHeight - 20) - 10}`),
                      `${(chartData.length - 1) * 100 + 50},${chartHeight}`,
                      `50,${chartHeight}`,
                    ].join(' ')}
                    fill="url(#lineGrad)"
                  />

                  {chartData.map((d, i) => {
                    const cx = i * 100 + 50;
                    const cy = chartHeight - (d.value / maxVal) * (chartHeight - 20) - 10;
                    return (
                      <g key={i}>
                        <circle cx={cx} cy={cy} r="5" fill="#fff" stroke="#3b82f6" strokeWidth="2.5" />
                      </g>
                    );
                  })}
                </svg>

                <div className="flex justify-around mt-2">
                  {chartData.map((d) => (
                    <div key={d.month} className="text-center w-[100px]">
                      <span className="text-xs text-gray-500">{d.month}</span>
                      <p className="text-xs font-semibold text-gray-700 mt-0.5">
                        {reportType === 'revenue' || reportType === 'subscriptions'
                          ? `${d.value.toLocaleString('ar-EG')} ج`
                          : d.value.toLocaleString('ar-EG')}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              {tableContent === 'revenue' && <RevenueTable data={MOCK_REVENUE_DETAILS} />}
              {tableContent === 'subscriptions' && <SubscriptionTable data={MOCK_SUBSCRIPTION_DETAILS} />}
              {tableContent === 'bookings' && <BookingTable data={MOCK_BOOKING_DETAILS} />}
            </div>
          </>
        )}
      </div>
    </AdminLayout>
  );
};

const AI_FORECAST = [
  { month: 'يوليو', actual: null, predicted: 12500 },
  { month: 'أغسطس', actual: null, predicted: 13800 },
  { month: 'سبتمبر', actual: null, predicted: 15200 },
];

const PEAK_HOURS = [
  { hour: '8ص', count: 12 },
  { hour: '9ص', count: 28 },
  { hour: '10ص', count: 45 },
  { hour: '11ص', count: 52 },
  { hour: '12م', count: 38 },
  { hour: '1م', count: 22 },
  { hour: '2م', count: 18 },
  { hour: '3م', count: 35 },
  { hour: '4م', count: 48 },
  { hour: '5م', count: 55 },
  { hour: '6م', count: 42 },
  { hour: '7م', count: 30 },
];

const AGE_GROUPS = [
  { label: 'أقل من 18', value: 8, color: '#3b82f6' },
  { label: '18-30', value: 22, color: '#14b8a6' },
  { label: '31-45', value: 35, color: '#f59e0b' },
  { label: '46-60', value: 25, color: '#10b981' },
  { label: 'أكبر من 60', value: 10, color: '#ef4444' },
];

const AIAnalyticsSection: React.FC = () => {
  const forecastMax = Math.max(...AI_FORECAST.map((d) => d.predicted || 0), 16000);
  const peakMax = Math.max(...PEAK_HOURS.map((h) => h.count));
  const [aiSummary, setAiSummary] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const generateAISummary = useCallback(async () => {
    setAiLoading(true);
    setAiError(null);
    setAiSummary(null);
    const res = await getAIAnalyticsSummary({
      totalRevenue: 125000,
      totalAppointments: 1250,
      totalUsers: 2500,
      totalClinics: 25,
      period: 'هذا الشهر',
    });
    if (res.success && res.message) {
      setAiSummary(res.message);
    } else {
      setAiError(res.error || 'فشل توليد التحليل');
    }
    setAiLoading(false);
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 bg-gradient-to-r from-blue-50 to-teal-50 border border-blue-100 rounded-2xl p-4">
        <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
          <Brain size={20} className="text-blue-600" />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-gray-900">تحليلات مدعومة بالذكاء الاصطناعي</h3>
            <span className="bg-blue-600 text-white text-xs px-2 py-0.5 rounded-full flex items-center gap-1">
              <Sparkles size={10} />
              Mistral Saba
            </span>
          </div>
          <p className="text-gray-500 text-sm mt-0.5">توقعات وتحليلات ذكية بناءً على بيانات المنصة</p>
        </div>
        <button
          onClick={generateAISummary}
          disabled={aiLoading}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium px-4 py-2 rounded-xl transition-colors disabled:opacity-50"
        >
          {aiLoading ? <RefreshCw size={14} className="animate-spin" /> : <Brain size={14} />}
          {aiLoading ? 'جاري التحليل...' : 'توليد تحليل AI'}
        </button>
      </div>

      {aiError && (
        <div className="bg-red-50 border border-red-100 rounded-2xl p-4 flex items-start gap-3">
          <AlertCircle size={18} className="text-red-400 flex-shrink-0 mt-0.5" />
          <p className="text-red-600 text-sm">{aiError}</p>
        </div>
      )}

      {aiSummary && (
        <div className="bg-white rounded-2xl border border-blue-100 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-blue-100 bg-gradient-to-r from-blue-50 to-white flex items-center gap-2">
            <Sparkles size={16} className="text-blue-500" />
            <h3 className="font-bold text-gray-900 text-sm">التحليل الذكي للمنصة</h3>
            <span className="mr-auto text-xs text-gray-400">مولّد بواسطة Mistral Saba</span>
          </div>
          <div className="p-5 leading-relaxed text-sm text-gray-700 whitespace-pre-line">
            {aiSummary}
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <div className="flex items-center gap-2 mb-6">
          <TrendingUp size={18} className="text-blue-500" />
          <h3 className="font-bold text-gray-900 text-base">توقع الإيرادات - الأشهر القادمة</h3>
          <span className="mr-auto text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full">المتوسط المتحرك</span>
        </div>

        <div className="grid grid-cols-3 gap-4">
          {AI_FORECAST.map((item) => (
            <div key={item.month} className="bg-gradient-to-b from-blue-50 to-white border border-blue-100 rounded-xl p-4 text-center">
              <p className="text-gray-500 text-sm mb-1">{item.month}</p>
              <p className="text-2xl font-bold text-blue-600">{item.predicted?.toLocaleString('ar-EG')}</p>
              <p className="text-gray-400 text-xs mt-1">ج.م متوقع</p>
              <div className="mt-3 h-2 bg-blue-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-500 rounded-full"
                  style={{ width: `${((item.predicted || 0) / forecastMax) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <div className="flex items-center gap-2 mb-6">
          <Clock size={18} className="text-orange-500" />
          <h3 className="font-bold text-gray-900 text-base">تحليل أوقات الذروة</h3>
          <span className="mr-auto text-xs bg-orange-50 text-orange-600 px-2 py-0.5 rounded-full">الحجوزات حسب الساعة</span>
        </div>
        <div className="flex items-end gap-1.5 h-32">
          {PEAK_HOURS.map((h) => {
            const pct = (h.count / peakMax) * 100;
            const isPeak = h.count >= peakMax * 0.85;
            return (
              <div key={h.hour} className="flex-1 flex flex-col items-center gap-1">
                <div
                  className={`w-full rounded-t-md transition-all ${isPeak ? 'bg-orange-500' : 'bg-blue-300'}`}
                  style={{ height: `${pct}%` }}
                  title={`${h.count} حجز`}
                />
                <span className="text-xs text-gray-400 rotate-[-45deg] origin-center">{h.hour}</span>
              </div>
            );
          })}
        </div>
        <div className="flex items-center gap-4 mt-4 text-xs text-gray-500">
          <span className="flex items-center gap-1"><span className="w-3 h-3 bg-orange-500 rounded-sm inline-block" /> أوقات الذروة</span>
          <span className="flex items-center gap-1"><span className="w-3 h-3 bg-blue-300 rounded-sm inline-block" /> أوقات عادية</span>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <div className="flex items-center gap-2 mb-6">
          <PieChart size={18} className="text-teal-500" />
          <h3 className="font-bold text-gray-900 text-base">توزيع المرضى حسب الفئة العمرية</h3>
        </div>
        <div className="grid grid-cols-2 gap-6">
          <div className="space-y-3">
            {AGE_GROUPS.map((g) => (
              <div key={g.label} className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: g.color }} />
                <div className="flex-1">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-700">{g.label}</span>
                    <span className="font-semibold text-gray-900">{g.value}%</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-500" style={{ width: `${g.value}%`, backgroundColor: g.color }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-center">
            <svg viewBox="0 0 120 120" width="160" height="160">
              {(() => {
                let cumulativeAngle = -90;
                return AGE_GROUPS.map((g) => {
                  const angle = (g.value / 100) * 360;
                  const startAngle = (cumulativeAngle * Math.PI) / 180;
                  cumulativeAngle += angle;
                  const endAngle = (cumulativeAngle * Math.PI) / 180;
                  const r = 50;
                  const cx = 60;
                  const cy = 60;
                  const x1 = cx + r * Math.cos(startAngle);
                  const y1 = cy + r * Math.sin(startAngle);
                  const x2 = cx + r * Math.cos(endAngle);
                  const y2 = cy + r * Math.sin(endAngle);
                  const largeArc = angle > 180 ? 1 : 0;
                  return (
                    <path
                      key={g.label}
                      d={`M${cx},${cy} L${x1},${y1} A${r},${r} 0 ${largeArc},1 ${x2},${y2} Z`}
                      fill={g.color}
                      opacity={0.85}
                    />
                  );
                });
              })()}
              <circle cx="60" cy="60" r="28" fill="white" />
              <text x="60" y="57" textAnchor="middle" fontSize="11" fill="#374151" fontWeight="bold">2,500</text>
              <text x="60" y="70" textAnchor="middle" fontSize="9" fill="#9ca3af">مريض</text>
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
};

const WalletsSection: React.FC = () => {
  const total = MOCK_WALLET_BALANCES.reduce((s, w) => s + w.balance, 0);
  const barMax = Math.max(...MOCK_WALLET_BALANCES.map((w) => w.balance));
  const BAR_H = 160;
  const BAR_W = 60;
  const GAP = 30;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-4 sm:grid-cols-6">
        {MOCK_WALLET_BALANCES.map((w) => (
          <div key={w.name} className={`rounded-2xl border p-4 ${w.bg} ${w.border}`}>
            <div className="flex items-center justify-between mb-2">
              <Wallet size={16} className={w.text} />
              <span className={`text-xs font-semibold ${w.text}`}>
                {((w.balance / total) * 100).toFixed(1)}%
              </span>
            </div>
            <p className="text-lg font-bold text-gray-900">{w.balance.toLocaleString('ar-EG')}</p>
            <p className={`text-xs font-medium mt-0.5 ${w.text}`}>{w.name}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <div className="flex items-center gap-2 mb-6">
          <BarChart2 size={18} className="text-blue-500" />
          <h3 className="font-bold text-gray-900 text-base">توزيع أرصدة المحافظ</h3>
          <span className="mr-auto text-xs text-gray-400">
            الإجمالي: {total.toLocaleString('ar-EG')} ج.م
          </span>
        </div>

        <div className="flex items-end justify-around gap-2" style={{ height: BAR_H + 40 }}>
          {MOCK_WALLET_BALANCES.map((w) => {
            const h = Math.round((w.balance / barMax) * BAR_H);
            return (
              <div key={w.name} className="flex flex-col items-center gap-1" style={{ width: BAR_W }}>
                <span className="text-xs font-semibold text-gray-700">
                  {(w.balance / 1000).toFixed(0)}k
                </span>
                <div
                  className="w-full rounded-t-lg transition-all duration-500"
                  style={{ height: h, backgroundColor: w.color, opacity: 0.85 }}
                />
                <span className="text-xs text-gray-500 text-center leading-tight">{w.name}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <h3 className="font-bold text-gray-900 flex items-center gap-2 text-sm">
            <Wallet size={16} className="text-blue-500" />
            تفاصيل أرصدة المحافظ
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="text-right px-5 py-3 text-gray-500 font-medium">الجهة</th>
                <th className="text-right px-5 py-3 text-gray-500 font-medium">الرصيد</th>
                <th className="text-right px-5 py-3 text-gray-500 font-medium">النسبة من الإجمالي</th>
                <th className="text-right px-5 py-3 text-gray-500 font-medium">التمثيل</th>
              </tr>
            </thead>
            <tbody>
              {MOCK_WALLET_BALANCES.map((w, i) => {
                const pct = ((w.balance / total) * 100).toFixed(1);
                return (
                  <tr
                    key={w.name}
                    className={`border-b border-gray-50 last:border-0 hover:bg-gray-50/50 ${i % 2 === 1 ? 'bg-gray-50/30' : ''}`}
                  >
                    <td className="px-5 py-3">
                      <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${w.bg} ${w.text}`}>
                        {w.name}
                      </span>
                    </td>
                    <td className="px-5 py-3 font-semibold text-gray-800">
                      {w.balance.toLocaleString('ar-EG')} ج.م
                    </td>
                    <td className="px-5 py-3 text-gray-600">{pct}%</td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden" style={{ maxWidth: 120 }}>
                          <div
                            className="h-full rounded-full"
                            style={{ width: `${pct}%`, backgroundColor: w.color }}
                          />
                        </div>
                        <span className="text-xs text-gray-500">{pct}%</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="bg-gray-50 border-t border-gray-200">
                <td className="px-5 py-3 font-bold text-gray-700">الإجمالي</td>
                <td className="px-5 py-3 font-bold text-gray-900">{total.toLocaleString('ar-EG')} ج.م</td>
                <td className="px-5 py-3 font-bold text-gray-700">100%</td>
                <td />
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
};

interface KPICardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  trend: string;
  color: 'blue' | 'teal' | 'orange' | 'green';
}

const KPI_COLORS: Record<string, string> = {
  blue: 'bg-blue-50 border-blue-100',
  teal: 'bg-teal-50 border-teal-100',
  orange: 'bg-orange-50 border-orange-100',
  green: 'bg-green-50 border-green-100',
};

const KPICard: React.FC<KPICardProps> = ({ icon, label, value, trend, color }) => (
  <div className={`rounded-2xl border p-5 ${KPI_COLORS[color]}`}>
    <div className="flex items-start justify-between mb-3">
      <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm">{icon}</div>
      <span className="flex items-center gap-1 text-xs text-green-600 font-medium bg-green-100 px-2 py-0.5 rounded-full">
        <ArrowUpRight size={11} />
        {trend}
      </span>
    </div>
    <p className="text-2xl font-bold text-gray-900">{value}</p>
    <p className="text-gray-500 text-sm mt-0.5">{label}</p>
  </div>
);

const RevenueTable: React.FC<{ data: typeof MOCK_REVENUE_DETAILS }> = ({ data }) => (
  <>
    <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
      <h3 className="font-bold text-gray-900 flex items-center gap-2 text-sm">
        <TrendingUp size={16} className="text-blue-500" />
        تفاصيل الإيرادات
      </h3>
    </div>
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-gray-50 border-b border-gray-100">
            <th className="text-right px-5 py-3 text-gray-500 font-medium">التاريخ</th>
            <th className="text-right px-5 py-3 text-gray-500 font-medium">المصدر</th>
            <th className="text-right px-5 py-3 text-gray-500 font-medium">المبلغ</th>
            <th className="text-right px-5 py-3 text-gray-500 font-medium">النسبة</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row, i) => (
            <tr key={i} className={`border-b border-gray-50 last:border-0 hover:bg-gray-50/50 ${i % 2 === 1 ? 'bg-gray-50/30' : ''}`}>
              <td className="px-5 py-3 text-gray-500 text-xs">{row.date}</td>
              <td className="px-5 py-3">
                <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${row.source === 'اشتراكات' ? 'bg-blue-100 text-blue-700' : 'bg-teal-100 text-teal-700'}`}>
                  {row.source}
                </span>
              </td>
              <td className="px-5 py-3 font-semibold text-gray-800">{row.amount.toLocaleString('ar-EG')} ج.م</td>
              <td className="px-5 py-3">
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden" style={{ maxWidth: 80 }}>
                    <div className="h-full bg-blue-500 rounded-full" style={{ width: `${row.percentage}%` }} />
                  </div>
                  <span className="text-gray-600 text-xs font-medium">{row.percentage}%</span>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </>
);

interface SubscriptionRow { date: string; plan: string; count: number; amount: number; }

const SubscriptionTable: React.FC<{ data: SubscriptionRow[] }> = ({ data }) => (
  <>
    <div className="px-5 py-4 border-b border-gray-100">
      <h3 className="font-bold text-gray-900 flex items-center gap-2 text-sm">
        <Calendar size={16} className="text-teal-500" />
        تفاصيل الاشتراكات
      </h3>
    </div>
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-gray-50 border-b border-gray-100">
            <th className="text-right px-5 py-3 text-gray-500 font-medium">التاريخ</th>
            <th className="text-right px-5 py-3 text-gray-500 font-medium">الخطة</th>
            <th className="text-right px-5 py-3 text-gray-500 font-medium">العدد</th>
            <th className="text-right px-5 py-3 text-gray-500 font-medium">الإجمالي</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row, i) => (
            <tr key={i} className={`border-b border-gray-50 last:border-0 hover:bg-gray-50/50 ${i % 2 === 1 ? 'bg-gray-50/30' : ''}`}>
              <td className="px-5 py-3 text-gray-500 text-xs">{row.date}</td>
              <td className="px-5 py-3">
                <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${row.plan === 'مميز' ? 'bg-orange-100 text-orange-700' : 'bg-gray-100 text-gray-600'}`}>
                  {row.plan}
                </span>
              </td>
              <td className="px-5 py-3 text-gray-700">{row.count} اشتراك</td>
              <td className="px-5 py-3 font-semibold text-gray-800">{row.amount.toLocaleString('ar-EG')} ج.م</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </>
);

interface BookingRow { date: string; clinic: string; count: number; revenue: number; }

const BookingTable: React.FC<{ data: BookingRow[] }> = ({ data }) => (
  <>
    <div className="px-5 py-4 border-b border-gray-100">
      <h3 className="font-bold text-gray-900 flex items-center gap-2 text-sm">
        <CalendarCheck size={16} className="text-teal-500" />
        تفاصيل الحجوزات
      </h3>
    </div>
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-gray-50 border-b border-gray-100">
            <th className="text-right px-5 py-3 text-gray-500 font-medium">التاريخ</th>
            <th className="text-right px-5 py-3 text-gray-500 font-medium">العيادة</th>
            <th className="text-right px-5 py-3 text-gray-500 font-medium">عدد الحجوزات</th>
            <th className="text-right px-5 py-3 text-gray-500 font-medium">الإيراد</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row, i) => (
            <tr key={i} className={`border-b border-gray-50 last:border-0 hover:bg-gray-50/50 ${i % 2 === 1 ? 'bg-gray-50/30' : ''}`}>
              <td className="px-5 py-3 text-gray-500 text-xs">{row.date}</td>
              <td className="px-5 py-3 font-medium text-gray-800">{row.clinic}</td>
              <td className="px-5 py-3 text-gray-700">{row.count} حجز</td>
              <td className="px-5 py-3 font-semibold text-gray-800">{row.revenue.toLocaleString('ar-EG')} ج.م</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </>
);

interface SelectOption { value: string; label: string; }

const SelectField: React.FC<{ value: string; onChange: (v: string) => void; options: SelectOption[] }> = ({ value, onChange, options }) => (
  <div className="relative">
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={`${inputCls} appearance-none pr-3 pl-8 cursor-pointer`}
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>{o.label}</option>
      ))}
    </select>
    <ChevronDown size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
  </div>
);

const inputCls =
  'border border-gray-200 rounded-xl px-3 py-2.5 text-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 bg-white min-w-[160px]';
