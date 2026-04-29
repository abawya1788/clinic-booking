import React, { useState, useEffect, useCallback } from 'react';
import { AdminLayout } from '../../components/AdminLayout';
import { supabase } from '../../lib/supabase';
import {
  CheckSquare, X, Check, Clock, Building2, UserCog,
  FlaskConical, Pill, Factory, Eye, Search,
  FileText, Phone, Mail, MapPin, Calendar, Star,
  RefreshCw, Loader2, ExternalLink
} from 'lucide-react';

type ApprovalStatus = 'pending' | 'approved' | 'rejected';
type EntityKind = 'clinic' | 'doctor';

interface ApprovalRequest {
  id: string;
  userId: string;
  entityType: EntityKind;
  name: string;
  email: string;
  phone: string;
  city: string;
  specialty?: string;
  submittedAt: string;
  status: ApprovalStatus;
  licenseNumber?: string;
  licenseUrl?: string;
  nationalIdUrl?: string;
  degreeUrl?: string;
  rejectionReason?: string;
  bio?: string;
  yearsExperience?: number;
  subscriptionPlan?: string;
  address?: string;
  logoUrl?: string;
}

const ENTITY_CONFIG: Record<EntityKind, { label: string; Icon: typeof Building2; color: string; bg: string }> = {
  clinic: { label: 'عيادة', Icon: Building2, color: '#10b981', bg: 'rgba(16,185,129,0.15)' },
  doctor: { label: 'طبيب', Icon: UserCog, color: '#3b82f6', bg: 'rgba(59,130,246,0.15)' },
};

const STATUS_CONFIG: Record<ApprovalStatus, { label: string; color: string; bg: string; Icon: typeof Check }> = {
  pending: { label: 'قيد المراجعة', color: '#f59e0b', bg: 'rgba(245,158,11,0.15)', Icon: Clock },
  approved: { label: 'مقبول', color: '#10b981', bg: 'rgba(16,185,129,0.15)', Icon: Check },
  rejected: { label: 'مرفوض', color: '#ef4444', bg: 'rgba(239,68,68,0.15)', Icon: X },
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('ar-EG', {
    year: 'numeric', month: 'long', day: 'numeric',
  });
}

interface DetailModalProps {
  request: ApprovalRequest;
  onClose: () => void;
  onApprove: (id: string, type: EntityKind, userId: string) => Promise<void>;
  onReject: (id: string, type: EntityKind, userId: string, reason: string) => Promise<void>;
  processing: boolean;
}

function DetailModal({ request, onClose, onApprove, onReject, processing }: DetailModalProps) {
  const [rejectReason, setRejectReason] = useState('');
  const [showRejectForm, setShowRejectForm] = useState(false);
  const entity = ENTITY_CONFIG[request.entityType];
  const status = STATUS_CONFIG[request.status];
  const Icon = entity.Icon;

  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-[#12121e] border border-white/10 rounded-2xl w-full max-w-2xl shadow-2xl" onClick={e => e.stopPropagation()}>
        <div className="p-5 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: entity.bg }}>
              <Icon size={20} style={{ color: entity.color }} />
            </div>
            <div>
              <h3 className="text-white font-bold">{request.name}</h3>
              <span className="text-xs" style={{ color: entity.color }}>{entity.label}</span>
            </div>
          </div>
          <button onClick={onClose} className="text-white/40 hover:text-white transition">
            <X size={20} />
          </button>
        </div>

        <div className="p-5 space-y-4 max-h-[65vh] overflow-y-auto">
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold" style={{ backgroundColor: status.bg, color: status.color }}>
              <status.Icon size={12} />
              {status.label}
            </span>
            {request.submittedAt && (
              <span className="text-white/30 text-xs">{formatDate(request.submittedAt)}</span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white/3 rounded-xl p-3">
              <div className="flex items-center gap-2 text-white/40 text-xs mb-1"><Mail size={12} />البريد الإلكتروني</div>
              <p className="text-white text-sm">{request.email}</p>
            </div>
            <div className="bg-white/3 rounded-xl p-3">
              <div className="flex items-center gap-2 text-white/40 text-xs mb-1"><Phone size={12} />رقم الهاتف</div>
              <p className="text-white text-sm">{request.phone || '-'}</p>
            </div>
            <div className="bg-white/3 rounded-xl p-3">
              <div className="flex items-center gap-2 text-white/40 text-xs mb-1"><MapPin size={12} />المدينة</div>
              <p className="text-white text-sm">{request.city || '-'}</p>
            </div>
            {request.licenseNumber && (
              <div className="bg-white/3 rounded-xl p-3">
                <div className="flex items-center gap-2 text-white/40 text-xs mb-1"><FileText size={12} />رقم الترخيص</div>
                <p className="text-white text-sm font-mono">{request.licenseNumber}</p>
              </div>
            )}
            {request.specialty && (
              <div className="bg-white/3 rounded-xl p-3 col-span-2">
                <div className="flex items-center gap-2 text-white/40 text-xs mb-1"><Star size={12} />التخصص</div>
                <p className="text-white text-sm">{request.specialty}</p>
              </div>
            )}
            {request.yearsExperience !== undefined && (
              <div className="bg-white/3 rounded-xl p-3">
                <div className="flex items-center gap-2 text-white/40 text-xs mb-1">سنوات الخبرة</div>
                <p className="text-white text-sm">{request.yearsExperience} سنة</p>
              </div>
            )}
            {request.subscriptionPlan && (
              <div className="bg-white/3 rounded-xl p-3">
                <div className="flex items-center gap-2 text-white/40 text-xs mb-1">خطة الاشتراك</div>
                <p className="text-white text-sm">{request.subscriptionPlan}</p>
              </div>
            )}
          </div>

          {request.bio && (
            <div className="bg-white/3 rounded-xl p-3">
              <div className="text-white/40 text-xs mb-1">النبذة</div>
              <p className="text-white/80 text-sm leading-relaxed">{request.bio}</p>
            </div>
          )}

          <div>
            <p className="text-white/50 text-xs mb-2 flex items-center gap-1.5"><FileText size={12} />المستندات المرفقة</p>
            <div className="space-y-1.5">
              {request.licenseUrl && (
                <a href={request.licenseUrl} target="_blank" rel="noreferrer" className="flex items-center justify-between bg-white/3 rounded-xl px-3 py-2 hover:bg-white/5 transition" onClick={e => e.stopPropagation()}>
                  <span className="text-white/70 text-sm">ترخيص / بطاقة النقابة</span>
                  <ExternalLink size={14} className="text-[#00d2ff]" />
                </a>
              )}
              {request.nationalIdUrl && (
                <a href={request.nationalIdUrl} target="_blank" rel="noreferrer" className="flex items-center justify-between bg-white/3 rounded-xl px-3 py-2 hover:bg-white/5 transition" onClick={e => e.stopPropagation()}>
                  <span className="text-white/70 text-sm">البطاقة القومية</span>
                  <ExternalLink size={14} className="text-[#00d2ff]" />
                </a>
              )}
              {request.degreeUrl && (
                <a href={request.degreeUrl} target="_blank" rel="noreferrer" className="flex items-center justify-between bg-white/3 rounded-xl px-3 py-2 hover:bg-white/5 transition" onClick={e => e.stopPropagation()}>
                  <span className="text-white/70 text-sm">شهادة التخصص</span>
                  <ExternalLink size={14} className="text-[#00d2ff]" />
                </a>
              )}
              {!request.licenseUrl && !request.nationalIdUrl && !request.degreeUrl && (
                <p className="text-white/20 text-sm text-center py-2">لا توجد مستندات مرفوعة</p>
              )}
            </div>
          </div>

          {request.rejectionReason && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-3">
              <p className="text-red-400/80 text-xs mb-1">سبب الرفض السابق</p>
              <p className="text-white/70 text-sm">{request.rejectionReason}</p>
            </div>
          )}

          {showRejectForm && (
            <div>
              <p className="text-white/50 text-xs mb-2">سبب الرفض *</p>
              <textarea
                value={rejectReason}
                onChange={e => setRejectReason(e.target.value)}
                placeholder="اكتب سبب الرفض بشكل واضح..."
                rows={3}
                className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-white text-sm placeholder:text-white/30 focus:outline-none focus:border-red-500/40 resize-none"
              />
            </div>
          )}
        </div>

        {request.status === 'pending' && (
          <div className="p-5 border-t border-white/10 flex gap-3">
            {!showRejectForm ? (
              <>
                <button
                  onClick={() => onApprove(request.id, request.entityType, request.userId)}
                  disabled={processing}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-white font-semibold text-sm disabled:opacity-50"
                  style={{ background: 'linear-gradient(135deg,#10b981,#059669)' }}
                >
                  {processing ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
                  قبول الطلب
                </button>
                <button
                  onClick={() => setShowRejectForm(true)}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl border border-red-500/30 text-red-400 hover:bg-red-500/10 font-semibold text-sm"
                >
                  <X size={16} />
                  رفض الطلب
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => onReject(request.id, request.entityType, request.userId, rejectReason)}
                  disabled={!rejectReason.trim() || processing}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-white font-semibold text-sm disabled:opacity-40"
                  style={{ background: 'linear-gradient(135deg,#ef4444,#dc2626)' }}
                >
                  {processing ? <Loader2 size={16} className="animate-spin" /> : <X size={16} />}
                  تأكيد الرفض
                </button>
                <button onClick={() => setShowRejectForm(false)} className="px-4 py-2.5 rounded-xl bg-white/5 text-white/60 hover:text-white font-semibold text-sm">
                  إلغاء
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export const Approvals: React.FC = () => {
  const [requests, setRequests] = useState<ApprovalRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<ApprovalStatus | 'all'>('all');
  const [filterType, setFilterType] = useState<EntityKind | 'all'>('all');
  const [selectedRequest, setSelectedRequest] = useState<ApprovalRequest | null>(null);

  const fetchRequests = useCallback(async () => {
    setLoading(true);
    try {
      const [{ data: clinics }, { data: doctors }] = await Promise.all([
        supabase
          .from('clinic_profiles')
          .select('id, user_id, name, phone, city, address, license_number, license_url, national_id_url, submitted_at, is_approved, rejection_reason, subscription_plan, logo, users(email)')
          .not('submitted_at', 'is', null)
          .order('submitted_at', { ascending: false }),
        supabase
          .from('doctor_profiles')
          .select('id, user_id, name, phone, city, address, specialty, license_number, license_url, national_id_url, submitted_at, is_approved, rejection_reason, bio, years_of_experience, users(email)')
          .not('submitted_at', 'is', null)
          .order('submitted_at', { ascending: false }),
      ]);

      const clinicRequests: ApprovalRequest[] = (clinics || []).map((c: any) => ({
        id: c.id,
        userId: c.user_id,
        entityType: 'clinic' as EntityKind,
        name: c.name,
        email: c.users?.email || '',
        phone: c.phone || '',
        city: c.city || '',
        address: c.address || '',
        licenseNumber: c.license_number || '',
        licenseUrl: c.license_url || '',
        nationalIdUrl: c.national_id_url || '',
        submittedAt: c.submitted_at,
        status: c.is_approved ? 'approved' : c.rejection_reason ? 'rejected' : 'pending',
        rejectionReason: c.rejection_reason || '',
        subscriptionPlan: c.subscription_plan || '',
        logoUrl: c.logo || '',
      }));

      const doctorRequests: ApprovalRequest[] = (doctors || []).map((d: any) => ({
        id: d.id,
        userId: d.user_id,
        entityType: 'doctor' as EntityKind,
        name: d.name || '',
        email: d.users?.email || '',
        phone: d.phone || '',
        city: d.city || '',
        address: d.address || '',
        specialty: d.specialty || '',
        licenseNumber: d.license_number || '',
        licenseUrl: d.license_url || '',
        nationalIdUrl: d.national_id_url || '',
        submittedAt: d.submitted_at,
        status: d.is_approved ? 'approved' : d.rejection_reason ? 'rejected' : 'pending',
        rejectionReason: d.rejection_reason || '',
        bio: d.bio || '',
        yearsExperience: d.years_of_experience || 0,
      }));

      setRequests([...clinicRequests, ...doctorRequests].sort((a, b) =>
        new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()
      ));
    } catch {
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchRequests(); }, [fetchRequests]);

  const handleApprove = async (id: string, type: EntityKind, userId: string) => {
    setProcessing(true);
    try {
      const table = type === 'clinic' ? 'clinic_profiles' : 'doctor_profiles';
      await supabase.from(table).update({
        is_approved: true,
        rejection_reason: '',
        reviewed_at: new Date().toISOString(),
      }).eq('id', id);

      await supabase.from('users').update({ registration_status: 'approved' }).eq('id', userId);

      setRequests(prev => prev.map(r => r.id === id ? { ...r, status: 'approved' as ApprovalStatus, rejectionReason: '' } : r));
      setSelectedRequest(null);
    } catch {
    } finally {
      setProcessing(false);
    }
  };

  const handleReject = async (id: string, type: EntityKind, userId: string, reason: string) => {
    setProcessing(true);
    try {
      const table = type === 'clinic' ? 'clinic_profiles' : 'doctor_profiles';
      await supabase.from(table).update({
        is_approved: false,
        rejection_reason: reason,
        reviewed_at: new Date().toISOString(),
      }).eq('id', id);

      await supabase.from('users').update({ registration_status: 'rejected' }).eq('id', userId);

      setRequests(prev => prev.map(r => r.id === id ? { ...r, status: 'rejected' as ApprovalStatus, rejectionReason: reason } : r));
      setSelectedRequest(null);
    } catch {
    } finally {
      setProcessing(false);
    }
  };

  const filtered = requests.filter(r => {
    const matchSearch = r.name.toLowerCase().includes(search.toLowerCase()) ||
      r.email.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === 'all' || r.status === filterStatus;
    const matchType = filterType === 'all' || r.entityType === filterType;
    return matchSearch && matchStatus && matchType;
  });

  const pendingCount = requests.filter(r => r.status === 'pending').length;
  const approvedCount = requests.filter(r => r.status === 'approved').length;
  const rejectedCount = requests.filter(r => r.status === 'rejected').length;

  return (
    <AdminLayout>
      <div className="space-y-6" dir="rtl">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold text-white">طلبات الموافقة</h2>
            <p className="text-white/50 mt-1">مراجعة وإدارة طلبات انضمام الأطباء والعيادات</p>
          </div>
          <button onClick={fetchRequests} disabled={loading} className="flex items-center gap-2 px-4 py-2 rounded-xl border border-white/10 text-white/60 hover:text-white transition">
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            تحديث
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="card p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-yellow-500/15 flex items-center justify-center">
              <Clock size={24} className="text-yellow-400" />
            </div>
            <div>
              <div className="text-2xl font-bold text-white">{pendingCount}</div>
              <div className="text-white/50 text-sm">قيد المراجعة</div>
            </div>
          </div>
          <div className="card p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-green-500/15 flex items-center justify-center">
              <Check size={24} className="text-green-400" />
            </div>
            <div>
              <div className="text-2xl font-bold text-white">{approvedCount}</div>
              <div className="text-white/50 text-sm">مقبول</div>
            </div>
          </div>
          <div className="card p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-red-500/15 flex items-center justify-center">
              <X size={24} className="text-red-400" />
            </div>
            <div>
              <div className="text-2xl font-bold text-white">{rejectedCount}</div>
              <div className="text-white/50 text-sm">مرفوض</div>
            </div>
          </div>
        </div>

        <div className="card p-4 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="بحث باسم الجهة أو البريد..."
              className="w-full pr-9 pl-3 py-2 bg-white/5 border border-white/8 rounded-xl text-white text-sm placeholder:text-white/30 focus:outline-none focus:border-[#00d2ff]/40"
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            {(['all', 'pending', 'approved', 'rejected'] as const).map(s => {
              const isActive = filterStatus === s;
              const cfg = s !== 'all' ? STATUS_CONFIG[s] : null;
              return (
                <button
                  key={s}
                  onClick={() => setFilterStatus(s)}
                  className={`px-3 py-2 rounded-xl text-xs font-medium transition ${isActive ? 'text-white' : 'bg-white/5 text-white/50 hover:text-white'}`}
                  style={isActive && cfg ? { backgroundColor: cfg.bg, color: cfg.color } : isActive ? { backgroundColor: 'rgba(0,210,255,0.15)', color: '#00d2ff' } : {}}
                >
                  {s === 'all' ? 'الكل' : cfg?.label}
                  {s !== 'all' && <span className="mr-1.5 opacity-60">{requests.filter(r => r.status === s).length}</span>}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex gap-2">
          {(['all', 'clinic', 'doctor'] as const).map(t => {
            const isActive = filterType === t;
            const cfg = t !== 'all' ? ENTITY_CONFIG[t] : null;
            const Icon = cfg?.Icon;
            return (
              <button
                key={t}
                onClick={() => setFilterType(t)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition ${isActive ? 'text-white' : 'bg-white/5 text-white/40 hover:text-white'}`}
                style={isActive && cfg ? { backgroundColor: cfg.bg, color: cfg.color } : isActive ? { backgroundColor: 'rgba(0,210,255,0.15)', color: '#00d2ff' } : {}}
              >
                {Icon && <Icon size={12} />}
                {t === 'all' ? 'الكل' : cfg?.label}
              </button>
            );
          })}
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 size={28} className="text-[#00d2ff] animate-spin" />
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.length === 0 ? (
              <div className="card p-12 text-center">
                <CheckSquare size={40} className="text-white/10 mx-auto mb-3" />
                <p className="text-white/30">لا توجد طلبات بعد</p>
                <p className="text-white/20 text-sm mt-1">سيظهر هنا الطلبات عند تسجيل الأطباء والعيادات</p>
              </div>
            ) : (
              filtered.map(request => {
                const entity = ENTITY_CONFIG[request.entityType];
                const status = STATUS_CONFIG[request.status];
                const EntityIcon = entity.Icon;
                const StatusIcon = status.Icon;
                return (
                  <div
                    key={request.id}
                    className="card p-4 flex items-center gap-4 hover:border-white/15 transition cursor-pointer"
                    onClick={() => setSelectedRequest(request)}
                  >
                    <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: entity.bg }}>
                      <EntityIcon size={20} style={{ color: entity.color }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                        <h3 className="text-white font-semibold text-sm">{request.name || request.email}</h3>
                        <span className="px-2 py-0.5 rounded-full text-xs font-medium" style={{ backgroundColor: entity.bg, color: entity.color }}>{entity.label}</span>
                      </div>
                      <div className="flex items-center gap-3 flex-wrap">
                        <span className="text-white/40 text-xs flex items-center gap-1"><Mail size={11} />{request.email}</span>
                        {request.city && <span className="text-white/40 text-xs flex items-center gap-1"><MapPin size={11} />{request.city}</span>}
                        {request.specialty && <span className="text-white/40 text-xs flex items-center gap-1"><Star size={11} />{request.specialty}</span>}
                        <span className="text-white/30 text-xs flex items-center gap-1"><Calendar size={11} />{formatDate(request.submittedAt)}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 flex-shrink-0">
                      <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold" style={{ backgroundColor: status.bg, color: status.color }}>
                        <StatusIcon size={11} />
                        {status.label}
                      </span>
                      {request.status === 'pending' && (
                        <div className="flex gap-2" onClick={e => e.stopPropagation()}>
                          <button
                            onClick={() => handleApprove(request.id, request.entityType, request.userId)}
                            disabled={processing}
                            className="w-8 h-8 flex items-center justify-center rounded-xl bg-green-500/15 text-green-400 hover:bg-green-500/25 transition"
                          >
                            {processing ? <Loader2 size={14} className="animate-spin" /> : <Check size={15} />}
                          </button>
                        </div>
                      )}
                      <button
                        onClick={e => { e.stopPropagation(); setSelectedRequest(request); }}
                        className="w-8 h-8 flex items-center justify-center rounded-xl bg-white/5 text-white/40 hover:text-white hover:bg-white/10 transition"
                      >
                        <Eye size={15} />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>

      {selectedRequest && (
        <DetailModal
          request={selectedRequest}
          onClose={() => setSelectedRequest(null)}
          onApprove={handleApprove}
          onReject={handleReject}
          processing={processing}
        />
      )}
    </AdminLayout>
  );
};
