import React, { useState, useEffect, useCallback } from 'react';
import { AdminLayout } from '../../components/AdminLayout';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import {
  Plus, Copy, Check, X, Clock, Loader2, Search,
  Building2, Stethoscope, FlaskConical, Pill, Factory,
  Trash2, RefreshCw, Link, Mail, Phone, Calendar, ExternalLink, Send
} from 'lucide-react';

type EntityType = 'doctor' | 'clinic' | 'pharmacy' | 'lab' | 'pharma_company';

interface Invitation {
  id: string;
  token: string;
  entity_type: EntityType;
  invited_name: string;
  invited_email: string;
  invited_phone: string;
  specialty: string;
  city: string;
  notes: string;
  status: 'pending' | 'accepted' | 'expired' | 'cancelled';
  expires_at: string;
  created_at: string;
  accepted_at?: string;
}

const ENTITY_CONFIG: Record<EntityType, { label: string; Icon: typeof Building2; color: string; bg: string }> = {
  doctor: { label: 'طبيب', Icon: Stethoscope, color: '#3b82f6', bg: 'rgba(59,130,246,0.15)' },
  clinic: { label: 'عيادة', Icon: Building2, color: '#10b981', bg: 'rgba(16,185,129,0.15)' },
  pharmacy: { label: 'صيدلية', Icon: Pill, color: '#ef4444', bg: 'rgba(239,68,68,0.15)' },
  lab: { label: 'مختبر', Icon: FlaskConical, color: '#f59e0b', bg: 'rgba(245,158,11,0.15)' },
  pharma_company: { label: 'شركة أدوية', Icon: Factory, color: '#00d2ff', bg: 'rgba(0,210,255,0.15)' },
};

const STATUS_CONFIG = {
  pending: { label: 'قيد الانتظار', color: '#f59e0b', bg: 'rgba(245,158,11,0.15)' },
  accepted: { label: 'مقبول', color: '#10b981', bg: 'rgba(16,185,129,0.15)' },
  expired: { label: 'منتهي', color: '#6b7280', bg: 'rgba(107,114,128,0.15)' },
  cancelled: { label: 'ملغي', color: '#ef4444', bg: 'rgba(239,68,68,0.15)' },
};

const SPECIALTIES = [
  'طب عام', 'طب الأسنان', 'طب العيون', 'طب الأطفال', 'أمراض القلب',
  'أمراض الجهاز الهضمي', 'أمراض النساء والتوليد', 'العظام والمفاصل',
  'الأمراض الجلدية', 'الأنف والأذن والحنجرة', 'الأعصاب',
  'الكلى والمسالك البولية', 'الأورام', 'الغدد الصماء', 'الطب النفسي',
  'الصدر والجهاز التنفسي', 'جراحة عامة', 'جراحة تجميل',
];

const CITIES = ['القاهرة', 'الإسكندرية', 'الجيزة', 'المنصورة', 'طنطا', 'أسيوط', 'الأقصر', 'أسوان', 'بورسعيد', 'السويس'];

interface CreateModalProps {
  onClose: () => void;
  onCreate: (inv: Invitation) => void;
  currentUserId: string;
}

function CreateModal({ onClose, onCreate, currentUserId }: CreateModalProps) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    entity_type: 'doctor' as EntityType,
    invited_name: '',
    invited_email: '',
    invited_phone: '',
    specialty: '',
    city: '',
    notes: '',
    expires_days: 7,
  });

  const set = (field: string, val: string | number) => setForm(f => ({ ...f, [field]: val }));

  const handleCreate = async () => {
    if (!form.invited_email.trim()) { setError('البريد الإلكتروني مطلوب'); return; }
    if (!form.invited_name.trim()) { setError('الاسم مطلوب'); return; }
    setSaving(true);
    setError('');
    try {
      const expires = new Date();
      expires.setDate(expires.getDate() + form.expires_days);

      const { data, error: dbErr } = await supabase
        .from('platform_invitations')
        .insert({
          entity_type: form.entity_type,
          invited_name: form.invited_name.trim(),
          invited_email: form.invited_email.trim(),
          invited_phone: form.invited_phone.trim(),
          specialty: form.specialty,
          city: form.city,
          notes: form.notes.trim(),
          status: 'pending',
          expires_at: expires.toISOString(),
          created_by: currentUserId,
        })
        .select()
        .single();

      if (dbErr) throw dbErr;
      onCreate(data as Invitation);
      onClose();
    } catch (e: any) {
      setError(e.message || 'حدث خطأ');
    } finally {
      setSaving(false);
    }
  };

  const showSpecialty = form.entity_type === 'doctor';

  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-[#12121e] border border-white/10 rounded-2xl w-full max-w-lg shadow-2xl" onClick={e => e.stopPropagation()}>
        <div className="p-5 border-b border-white/10 flex items-center justify-between">
          <h3 className="text-white font-bold text-lg">إنشاء دعوة جديدة</h3>
          <button onClick={onClose} className="text-white/40 hover:text-white"><X size={20} /></button>
        </div>

        <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto" dir="rtl">
          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">{error}</div>
          )}

          <div>
            <label className="text-sm text-white/60 mb-2 block">نوع الجهة *</label>
            <div className="grid grid-cols-5 gap-2">
              {(Object.entries(ENTITY_CONFIG) as [EntityType, typeof ENTITY_CONFIG[EntityType]][]).map(([key, cfg]) => {
                const Icon = cfg.Icon;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => set('entity_type', key)}
                    className={`p-2 rounded-xl border flex flex-col items-center gap-1 transition ${form.entity_type === key ? 'border-current' : 'border-white/10 hover:border-white/20'}`}
                    style={form.entity_type === key ? { borderColor: cfg.color, backgroundColor: cfg.bg } : {}}
                  >
                    <Icon size={18} style={{ color: cfg.color }} />
                    <span className="text-xs" style={{ color: form.entity_type === key ? cfg.color : 'rgba(255,255,255,0.4)' }}>{cfg.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="text-sm text-white/60 mb-1 block">الاسم *</label>
              <input value={form.invited_name} onChange={e => set('invited_name', e.target.value)} className="input-field w-full" placeholder={showSpecialty ? 'د. محمد أحمد' : 'اسم العيادة / المنشأة'} />
            </div>
            <div>
              <label className="text-sm text-white/60 mb-1 block">البريد الإلكتروني *</label>
              <input type="email" value={form.invited_email} onChange={e => set('invited_email', e.target.value)} className="input-field w-full" placeholder="example@email.com" />
            </div>
            <div>
              <label className="text-sm text-white/60 mb-1 block">رقم الهاتف</label>
              <input value={form.invited_phone} onChange={e => set('invited_phone', e.target.value)} className="input-field w-full" placeholder="01xxxxxxxxx" />
            </div>
            {showSpecialty && (
              <div>
                <label className="text-sm text-white/60 mb-1 block">التخصص</label>
                <select value={form.specialty} onChange={e => set('specialty', e.target.value)} className="input-field w-full">
                  <option value="">-- اختر --</option>
                  {SPECIALTIES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            )}
            <div>
              <label className="text-sm text-white/60 mb-1 block">المدينة</label>
              <select value={form.city} onChange={e => set('city', e.target.value)} className="input-field w-full">
                <option value="">-- اختر --</option>
                {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="text-sm text-white/60 mb-1 block">مدة الصلاحية (أيام)</label>
              <select value={form.expires_days} onChange={e => set('expires_days', Number(e.target.value))} className="input-field w-full">
                <option value={3}>3 أيام</option>
                <option value={7}>7 أيام</option>
                <option value={14}>14 يوم</option>
                <option value={30}>30 يوم</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="text-sm text-white/60 mb-1 block">ملاحظات (تظهر للمدعو)</label>
              <textarea value={form.notes} onChange={e => set('notes', e.target.value)} rows={2} className="input-field w-full resize-none" placeholder="مثال: تم التنسيق معك مسبقاً - نرحب بانضمامك" />
            </div>
          </div>
        </div>

        <div className="p-5 border-t border-white/10">
          <button onClick={handleCreate} disabled={saving} className="w-full py-3 rounded-xl text-white font-bold flex items-center justify-center gap-2 disabled:opacity-50" style={{ background: 'linear-gradient(135deg,#00d2ff,#0072ff)' }}>
            {saving ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
            {saving ? 'جاري الإنشاء...' : 'إنشاء رابط الدعوة'}
          </button>
        </div>
      </div>
    </div>
  );
}

function InvitationLinkModal({ invitation, onClose }: { invitation: Invitation; onClose: () => void }) {
  const [copied, setCopied] = useState(false);
  const link = `${window.location.origin}/invite/${invitation.token}`;

  const copyLink = () => {
    navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const shareWhatsApp = () => {
    const text = `مرحباً ${invitation.invited_name}،\n\nتم دعوتك للانضمام إلى منصتنا الطبية كـ ${ENTITY_CONFIG[invitation.entity_type].label}.\n\nيرجى الضغط على الرابط التالي لإكمال تسجيلك:\n${link}\n\nملاحظة: صلاحية الرابط ${Math.ceil((new Date(invitation.expires_at).getTime() - Date.now()) / (1000 * 60 * 60 * 24))} يوم.`;
    window.open(`https://wa.me/${invitation.invited_phone?.replace(/\D/g, '')}?text=${encodeURIComponent(text)}`, '_blank');
  };

  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-[#12121e] border border-white/10 rounded-2xl w-full max-w-md shadow-2xl" onClick={e => e.stopPropagation()} dir="rtl">
        <div className="p-5 border-b border-white/10 flex items-center justify-between">
          <h3 className="text-white font-bold">رابط الدعوة</h3>
          <button onClick={onClose} className="text-white/40 hover:text-white"><X size={20} /></button>
        </div>
        <div className="p-5 space-y-4">
          <div className="p-3 bg-white/5 rounded-xl">
            <p className="text-white/40 text-xs mb-1">المدعو</p>
            <p className="text-white font-medium">{invitation.invited_name}</p>
            <p className="text-white/50 text-sm">{invitation.invited_email}</p>
          </div>

          <div>
            <p className="text-white/40 text-xs mb-2">رابط التسجيل الخاص</p>
            <div className="flex gap-2">
              <div className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white/70 text-xs font-mono truncate">{link}</div>
              <button onClick={copyLink} className={`px-3 rounded-xl border flex-shrink-0 transition ${copied ? 'border-green-500/30 bg-green-500/10 text-green-400' : 'border-white/10 text-white/60 hover:text-white'}`}>
                {copied ? <Check size={16} /> : <Copy size={16} />}
              </button>
            </div>
          </div>

          <div className="flex gap-3">
            <button onClick={copyLink} className="flex-1 py-2.5 rounded-xl border border-white/10 text-white/70 hover:text-white text-sm flex items-center justify-center gap-2 transition">
              <Link size={15} />
              نسخ الرابط
            </button>
            {invitation.invited_phone && (
              <button onClick={shareWhatsApp} className="flex-1 py-2.5 rounded-xl text-white text-sm flex items-center justify-center gap-2" style={{ background: 'linear-gradient(135deg,#25d366,#128c7e)' }}>
                <Send size={15} />
                واتساب
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 text-amber-400/70 text-xs">
            <Clock size={12} />
            ينتهي في: {new Date(invitation.expires_at).toLocaleDateString('ar-EG')}
          </div>
        </div>
      </div>
    </div>
  );
}

export const InvitationsManagement: React.FC = () => {
  const { user } = useAuth();
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [selectedInv, setSelectedInv] = useState<Invitation | null>(null);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<EntityType | 'all'>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  const fetchInvitations = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await supabase
        .from('platform_invitations')
        .select('*')
        .order('created_at', { ascending: false });
      setInvitations((data || []) as Invitation[]);
    } catch {
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchInvitations(); }, [fetchInvitations]);

  const cancelInvitation = async (id: string) => {
    await supabase.from('platform_invitations').update({ status: 'cancelled' }).eq('id', id);
    setInvitations(prev => prev.map(i => i.id === id ? { ...i, status: 'cancelled' as const } : i));
  };

  const deleteInvitation = async (id: string) => {
    await supabase.from('platform_invitations').delete().eq('id', id);
    setInvitations(prev => prev.filter(i => i.id !== id));
  };

  const filtered = invitations.filter(i => {
    const q = search.toLowerCase();
    const matchSearch = !q || i.invited_name.toLowerCase().includes(q) || i.invited_email.toLowerCase().includes(q);
    const matchType = filterType === 'all' || i.entity_type === filterType;
    const matchStatus = filterStatus === 'all' || i.status === filterStatus;
    return matchSearch && matchType && matchStatus;
  });

  const pending = invitations.filter(i => i.status === 'pending').length;
  const accepted = invitations.filter(i => i.status === 'accepted').length;

  return (
    <AdminLayout>
      <div className="space-y-6" dir="rtl">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h2 className="text-3xl font-bold text-white">إدارة الدعوات</h2>
            <p className="text-white/50 mt-1">إرسال روابط دعوة خاصة للأطباء والعيادات والمنشآت</p>
          </div>
          <div className="flex gap-3">
            <button onClick={fetchInvitations} disabled={loading} className="flex items-center gap-2 px-4 py-2 rounded-xl border border-white/10 text-white/60 hover:text-white transition">
              <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            </button>
            <button onClick={() => setShowCreate(true)} className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-white font-medium" style={{ background: 'linear-gradient(135deg,#00d2ff,#0072ff)' }}>
              <Plus size={18} />
              دعوة جديدة
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="card p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#00d2ff]/15 flex items-center justify-center">
              <Send size={20} className="text-[#00d2ff]" />
            </div>
            <div>
              <div className="text-xl font-bold text-white">{invitations.length}</div>
              <div className="text-white/40 text-sm">إجمالي الدعوات</div>
            </div>
          </div>
          <div className="card p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 flex items-center justify-center">
              <Clock size={20} className="text-amber-400" />
            </div>
            <div>
              <div className="text-xl font-bold text-white">{pending}</div>
              <div className="text-white/40 text-sm">قيد الانتظار</div>
            </div>
          </div>
          <div className="card p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-green-500/15 flex items-center justify-center">
              <Check size={20} className="text-green-400" />
            </div>
            <div>
              <div className="text-xl font-bold text-white">{accepted}</div>
              <div className="text-white/40 text-sm">تم القبول</div>
            </div>
          </div>
        </div>

        <div className="card p-4 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="بحث بالاسم أو البريد..." className="w-full pr-9 pl-3 py-2 bg-white/5 border border-white/10 rounded-xl text-white text-sm placeholder:text-white/30 focus:outline-none focus:border-[#00d2ff]/40" />
          </div>
          <div className="flex gap-2 flex-wrap">
            {(['all', 'pending', 'accepted', 'expired', 'cancelled'] as const).map(s => (
              <button key={s} onClick={() => setFilterStatus(s)} className={`px-3 py-1.5 rounded-xl text-xs font-medium transition ${filterStatus === s ? 'text-white' : 'bg-white/5 text-white/40 hover:text-white'}`}
                style={filterStatus === s && s !== 'all' ? { backgroundColor: STATUS_CONFIG[s].bg, color: STATUS_CONFIG[s].color } : filterStatus === s ? { backgroundColor: 'rgba(0,210,255,0.15)', color: '#00d2ff' } : {}}>
                {s === 'all' ? 'الكل' : STATUS_CONFIG[s].label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-2 flex-wrap">
          {(['all', 'doctor', 'clinic', 'pharmacy', 'lab', 'pharma_company'] as const).map(t => {
            const cfg = t !== 'all' ? ENTITY_CONFIG[t] : null;
            const Icon = cfg?.Icon;
            return (
              <button key={t} onClick={() => setFilterType(t)} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition ${filterType === t ? 'text-white' : 'bg-white/5 text-white/40 hover:text-white'}`}
                style={filterType === t && cfg ? { backgroundColor: cfg.bg, color: cfg.color } : filterType === t ? { backgroundColor: 'rgba(0,210,255,0.15)', color: '#00d2ff' } : {}}>
                {Icon && <Icon size={12} />}
                {t === 'all' ? 'الكل' : cfg?.label}
              </button>
            );
          })}
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16"><Loader2 size={28} className="text-[#00d2ff] animate-spin" /></div>
        ) : filtered.length === 0 ? (
          <div className="card p-12 text-center">
            <Send size={36} className="text-white/10 mx-auto mb-3" />
            <p className="text-white/30">لا توجد دعوات بعد</p>
            <button onClick={() => setShowCreate(true)} className="mt-4 px-5 py-2 rounded-xl text-sm text-white" style={{ background: 'linear-gradient(135deg,#00d2ff,#0072ff)' }}>
              إنشاء أول دعوة
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map(inv => {
              const cfg = ENTITY_CONFIG[inv.entity_type];
              const statusCfg = STATUS_CONFIG[inv.status];
              const Icon = cfg.Icon;
              const isExpired = inv.status === 'pending' && new Date(inv.expires_at) < new Date();
              const effectiveStatus = isExpired ? 'expired' : inv.status;
              const effectiveCfg = STATUS_CONFIG[effectiveStatus as keyof typeof STATUS_CONFIG] || statusCfg;

              return (
                <div key={inv.id} className="card p-4 flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: cfg.bg }}>
                    <Icon size={18} style={{ color: cfg.color }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="text-white font-medium text-sm">{inv.invited_name}</span>
                      <span className="px-2 py-0.5 rounded-full text-xs" style={{ backgroundColor: cfg.bg, color: cfg.color }}>{cfg.label}</span>
                      {inv.specialty && <span className="text-white/30 text-xs">{inv.specialty}</span>}
                    </div>
                    <div className="flex items-center gap-3 flex-wrap text-xs text-white/40">
                      <span className="flex items-center gap-1"><Mail size={11} />{inv.invited_email}</span>
                      {inv.invited_phone && <span className="flex items-center gap-1"><Phone size={11} />{inv.invited_phone}</span>}
                      <span className="flex items-center gap-1"><Calendar size={11} />{new Date(inv.created_at).toLocaleDateString('ar-EG')}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <span className="px-2.5 py-1 rounded-xl text-xs font-bold" style={{ backgroundColor: effectiveCfg.bg, color: effectiveCfg.color }}>
                      {effectiveCfg.label}
                    </span>
                    {inv.status === 'pending' && !isExpired && (
                      <button onClick={() => setSelectedInv(inv)} className="w-8 h-8 flex items-center justify-center rounded-xl bg-[#00d2ff]/10 text-[#00d2ff] hover:bg-[#00d2ff]/20 transition" title="عرض الرابط">
                        <Link size={15} />
                      </button>
                    )}
                    {inv.status === 'pending' && !isExpired && (
                      <button onClick={() => cancelInvitation(inv.id)} className="w-8 h-8 flex items-center justify-center rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500/20 transition" title="إلغاء">
                        <X size={15} />
                      </button>
                    )}
                    <button onClick={() => deleteInvitation(inv.id)} className="w-8 h-8 flex items-center justify-center rounded-xl bg-white/5 text-white/30 hover:text-red-400 hover:bg-red-500/10 transition" title="حذف">
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {showCreate && user && (
        <CreateModal
          onClose={() => setShowCreate(false)}
          onCreate={inv => setInvitations(prev => [inv, ...prev])}
          currentUserId={user.id}
        />
      )}

      {selectedInv && (
        <InvitationLinkModal invitation={selectedInv} onClose={() => setSelectedInv(null)} />
      )}
    </AdminLayout>
  );
};
