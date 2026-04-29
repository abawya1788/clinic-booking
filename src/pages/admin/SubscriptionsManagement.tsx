import React, { useState } from 'react';
import { AdminLayout } from '../../components/AdminLayout';
import { CreditCard, Search, Building2, UserCog, Check, X, Clock, AlertTriangle, RefreshCw, ChevronDown, Star, TrendingUp, Calendar, DollarSign, CreditCard as Edit2, Trash2, Plus } from 'lucide-react';

type PlanType = 'basic' | 'pro' | 'enterprise';
type SubStatus = 'active' | 'expired' | 'expiring_soon' | 'cancelled';
type EntityKind = 'clinic' | 'doctor';

interface Subscription {
  id: string;
  entityType: EntityKind;
  entityName: string;
  plan: PlanType;
  status: SubStatus;
  startDate: string;
  endDate: string;
  amount: number;
  autoRenew: boolean;
  speciality?: string;
  location?: string;
}

const PLANS: Record<PlanType, { label: string; color: string; bg: string; features: string[] }> = {
  basic: {
    label: 'أساسية',
    color: '#64748b',
    bg: 'rgba(100,116,139,0.15)',
    features: ['3 أطباء', '100 مريض/شهر', 'صفحة عامة'],
  },
  pro: {
    label: 'احترافية',
    color: '#00d2ff',
    bg: 'rgba(0,210,255,0.15)',
    features: ['10 أطباء', 'مرضى غير محدود', 'تقارير متقدمة'],
  },
  enterprise: {
    label: 'متقدمة',
    color: '#f59e0b',
    bg: 'rgba(245,158,11,0.15)',
    features: ['أطباء غير محدود', 'كل الميزات', 'دعم مخصص'],
  },
};

const STATUS_CONFIG: Record<SubStatus, { label: string; color: string; bg: string; Icon: React.FC<{ size?: number; className?: string }> }> = {
  active: { label: 'نشط', color: '#10b981', bg: 'rgba(16,185,129,0.15)', Icon: Check },
  expired: { label: 'منتهي', color: '#ef4444', bg: 'rgba(239,68,68,0.15)', Icon: X },
  expiring_soon: { label: 'ينتهي قريباً', color: '#f59e0b', bg: 'rgba(245,158,11,0.15)', Icon: AlertTriangle },
  cancelled: { label: 'ملغى', color: '#64748b', bg: 'rgba(100,116,139,0.15)', Icon: X },
};

const MOCK_SUBS: Subscription[] = [
  { id: 's1', entityType: 'clinic', entityName: 'عيادة الشفاء المتكاملة', plan: 'pro', status: 'active', startDate: '2026-01-01', endDate: '2026-06-30', amount: 1200, autoRenew: true, location: 'الرياض' },
  { id: 's2', entityType: 'clinic', entityName: 'مجمع النور الطبي', plan: 'enterprise', status: 'active', startDate: '2026-02-01', endDate: '2026-07-31', amount: 2500, autoRenew: true, location: 'جدة' },
  { id: 's3', entityType: 'clinic', entityName: 'عيادة الحياة', plan: 'basic', status: 'expiring_soon', startDate: '2025-11-01', endDate: '2026-04-15', amount: 500, autoRenew: false, location: 'الدمام' },
  { id: 's4', entityType: 'doctor', entityName: 'د. محمد الأحمد', plan: 'pro', status: 'active', startDate: '2026-03-01', endDate: '2026-08-31', amount: 800, autoRenew: true, speciality: 'باطنية' },
  { id: 's5', entityType: 'clinic', entityName: 'عيادة الرعاية الصحية', plan: 'basic', status: 'expired', startDate: '2025-10-01', endDate: '2026-03-31', amount: 500, autoRenew: false, location: 'مكة' },
  { id: 's6', entityType: 'doctor', entityName: 'د. سارة العتيبي', plan: 'basic', status: 'active', startDate: '2026-01-15', endDate: '2026-07-14', amount: 350, autoRenew: true, speciality: 'أطفال' },
  { id: 's7', entityType: 'clinic', entityName: 'مركز طب الأسرة', plan: 'pro', status: 'expiring_soon', startDate: '2025-12-01', endDate: '2026-04-20', amount: 1200, autoRenew: false, location: 'الرياض' },
  { id: 's8', entityType: 'doctor', entityName: 'د. خالد السالم', plan: 'pro', status: 'cancelled', startDate: '2025-09-01', endDate: '2026-02-28', amount: 800, autoRenew: false, speciality: 'قلب' },
];

function daysLeft(endDate: string) {
  const diff = new Date(endDate).getTime() - new Date().getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

export const SubscriptionsManagement: React.FC = () => {
  const [subs, setSubs] = useState<Subscription[]>(MOCK_SUBS);
  const [search, setSearch] = useState('');
  const [filterPlan, setFilterPlan] = useState<PlanType | 'all'>('all');
  const [filterStatus, setFilterStatus] = useState<SubStatus | 'all'>('all');
  const [filterType, setFilterType] = useState<EntityKind | 'all'>('all');

  const filtered = subs.filter(s => {
    const matchSearch = s.entityName.toLowerCase().includes(search.toLowerCase());
    const matchPlan = filterPlan === 'all' || s.plan === filterPlan;
    const matchStatus = filterStatus === 'all' || s.status === filterStatus;
    const matchType = filterType === 'all' || s.entityType === filterType;
    return matchSearch && matchPlan && matchStatus && matchType;
  });

  const totalRevenue = subs.filter(s => s.status === 'active').reduce((a, s) => a + s.amount, 0);
  const activeCount = subs.filter(s => s.status === 'active').length;
  const expiringSoonCount = subs.filter(s => s.status === 'expiring_soon').length;
  const expiredCount = subs.filter(s => s.status === 'expired').length;

  const renewSub = (id: string) => {
    setSubs(prev => prev.map(s => s.id === id ? { ...s, status: 'active', endDate: new Date(Date.now() + 180 * 86400000).toISOString().split('T')[0] } : s));
  };

  const cancelSub = (id: string) => {
    setSubs(prev => prev.map(s => s.id === id ? { ...s, status: 'cancelled', autoRenew: false } : s));
  };

  return (
    <AdminLayout>
      <div className="space-y-6" dir="rtl">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h2 className="text-3xl font-bold text-white">إدارة الاشتراكات</h2>
            <p className="text-white/50 mt-1">متابعة وإدارة اشتراكات العيادات والأطباء</p>
          </div>
          <button
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-white text-sm"
            style={{ background: 'linear-gradient(135deg,#00d2ff,#0072ff)' }}
          >
            <Plus size={16} />
            اشتراك جديد
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="card p-5 flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-[#00d2ff]/15 flex items-center justify-center">
              <DollarSign size={22} className="text-[#00d2ff]" />
            </div>
            <div>
              <div className="text-xl font-bold text-white">{totalRevenue.toLocaleString('ar-EG')} ج.م</div>
              <div className="text-white/45 text-xs">إيرادات الاشتراكات النشطة</div>
            </div>
          </div>
          <div className="card p-5 flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-green-500/15 flex items-center justify-center">
              <Check size={22} className="text-green-400" />
            </div>
            <div>
              <div className="text-xl font-bold text-white">{activeCount}</div>
              <div className="text-white/45 text-xs">اشتراك نشط</div>
            </div>
          </div>
          <div className="card p-5 flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-yellow-500/15 flex items-center justify-center">
              <AlertTriangle size={22} className="text-yellow-400" />
            </div>
            <div>
              <div className="text-xl font-bold text-white">{expiringSoonCount}</div>
              <div className="text-white/45 text-xs">ينتهي قريباً</div>
            </div>
          </div>
          <div className="card p-5 flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-red-500/15 flex items-center justify-center">
              <X size={22} className="text-red-400" />
            </div>
            <div>
              <div className="text-xl font-bold text-white">{expiredCount}</div>
              <div className="text-white/45 text-xs">اشتراك منتهٍ</div>
            </div>
          </div>
        </div>

        <div className="card p-4 flex flex-col sm:flex-row gap-3 flex-wrap">
          <div className="relative flex-1 min-w-48">
            <Search size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="بحث..."
              className="w-full pr-9 pl-3 py-2 bg-white/5 border border-white/8 rounded-xl text-white text-sm placeholder:text-white/30 focus:outline-none focus:border-[#00d2ff]/40"
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            {(['all', 'clinic', 'doctor'] as const).map(t => (
              <button key={t} onClick={() => setFilterType(t)}
                className={`px-3 py-2 rounded-xl text-xs font-medium transition ${filterType === t ? 'bg-[#00d2ff]/20 text-[#00d2ff]' : 'bg-white/5 text-white/50 hover:text-white'}`}>
                {t === 'all' ? 'الكل' : t === 'clinic' ? 'عيادات' : 'أطباء'}
              </button>
            ))}
            {(['all', 'basic', 'pro', 'enterprise'] as const).map(p => (
              <button key={p} onClick={() => setFilterPlan(p)}
                className={`px-3 py-2 rounded-xl text-xs font-medium transition`}
                style={filterPlan === p && p !== 'all' ? { backgroundColor: PLANS[p].bg, color: PLANS[p].color } : filterPlan === p ? { backgroundColor: 'rgba(0,210,255,0.15)', color: '#00d2ff' } : { backgroundColor: 'rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.5)' }}>
                {p === 'all' ? 'كل الخطط' : PLANS[p].label}
              </button>
            ))}
            {(['all', 'active', 'expiring_soon', 'expired', 'cancelled'] as const).map(s => (
              <button key={s} onClick={() => setFilterStatus(s)}
                className={`px-3 py-2 rounded-xl text-xs font-medium transition`}
                style={filterStatus === s && s !== 'all' ? { backgroundColor: STATUS_CONFIG[s].bg, color: STATUS_CONFIG[s].color } : filterStatus === s ? { backgroundColor: 'rgba(0,210,255,0.15)', color: '#00d2ff' } : { backgroundColor: 'rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.5)' }}>
                {s === 'all' ? 'كل الحالات' : STATUS_CONFIG[s].label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {filtered.map(sub => {
            const plan = PLANS[sub.plan];
            const status = STATUS_CONFIG[sub.status];
            const StatusIcon = status.Icon;
            const days = daysLeft(sub.endDate);
            return (
              <div key={sub.id} className="card p-4">
                <div className="flex items-center gap-4 flex-wrap">
                  <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: sub.entityType === 'clinic' ? 'rgba(16,185,129,0.15)' : 'rgba(59,130,246,0.15)' }}>
                    {sub.entityType === 'clinic'
                      ? <Building2 size={20} className="text-green-400" />
                      : <UserCog size={20} className="text-blue-400" />
                    }
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <h3 className="text-white font-semibold text-sm">{sub.entityName}</h3>
                      <span className="px-2 py-0.5 rounded-full text-xs font-bold" style={{ backgroundColor: plan.bg, color: plan.color }}>
                        <Star size={9} className="inline ml-0.5" fill="currentColor" />
                        {plan.label}
                      </span>
                      <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold" style={{ backgroundColor: status.bg, color: status.color }}>
                        <StatusIcon size={10} />
                        {status.label}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-white/40 flex-wrap">
                      <span className="flex items-center gap-1">
                        <Calendar size={11} />
                        {sub.startDate} — {sub.endDate}
                      </span>
                      <span className="flex items-center gap-1">
                        <DollarSign size={11} />
                        {sub.amount.toLocaleString('ar-EG')} ج.م/شهر
                      </span>
                      {sub.speciality && <span>{sub.speciality}</span>}
                      {sub.location && <span>{sub.location}</span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    {sub.status !== 'cancelled' && (
                      <div className="text-center min-w-16">
                        <div className={`text-sm font-bold ${days <= 0 ? 'text-red-400' : days <= 30 ? 'text-yellow-400' : 'text-green-400'}`}>
                          {days <= 0 ? 'منتهٍ' : `${days} يوم`}
                        </div>
                        <div className="text-xs text-white/30">متبقي</div>
                      </div>
                    )}
                    <div className="flex gap-2">
                      {(sub.status === 'expired' || sub.status === 'expiring_soon') && (
                        <button
                          onClick={() => renewSub(sub.id)}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-white transition"
                          style={{ background: 'linear-gradient(135deg,#00d2ff,#0072ff)' }}
                        >
                          <RefreshCw size={12} />
                          تجديد
                        </button>
                      )}
                      {sub.status === 'active' && (
                        <button
                          onClick={() => cancelSub(sub.id)}
                          className="px-3 py-1.5 rounded-xl text-xs font-medium border border-red-500/30 text-red-400 hover:bg-red-500/10 transition"
                        >
                          إلغاء
                        </button>
                      )}
                      <button className="w-8 h-8 flex items-center justify-center rounded-xl bg-white/5 text-white/40 hover:text-white hover:bg-white/10 transition">
                        <Edit2 size={13} />
                      </button>
                    </div>
                  </div>
                </div>
                {(sub.status === 'expiring_soon' || sub.status === 'expired') && (
                  <div className="mt-3 pt-3 border-t border-white/5">
                    <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${Math.max(0, Math.min(100, (days / 180) * 100))}%`,
                          backgroundColor: days <= 0 ? '#ef4444' : days <= 30 ? '#f59e0b' : '#10b981',
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
          {filtered.length === 0 && (
            <div className="card p-12 text-center">
              <CreditCard size={40} className="text-white/10 mx-auto mb-3" />
              <p className="text-white/30">لا توجد اشتراكات تطابق البحث</p>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
};
