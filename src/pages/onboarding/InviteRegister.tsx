import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import {
  CheckCircle, XCircle, Clock, Loader2, Eye, EyeOff,
  User, Lock, Phone, AlertCircle, Building2, Stethoscope,
  FlaskConical, Pill, Factory, Upload, Camera
} from 'lucide-react';

interface Invitation {
  id: string;
  token: string;
  entity_type: 'doctor' | 'clinic' | 'pharmacy' | 'lab' | 'pharma_company';
  invited_name: string;
  invited_email: string;
  invited_phone: string;
  specialty: string;
  city: string;
  pre_filled_data: Record<string, any>;
  notes: string;
  status: string;
  expires_at: string;
}

const ENTITY_CONFIG = {
  doctor: { label: 'طبيب', Icon: Stethoscope, color: '#3b82f6', gradient: 'linear-gradient(135deg,#3b82f6,#1d4ed8)' },
  clinic: { label: 'عيادة / مركز طبي', Icon: Building2, color: '#10b981', gradient: 'linear-gradient(135deg,#10b981,#059669)' },
  pharmacy: { label: 'صيدلية', Icon: Pill, color: '#ef4444', gradient: 'linear-gradient(135deg,#ef4444,#dc2626)' },
  lab: { label: 'مختبر تحاليل', Icon: FlaskConical, color: '#f59e0b', gradient: 'linear-gradient(135deg,#f59e0b,#d97706)' },
  pharma_company: { label: 'شركة أدوية', Icon: Factory, color: '#00d2ff', gradient: 'linear-gradient(135deg,#00d2ff,#0072ff)' },
};

const SPECIALTIES = [
  'طب عام', 'طب الأسنان', 'طب العيون', 'طب الأطفال', 'أمراض القلب',
  'أمراض الجهاز الهضمي', 'أمراض النساء والتوليد', 'العظام والمفاصل',
  'الأمراض الجلدية', 'الأنف والأذن والحنجرة', 'الأعصاب',
  'الكلى والمسالك البولية', 'الأورام', 'الغدد الصماء', 'الطب النفسي',
  'الصدر والجهاز التنفسي', 'جراحة عامة', 'جراحة تجميل', 'طب الطوارئ',
  'تخدير وعناية مركزة', 'الأشعة التشخيصية',
];

const CITIES = [
  'القاهرة', 'الإسكندرية', 'الجيزة', 'الأقصر', 'أسوان', 'أسيوط',
  'سوهاج', 'قنا', 'المنيا', 'بني سويف', 'الفيوم', 'بورسعيد', 'السويس',
  'الإسماعيلية', 'دمياط', 'المنصورة', 'طنطا', 'الزقازيق', 'شبين الكوم',
];

export const InviteRegister: React.FC = () => {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const photoRef = useRef<HTMLInputElement>(null);
  const licenseRef = useRef<HTMLInputElement>(null);
  const idRef = useRef<HTMLInputElement>(null);

  const [invitation, setInvitation] = useState<Invitation | null>(null);
  const [loading, setLoading] = useState(true);
  const [invalidToken, setInvalidToken] = useState(false);
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [uploadingLicense, setUploadingLicense] = useState(false);
  const [uploadingId, setUploadingId] = useState(false);

  const [form, setForm] = useState({
    name: '',
    phone: '',
    password: '',
    confirmPassword: '',
    specialty: '',
    city: '',
    address: '',
    bio: '',
    licenseNumber: '',
    nationalId: '',
    yearsExperience: 0,
    consultationFee: 200,
    gender: 'male',
    photoUrl: '',
    licenseUrl: '',
    nationalIdUrl: '',
    description: '',
    type: 'private_clinic',
  });

  useEffect(() => {
    fetchInvitation();
  }, [token]);

  const fetchInvitation = async () => {
    if (!token) { setInvalidToken(true); setLoading(false); return; }
    try {
      const { data, error } = await supabase
        .from('platform_invitations')
        .select('*')
        .eq('token', token)
        .maybeSingle();

      if (error || !data) { setInvalidToken(true); setLoading(false); return; }
      if (data.status !== 'pending' || new Date(data.expires_at) < new Date()) {
        setInvalidToken(true); setLoading(false); return;
      }

      setInvitation(data);
      setForm(f => ({
        ...f,
        name: data.invited_name || '',
        phone: data.invited_phone || '',
        specialty: data.specialty || '',
        city: data.city || '',
        ...data.pre_filled_data,
      }));
    } catch {
      setInvalidToken(true);
    } finally {
      setLoading(false);
    }
  };

  const uploadFile = async (file: File, setUploading: (v: boolean) => void, field: 'photoUrl' | 'licenseUrl' | 'nationalIdUrl') => {
    setUploading(true);
    try {
      const ext = file.name.split('.').pop();
      const path = `invite-docs/${token}/${field}-${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage.from('documents').upload(path, file, { upsert: true });
      if (upErr) throw upErr;
      const { data } = supabase.storage.from('documents').getPublicUrl(path);
      setForm(f => ({ ...f, [field]: data.publicUrl }));
    } catch {
      setError('فشل رفع الملف');
    } finally {
      setUploading(false);
    }
  };

  const set = (field: string, val: string | number) => setForm(f => ({ ...f, [field]: val }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!invitation) return;
    if (form.password.length < 6) { setError('كلمة المرور يجب أن تكون 6 أحرف على الأقل'); return; }
    if (form.password !== form.confirmPassword) { setError('كلمتا المرور غير متطابقتين'); return; }
    if (!form.name.trim()) { setError('الاسم مطلوب'); return; }

    setSaving(true);
    setError('');
    try {
      const email = invitation.invited_email;
      const roleMap: Record<string, string> = {
        doctor: 'doctor', clinic: 'clinic', pharmacy: 'clinic',
        lab: 'clinic', pharma_company: 'clinic',
      };
      const role = roleMap[invitation.entity_type] || 'clinic';

      const { data: authData, error: authErr } = await supabase.auth.signUp({ email, password: form.password });
      if (authErr) throw authErr;
      if (!authData.user) throw new Error('فشل إنشاء الحساب');

      const userId = authData.user.id;

      await supabase.from('users').insert({
        id: userId,
        email,
        name: form.name.trim(),
        phone: form.phone || null,
        role,
        is_active: true,
        email_verified_at: new Date().toISOString(),
        registration_status: 'pending_approval',
        invited_via: invitation.id,
      });

      const slug = form.name.trim().toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, '') + '-' + Date.now();

      if (invitation.entity_type === 'doctor') {
        await supabase.from('doctor_profiles').insert({
          user_id: userId,
          name: form.name.trim(),
          gender: form.gender,
          city: form.city,
          address: form.address,
          phone: form.phone,
          specialty: form.specialty,
          bio: form.bio,
          years_of_experience: form.yearsExperience,
          license_number: form.licenseNumber,
          national_id: form.nationalId,
          consultation_fee: form.consultationFee,
          profile_photo: form.photoUrl || null,
          license_url: form.licenseUrl || null,
          national_id_url: form.nationalIdUrl || null,
          slug,
          is_approved: false,
          is_completed: true,
          wallet_balance: 0,
          submitted_at: new Date().toISOString(),
        });
      } else {
        await supabase.from('clinic_profiles').insert({
          user_id: userId,
          name: form.name.trim(),
          type: form.type,
          description: form.description,
          city: form.city,
          address: form.address,
          phone: form.phone,
          logo: form.photoUrl || null,
          slug,
          license_number: form.licenseNumber,
          national_id: form.nationalId,
          license_url: form.licenseUrl || null,
          national_id_url: form.nationalIdUrl || null,
          is_approved: false,
          submitted_at: new Date().toISOString(),
          wallet_balance: 0,
        });
      }

      await supabase.from('platform_invitations').update({
        status: 'accepted',
        accepted_by: userId,
        accepted_at: new Date().toISOString(),
      }).eq('token', token);

      setDone(true);
    } catch (e: any) {
      setError(e.message || 'حدث خطأ، حاول مجدداً');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <Loader2 size={32} className="text-[#00d2ff] animate-spin" />
      </div>
    );
  }

  if (invalidToken) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4" dir="rtl">
        <div className="max-w-md w-full bg-white/5 border border-white/10 rounded-2xl p-8 text-center">
          <div className="w-20 h-20 rounded-full bg-red-500/10 flex items-center justify-center mx-auto mb-6">
            <XCircle size={40} className="text-red-400" />
          </div>
          <h2 className="text-white font-bold text-2xl mb-3">رابط الدعوة غير صالح</h2>
          <p className="text-white/50 mb-6">هذا الرابط إما انتهت صلاحيته أو تم استخدامه مسبقاً أو غير موجود.</p>
          <p className="text-white/30 text-sm">يرجى التواصل مع الجهة التي أرسلت لك الدعوة للحصول على رابط جديد.</p>
        </div>
      </div>
    );
  }

  if (done) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4" dir="rtl">
        <div className="max-w-md w-full bg-white/5 border border-white/10 rounded-2xl p-8 text-center">
          <div className="w-20 h-20 rounded-full bg-green-500/10 flex items-center justify-center mx-auto mb-6">
            <CheckCircle size={40} className="text-green-400" />
          </div>
          <h2 className="text-white font-bold text-2xl mb-3">تم التسجيل بنجاح!</h2>
          <p className="text-white/60 mb-6">
            تم إرسال بياناتك للمراجعة. سيتم التواصل معك خلال 24-48 ساعة بعد مراجعة حسابك وتفعيله.
          </p>
          <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-xl mb-6">
            <p className="text-blue-300 text-sm">يمكنك تسجيل الدخول باستخدام بريدك الإلكتروني وكلمة المرور التي اخترتها لمتابعة حالة طلبك.</p>
          </div>
          <button
            onClick={() => navigate('/login')}
            className="w-full py-3 rounded-xl text-white font-medium"
            style={{ background: 'linear-gradient(135deg,#00d2ff,#0072ff)' }}
          >
            تسجيل الدخول
          </button>
        </div>
      </div>
    );
  }

  if (!invitation) return null;

  const cfg = ENTITY_CONFIG[invitation.entity_type];
  const EntityIcon = cfg.Icon;
  const isDoctor = invitation.entity_type === 'doctor';
  const expiresIn = Math.ceil((new Date(invitation.expires_at).getTime() - Date.now()) / (1000 * 60 * 60 * 24));

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900" dir="rtl">
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
          <div className="p-6 border-b border-white/10" style={{ background: `linear-gradient(135deg, ${cfg.color}20, transparent)` }}>
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ background: cfg.gradient }}>
                <EntityIcon size={26} className="text-white" />
              </div>
              <div>
                <h1 className="text-white font-bold text-xl">دعوة للانضمام كـ {cfg.label}</h1>
                <p className="text-white/50 text-sm mt-0.5">أكمل تسجيلك لتفعيل حسابك على المنصة</p>
              </div>
            </div>

            {invitation.invited_name && (
              <div className="mt-4 p-3 bg-white/5 rounded-xl">
                <p className="text-white/60 text-sm">مرحباً <span className="text-white font-medium">{invitation.invited_name}</span>، تم دعوتك للانضمام إلى منصتنا الطبية.</p>
              </div>
            )}

            {invitation.notes && (
              <div className="mt-3 p-3 bg-white/5 rounded-xl">
                <p className="text-white/50 text-xs">ملاحظة من الإدارة: <span className="text-white/70">{invitation.notes}</span></p>
              </div>
            )}

            <div className="flex items-center gap-2 mt-3">
              <Clock size={13} className="text-amber-400" />
              <span className="text-amber-400 text-xs">تنتهي صلاحية هذا الرابط خلال {expiresIn} يوم</span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            {error && (
              <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3">
                <AlertCircle size={16} className="text-red-400 flex-shrink-0" />
                <p className="text-red-400 text-sm">{error}</p>
              </div>
            )}

            <div className="flex flex-col items-center gap-2 mb-2">
              <div
                onClick={() => photoRef.current?.click()}
                className="w-20 h-20 rounded-full bg-white/5 border-2 border-dashed border-white/20 flex flex-col items-center justify-center cursor-pointer hover:border-[#00d2ff]/50 transition overflow-hidden"
              >
                {form.photoUrl
                  ? <img src={form.photoUrl} className="w-full h-full object-cover" />
                  : uploadingPhoto
                    ? <Loader2 size={20} className="text-[#00d2ff] animate-spin" />
                    : <Camera size={20} className="text-white/30" />}
              </div>
              <input ref={photoRef} type="file" accept="image/*" className="hidden" onChange={e => e.target.files?.[0] && uploadFile(e.target.files[0], setUploadingPhoto, 'photoUrl')} />
              <span className="text-white/30 text-xs">{isDoctor ? 'صورة شخصية' : 'شعار المنشأة'} (اختياري)</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="text-sm text-white/60 mb-1 block">{isDoctor ? 'الاسم بالكامل *' : 'اسم المنشأة *'}</label>
                <div className="relative">
                  <User size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30" />
                  <input value={form.name} onChange={e => set('name', e.target.value)} required className="input-field w-full pr-9" placeholder={isDoctor ? 'د. محمد أحمد' : 'عيادة / مركز ...'} />
                </div>
              </div>

              {isDoctor && (
                <div>
                  <label className="text-sm text-white/60 mb-2 block">الجنس *</label>
                  <div className="flex gap-2">
                    {[{ v: 'male', l: 'ذكر' }, { v: 'female', l: 'أنثى' }].map(g => (
                      <button key={g.v} type="button" onClick={() => set('gender', g.v)}
                        className={`flex-1 py-2 rounded-xl border text-sm transition ${form.gender === g.v ? 'border-[#00d2ff] bg-[#00d2ff]/10 text-[#00d2ff]' : 'border-white/10 text-white/50'}`}>
                        {g.l}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <label className="text-sm text-white/60 mb-1 block">رقم الهاتف *</label>
                <div className="relative">
                  <Phone size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30" />
                  <input value={form.phone} onChange={e => set('phone', e.target.value)} required className="input-field w-full pr-9" placeholder="01xxxxxxxxx" />
                </div>
              </div>

              <div>
                <label className="text-sm text-white/60 mb-1 block">المدينة *</label>
                <select value={form.city} onChange={e => set('city', e.target.value)} required className="input-field w-full">
                  <option value="">-- اختر --</option>
                  {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div className={isDoctor ? '' : 'sm:col-span-2'}>
                <label className="text-sm text-white/60 mb-1 block">العنوان</label>
                <input value={form.address} onChange={e => set('address', e.target.value)} className="input-field w-full" placeholder="الحي / الشارع" />
              </div>

              {isDoctor ? (
                <div>
                  <label className="text-sm text-white/60 mb-1 block">التخصص *</label>
                  <select value={form.specialty} onChange={e => set('specialty', e.target.value)} required className="input-field w-full">
                    <option value="">-- اختر --</option>
                    {SPECIALTIES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              ) : (
                <div>
                  <label className="text-sm text-white/60 mb-1 block">نوع المنشأة</label>
                  <select value={form.type} onChange={e => set('type', e.target.value)} className="input-field w-full">
                    <option value="private_clinic">عيادة خاصة</option>
                    <option value="medical_center">مركز طبي</option>
                    <option value="hospital">مستشفى</option>
                    <option value="pharmacy">صيدلية</option>
                    <option value="lab">مختبر</option>
                    <option value="pharma_company">شركة أدوية</option>
                  </select>
                </div>
              )}

              {isDoctor && (
                <div>
                  <label className="text-sm text-white/60 mb-1 block">سنوات الخبرة: <span className="text-[#00d2ff]">{form.yearsExperience}</span></label>
                  <input type="range" min="0" max="40" value={form.yearsExperience} onChange={e => set('yearsExperience', Number(e.target.value))} className="w-full accent-blue-500" />
                </div>
              )}

              {isDoctor && (
                <div>
                  <label className="text-sm text-white/60 mb-1 block">رسوم الكشف (ج.م) *</label>
                  <input type="number" min="0" value={form.consultationFee} onChange={e => set('consultationFee', Number(e.target.value))} className="input-field w-full" />
                </div>
              )}

              <div className="sm:col-span-2">
                <label className="text-sm text-white/60 mb-1 block">{isDoctor ? 'نبذة عن الطبيب' : 'وصف المنشأة'}</label>
                <textarea value={form.bio || form.description} onChange={e => set(isDoctor ? 'bio' : 'description', e.target.value)} rows={3} className="input-field w-full resize-none" placeholder="اكتب نبذة مختصرة..." />
              </div>

              <div>
                <label className="text-sm text-white/60 mb-1 block">رقم الترخيص / النقابة *</label>
                <input value={form.licenseNumber} onChange={e => set('licenseNumber', e.target.value)} required className="input-field w-full" placeholder="رقم الترخيص" />
              </div>

              <div>
                <label className="text-sm text-white/60 mb-1 block">الرقم القومي *</label>
                <input value={form.nationalId} onChange={e => set('nationalId', e.target.value)} required maxLength={14} className="input-field w-full" placeholder="14 رقم" />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm text-white/60 block">المستندات</label>
              <DocUploadRow label="ترخيص / بطاقة النقابة" url={form.licenseUrl} loading={uploadingLicense} inputRef={licenseRef} onUpload={f => uploadFile(f, setUploadingLicense, 'licenseUrl')} />
              <DocUploadRow label="صورة البطاقة القومية" url={form.nationalIdUrl} loading={uploadingId} inputRef={idRef} onUpload={f => uploadFile(f, setUploadingId, 'nationalIdUrl')} />
            </div>

            <div className="border-t border-white/10 pt-5 space-y-4">
              <p className="text-white/40 text-xs font-medium">بيانات الدخول</p>
              <div className="bg-white/3 border border-white/10 rounded-xl px-4 py-3">
                <p className="text-white/40 text-xs mb-0.5">البريد الإلكتروني (محدد مسبقاً)</p>
                <p className="text-white font-medium">{invitation.invited_email}</p>
              </div>

              <div>
                <label className="text-sm text-white/60 mb-1 block">كلمة المرور *</label>
                <div className="relative">
                  <Lock size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30" />
                  <input type={showPass ? 'text' : 'password'} value={form.password} onChange={e => set('password', e.target.value)} required className="input-field w-full pr-9 pl-9" placeholder="6 أحرف على الأقل" />
                  <button type="button" onClick={() => setShowPass(!showPass)} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white">
                    {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="text-sm text-white/60 mb-1 block">تأكيد كلمة المرور *</label>
                <div className="relative">
                  <Lock size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30" />
                  <input type={showPass ? 'text' : 'password'} value={form.confirmPassword} onChange={e => set('confirmPassword', e.target.value)} required className="input-field w-full pr-9" placeholder="أعد كتابة كلمة المرور" />
                </div>
              </div>
            </div>

            <button type="submit" disabled={saving} className="w-full py-3 rounded-xl text-white font-bold text-lg disabled:opacity-50 flex items-center justify-center gap-2 transition" style={{ background: cfg.gradient }}>
              {saving ? <Loader2 size={20} className="animate-spin" /> : <CheckCircle size={20} />}
              {saving ? 'جاري إنشاء الحساب...' : 'إنشاء الحساب وإرسال للمراجعة'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

interface DocUploadRowProps {
  label: string;
  url: string;
  loading: boolean;
  inputRef: React.RefObject<HTMLInputElement>;
  onUpload: (f: File) => void;
}

const DocUploadRow: React.FC<DocUploadRowProps> = ({ label, url, loading, inputRef, onUpload }) => (
  <div onClick={() => inputRef.current?.click()} className={`flex items-center gap-3 p-3 rounded-xl border-2 border-dashed cursor-pointer transition ${url ? 'border-green-500/30 bg-green-500/5' : 'border-white/10 hover:border-[#00d2ff]/30'}`}>
    <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${url ? 'bg-green-500/20' : 'bg-white/5'}`}>
      {loading ? <Loader2 size={15} className="animate-spin text-[#00d2ff]" /> : url ? <CheckCircle size={15} className="text-green-400" /> : <Upload size={15} className="text-white/30" />}
    </div>
    <div className="flex-1 min-w-0">
      <p className={`text-sm ${url ? 'text-green-400' : 'text-white/70'}`}>{url ? 'تم الرفع بنجاح' : label}</p>
    </div>
    <input ref={inputRef} type="file" accept="image/*,.pdf" className="hidden" onChange={e => e.target.files?.[0] && onUpload(e.target.files[0])} />
  </div>
);
