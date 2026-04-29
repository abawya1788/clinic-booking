import React, { useState } from 'react';
import { AdminLayout } from '../../components/AdminLayout';
import {
  Shield, ToggleLeft, ToggleRight, Zap, MessageSquare, Video,
  Bell, CreditCard, FileText, Bot, BarChart3, Lock, Globe,
  Smartphone, Star, Users, FlaskConical, Pill, Factory, Save, RefreshCw
} from 'lucide-react';

interface Feature {
  id: string;
  name: string;
  description: string;
  category: 'core' | 'communication' | 'payments' | 'ai' | 'analytics' | 'integrations';
  enabled: boolean;
  isPremium: boolean;
  affectedRoles: string[];
  usageCount?: number;
}

const INITIAL_FEATURES: Feature[] = [
  {
    id: 'video_calls',
    name: 'مكالمات الفيديو',
    description: 'تمكين مكالمات الفيديو بين الأطباء والمرضى',
    category: 'communication',
    enabled: true,
    isPremium: true,
    affectedRoles: ['doctor', 'patient'],
    usageCount: 1240,
  },
  {
    id: 'ai_chatbot',
    name: 'الذكاء الاصطناعي للمحادثة',
    description: 'تفعيل روبوت المحادثة الذكي للرد على استفسارات المرضى',
    category: 'ai',
    enabled: true,
    isPremium: true,
    affectedRoles: ['doctor', 'patient'],
    usageCount: 3560,
  },
  {
    id: 'online_payments',
    name: 'الدفع الإلكتروني',
    description: 'تفعيل نظام الدفع الإلكتروني وبوابات الدفع',
    category: 'payments',
    enabled: true,
    isPremium: false,
    affectedRoles: ['doctor', 'clinic', 'patient'],
    usageCount: 892,
  },
  {
    id: 'wallet_system',
    name: 'نظام المحافظ الإلكترونية',
    description: 'تفعيل المحافظ الإلكترونية للأطباء والعيادات والمرضى',
    category: 'payments',
    enabled: true,
    isPremium: false,
    affectedRoles: ['doctor', 'clinic', 'patient'],
    usageCount: 2100,
  },
  {
    id: 'prescriptions',
    name: 'الوصفات الطبية الرقمية',
    description: 'إصدار وإرسال الوصفات الطبية إلكترونياً',
    category: 'core',
    enabled: true,
    isPremium: false,
    affectedRoles: ['doctor', 'patient'],
    usageCount: 5430,
  },
  {
    id: 'lab_results',
    name: 'نتائج المختبرات',
    description: 'إرسال نتائج التحاليل المخبرية رقمياً للأطباء والمرضى',
    category: 'integrations',
    enabled: true,
    isPremium: false,
    affectedRoles: ['lab', 'doctor', 'patient'],
    usageCount: 980,
  },
  {
    id: 'pharmacy_integration',
    name: 'تكامل الصيدليات',
    description: 'ربط الصيدليات بالمنصة لاستلام الوصفات مباشرة',
    category: 'integrations',
    enabled: true,
    isPremium: true,
    affectedRoles: ['pharmacy', 'doctor', 'patient'],
    usageCount: 430,
  },
  {
    id: 'pharma_companies',
    name: 'شركات الأدوية',
    description: 'تمكين شركات الأدوية من التواصل مع الأطباء',
    category: 'integrations',
    enabled: false,
    isPremium: true,
    affectedRoles: ['pharma_company', 'doctor'],
    usageCount: 120,
  },
  {
    id: 'push_notifications',
    name: 'الإشعارات الفورية',
    description: 'إرسال إشعارات لحظية للمستخدمين عبر التطبيق',
    category: 'communication',
    enabled: true,
    isPremium: false,
    affectedRoles: ['doctor', 'clinic', 'patient'],
    usageCount: 12400,
  },
  {
    id: 'advanced_analytics',
    name: 'التحليلات المتقدمة',
    description: 'تقارير وتحليلات مفصلة لأداء العيادات والأطباء',
    category: 'analytics',
    enabled: true,
    isPremium: true,
    affectedRoles: ['admin', 'clinic'],
    usageCount: 340,
  },
  {
    id: 'pwa_support',
    name: 'تطبيق الويب التقدمي (PWA)',
    description: 'تمكين تثبيت المنصة كتطبيق على الجهاز',
    category: 'core',
    enabled: true,
    isPremium: false,
    affectedRoles: ['all'],
    usageCount: 780,
  },
  {
    id: 'patient_reminders',
    name: 'تذكيرات المرضى',
    description: 'إرسال تذكيرات تلقائية بالمواعيد والأدوية للمرضى',
    category: 'communication',
    enabled: true,
    isPremium: false,
    affectedRoles: ['patient'],
    usageCount: 3200,
  },
  {
    id: 'multi_clinic',
    name: 'العيادات المتعددة',
    description: 'تمكين الطبيب من العمل في أكثر من عيادة',
    category: 'core',
    enabled: true,
    isPremium: true,
    affectedRoles: ['doctor', 'clinic'],
    usageCount: 210,
  },
  {
    id: 'rating_system',
    name: 'نظام التقييمات',
    description: 'تمكين المرضى من تقييم الأطباء والعيادات',
    category: 'core',
    enabled: true,
    isPremium: false,
    affectedRoles: ['patient', 'doctor', 'clinic'],
    usageCount: 1890,
  },
];

const CATEGORIES = [
  { id: 'all', label: 'الكل', icon: Globe },
  { id: 'core', label: 'الأساسية', icon: Shield },
  { id: 'communication', label: 'التواصل', icon: MessageSquare },
  { id: 'payments', label: 'المدفوعات', icon: CreditCard },
  { id: 'ai', label: 'الذكاء الاصطناعي', icon: Bot },
  { id: 'analytics', label: 'التحليلات', icon: BarChart3 },
  { id: 'integrations', label: 'التكاملات', icon: Zap },
];

const CATEGORY_COLORS: Record<string, string> = {
  core: '#3b82f6',
  communication: '#10b981',
  payments: '#f59e0b',
  ai: '#8b5cf6',
  analytics: '#ef4444',
  integrations: '#00d2ff',
};

const ROLE_LABELS: Record<string, string> = {
  all: 'الكل',
  doctor: 'طبيب',
  clinic: 'عيادة',
  lab: 'مختبر',
  pharmacy: 'صيدلية',
  pharma_company: 'شركة أدوية',
  patient: 'مريض',
  admin: 'مدير',
};

export const Features: React.FC = () => {
  const [features, setFeatures] = useState<Feature[]>(INITIAL_FEATURES);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const toggleFeature = (id: string) => {
    setFeatures(prev => prev.map(f => f.id === id ? { ...f, enabled: !f.enabled } : f));
    setSaved(false);
  };

  const handleSave = async () => {
    setSaving(true);
    await new Promise(r => setTimeout(r, 800));
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const filtered = activeCategory === 'all'
    ? features
    : features.filter(f => f.category === activeCategory);

  const enabledCount = features.filter(f => f.enabled).length;
  const premiumCount = features.filter(f => f.isPremium).length;
  const totalUsage = features.reduce((s, f) => s + (f.usageCount ?? 0), 0);

  return (
    <AdminLayout>
      <div className="space-y-6" dir="rtl">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h2 className="text-3xl font-bold text-white">إدارة ميزات المنصة</h2>
            <p className="text-white/50 mt-1">تحكم في الميزات المتاحة لجميع المستخدمين</p>
          </div>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-white text-sm transition disabled:opacity-60"
            style={{ background: saved ? 'rgba(16,185,129,0.3)' : 'linear-gradient(135deg,#00d2ff,#0072ff)' }}
          >
            {saving ? (
              <RefreshCw size={16} className="animate-spin" />
            ) : saved ? (
              <Star size={16} className="text-green-400" />
            ) : (
              <Save size={16} />
            )}
            {saving ? 'جاري الحفظ...' : saved ? 'تم الحفظ' : 'حفظ التغييرات'}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="card p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-green-500/15 flex items-center justify-center">
              <ToggleRight size={24} className="text-green-400" />
            </div>
            <div>
              <div className="text-2xl font-bold text-white">{enabledCount}</div>
              <div className="text-white/50 text-sm">ميزة مفعّلة من {features.length}</div>
            </div>
          </div>
          <div className="card p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-yellow-500/15 flex items-center justify-center">
              <Lock size={24} className="text-yellow-400" />
            </div>
            <div>
              <div className="text-2xl font-bold text-white">{premiumCount}</div>
              <div className="text-white/50 text-sm">ميزة مميزة (Premium)</div>
            </div>
          </div>
          <div className="card p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#00d2ff]/15 flex items-center justify-center">
              <Users size={24} className="text-[#00d2ff]" />
            </div>
            <div>
              <div className="text-2xl font-bold text-white">{totalUsage.toLocaleString('ar-EG')}</div>
              <div className="text-white/50 text-sm">إجمالي الاستخدامات</div>
            </div>
          </div>
        </div>

        <div className="flex gap-2 flex-wrap">
          {CATEGORIES.map(cat => {
            const Icon = cat.icon;
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition ${
                  isActive
                    ? 'bg-[#00d2ff]/20 text-[#00d2ff] border border-[#00d2ff]/30'
                    : 'bg-white/5 text-white/50 hover:text-white border border-white/5'
                }`}
              >
                <Icon size={15} />
                {cat.label}
                <span className={`text-xs px-1.5 py-0.5 rounded-full ${isActive ? 'bg-[#00d2ff]/20' : 'bg-white/5'}`}>
                  {cat.id === 'all' ? features.length : features.filter(f => f.category === cat.id).length}
                </span>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map(feature => {
            const catColor = CATEGORY_COLORS[feature.category] ?? '#00d2ff';
            return (
              <div
                key={feature.id}
                className={`card p-5 transition-all border ${
                  feature.enabled ? 'border-white/8' : 'border-white/4 opacity-70'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <h3 className="text-white font-semibold text-sm">{feature.name}</h3>
                      {feature.isPremium && (
                        <span
                          className="flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-xs font-bold"
                          style={{ backgroundColor: 'rgba(245,158,11,0.15)', color: '#f59e0b' }}
                        >
                          <Star size={10} fill="currentColor" />
                          مميزة
                        </span>
                      )}
                      <span
                        className="px-2 py-0.5 rounded-full text-xs font-medium"
                        style={{ backgroundColor: `${catColor}18`, color: catColor }}
                      >
                        {CATEGORIES.find(c => c.id === feature.category)?.label}
                      </span>
                    </div>
                    <p className="text-white/45 text-xs leading-relaxed mb-3">{feature.description}</p>
                    <div className="flex flex-wrap gap-1 mb-3">
                      {feature.affectedRoles.map(role => (
                        <span key={role} className="px-2 py-0.5 bg-white/5 text-white/40 text-xs rounded-lg">
                          {ROLE_LABELS[role] ?? role}
                        </span>
                      ))}
                    </div>
                    {feature.usageCount !== undefined && (
                      <div className="flex items-center gap-1.5 text-xs text-white/30">
                        <BarChart3 size={11} />
                        <span>{feature.usageCount.toLocaleString('ar-EG')} استخدام</span>
                      </div>
                    )}
                  </div>
                  <button
                    onClick={() => toggleFeature(feature.id)}
                    className={`flex-shrink-0 transition-colors mt-0.5 ${
                      feature.enabled ? 'text-green-400' : 'text-white/20'
                    }`}
                  >
                    {feature.enabled
                      ? <ToggleRight size={36} />
                      : <ToggleLeft size={36} />
                    }
                  </button>
                </div>
                <div className="mt-3 pt-3 border-t border-white/5 flex items-center justify-between">
                  <span className={`text-xs font-medium ${feature.enabled ? 'text-green-400' : 'text-white/25'}`}>
                    {feature.enabled ? 'مفعّلة' : 'معطّلة'}
                  </span>
                  <div className="h-1.5 w-24 rounded-full overflow-hidden bg-white/5">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: feature.enabled ? '100%' : '0%',
                        backgroundColor: feature.enabled ? catColor : 'transparent',
                      }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <div className="card p-12 text-center">
            <Shield size={40} className="text-white/10 mx-auto mb-3" />
            <p className="text-white/30">لا توجد ميزات في هذا القسم</p>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};
