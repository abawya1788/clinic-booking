import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import {
  Building2, Upload, ChevronRight, ChevronLeft, CheckCircle,
  MapPin, Phone, Clock, FileText, CreditCard, Camera, Loader2, AlertCircle
} from 'lucide-react';

const SPECIALTIES = [
  'عيادة عامة', 'طب الأسنان', 'طب العيون', 'طب الأطفال', 'أمراض القلب',
  'أمراض الجهاز الهضمي', 'أمراض النساء والتوليد', 'العظام والمفاصل',
  'الأمراض الجلدية', 'الأنف والأذن والحنجرة', 'الأعصاب', 'الكلى والمسالك البولية',
  'الأورام', 'الغدد الصماء', 'الطب النفسي', 'الصدر والجهاز التنفسي',
  'الرعاية التلطيفية', 'عيادة متعددة التخصصات'
];

const CLINIC_TYPES = [
  { value: 'private_clinic', label: 'عيادة خاصة' },
  { value: 'medical_center', label: 'مركز طبي' },
  { value: 'hospital', label: 'مستشفى' },
  { value: 'polyclinic', label: 'عيادات متعددة' },
];

const CITIES = [
  'القاهرة', 'الإسكندرية', 'الجيزة', 'الأقصر', 'أسوان', 'أسيوط',
  'سوهاج', 'قنا', 'المنيا', 'بني سويف', 'الفيوم', 'بورسعيد', 'السويس',
  'الإسماعيلية', 'دمياط', 'المنصورة', 'طنطا', 'الزقازيق', 'شبين الكوم',
  'بنها', 'الشرقية', 'كفر الشيخ', 'دمنهور', 'مرسى مطروح', 'العريش',
];

const PLANS = [
  { id: 'basic', name: 'الأساسية', price: 199, features: ['حتى 2 طبيب', 'دعم أساسي', 'صفحة عامة'] },
  { id: 'pro', name: 'الاحترافية', price: 499, features: ['حتى 10 أطباء', 'تحليلات متقدمة', 'دعم أولوية', 'صفحة مميزة'] },
  { id: 'enterprise', name: 'المؤسسية', price: 999, features: ['أطباء غير محدودين', 'تقارير كاملة', 'مدير حساب مخصص', 'تخصيص كامل'] },
];

const STEPS = [
  { id: 1, title: 'المعلومات الأساسية', icon: Building2 },
  { id: 2, title: 'بيانات الاتصال', icon: Phone },
  { id: 3, title: 'أوقات العمل', icon: Clock },
  { id: 4, title: 'المستندات', icon: FileText },
  { id: 5, title: 'خطة الاشتراك', icon: CreditCard },
];

const DAYS = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

interface WorkingDay {
  open: boolean;
  from: string;
  to: string;
}

interface FormData {
  name: string;
  type: string;
  specialty: string;
  description: string;
  city: string;
  address: string;
  phone: string;
  whatsapp: string;
  email: string;
  website: string;
  workingDays: Record<string, WorkingDay>;
  logoUrl: string;
  licenseUrl: string;
  nationalIdUrl: string;
  licenseNumber: string;
  nationalId: string;
  subscriptionPlan: string;
}

export const ClinicRegistration: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingLicense, setUploadingLicense] = useState(false);
  const [uploadingId, setUploadingId] = useState(false);
  const [error, setError] = useState('');
  const logoRef = useRef<HTMLInputElement>(null);
  const licenseRef = useRef<HTMLInputElement>(null);
  const idRef = useRef<HTMLInputElement>(null);

  const defaultDays: Record<string, WorkingDay> = {};
  DAYS.forEach(d => { defaultDays[d] = { open: d !== 'الجمعة', from: '09:00', to: '21:00' }; });

  const [form, setForm] = useState<FormData>({
    name: '', type: 'private_clinic', specialty: '', description: '',
    city: '', address: '', phone: '', whatsapp: '', email: '', website: '',
    workingDays: defaultDays,
    logoUrl: '', licenseUrl: '', nationalIdUrl: '',
    licenseNumber: '', nationalId: '', subscriptionPlan: 'pro',
  });

  const set = (field: keyof FormData, val: string) => setForm(f => ({ ...f, [field]: val }));

  const uploadFile = async (
    file: File,
    setLoading: (v: boolean) => void,
    field: keyof FormData
  ) => {
    if (!user) return;
    setLoading(true);
    try {
      const ext = file.name.split('.').pop();
      const path = `clinic-docs/${user.id}/${field}-${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage.from('documents').upload(path, file, { upsert: true });
      if (upErr) throw upErr;
      const { data } = supabase.storage.from('documents').getPublicUrl(path);
      setForm(f => ({ ...f, [field]: data.publicUrl }));
    } catch {
      setError('فشل رفع الملف، تأكد من صيغة الملف وحاول مجدداً');
    } finally {
      setLoading(false);
    }
  };

  const validateStep = () => {
    if (step === 1) {
      if (!form.name.trim()) return 'اسم العيادة مطلوب';
      if (!form.specialty) return 'التخصص مطلوب';
    }
    if (step === 2) {
      if (!form.city) return 'المدينة مطلوبة';
      if (!form.address.trim()) return 'العنوان مطلوب';
      if (!form.phone.trim()) return 'رقم الهاتف مطلوب';
    }
    if (step === 4) {
      if (!form.licenseNumber.trim()) return 'رقم الترخيص مطلوب';
      if (!form.nationalId.trim()) return 'الرقم القومي مطلوب';
    }
    return '';
  };

  const next = () => {
    const err = validateStep();
    if (err) { setError(err); return; }
    setError('');
    setStep(s => s + 1);
  };

  const prev = () => { setError(''); setStep(s => s - 1); };

  const handleSubmit = async () => {
    setSaving(true);
    setError('');
    try {
      const slug = form.name.trim().toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, '') + '-' + Date.now();
      const { error: profileErr } = await supabase.from('clinic_profiles').upsert({
        user_id: user!.id,
        name: form.name.trim(),
        type: form.type,
        description: form.description,
        city: form.city,
        address: form.address,
        phone: form.phone,
        logo: form.logoUrl || null,
        slug,
        license_number: form.licenseNumber,
        national_id: form.nationalId,
        license_url: form.licenseUrl || null,
        national_id_url: form.nationalIdUrl || null,
        working_hours: form.workingDays,
        subscription_plan: form.subscriptionPlan,
        is_approved: false,
        submitted_at: new Date().toISOString(),
        wallet_balance: 0,
      }, { onConflict: 'user_id' });

      if (profileErr) throw profileErr;

      await supabase.from('users').update({ registration_status: 'pending_approval' }).eq('id', user!.id);

      navigate('/clinic/pending');
    } catch (e: any) {
      setError(e.message || 'حدث خطأ، حاول مجدداً');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex flex-col" dir="rtl">
      <div className="bg-slate-900/80 border-b border-white/5 px-6 py-4 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg,#00d2ff,#0072ff)' }}>
          <Building2 size={20} className="text-white" />
        </div>
        <div>
          <h1 className="text-white font-bold text-lg">تسجيل عيادة جديدة</h1>
          <p className="text-white/40 text-sm">أكمل بياناتك لتفعيل حسابك</p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto w-full px-4 py-8 flex-1">
        <div className="flex items-center justify-between mb-8 relative">
          <div className="absolute top-5 right-5 left-5 h-0.5 bg-white/10 -z-0" />
          {STEPS.map((s) => {
            const Icon = s.icon;
            const done = step > s.id;
            const active = step === s.id;
            return (
              <div key={s.id} className="flex flex-col items-center gap-2 z-10">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all ${
                  done ? 'bg-[#00d2ff] border-[#00d2ff]' :
                  active ? 'bg-[#00d2ff]/20 border-[#00d2ff]' :
                  'bg-slate-800 border-white/10'
                }`}>
                  {done ? <CheckCircle size={18} className="text-white" /> : <Icon size={18} className={active ? 'text-[#00d2ff]' : 'text-white/30'} />}
                </div>
                <span className={`text-xs hidden sm:block ${active ? 'text-[#00d2ff]' : done ? 'text-white/60' : 'text-white/20'}`}>{s.title}</span>
              </div>
            );
          })}
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3">
            <AlertCircle size={18} className="text-red-400 flex-shrink-0" />
            <p className="text-red-400 text-sm">{error}</p>
          </div>
        )}

        <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
          {step === 1 && (
            <div className="space-y-5">
              <h2 className="text-white font-bold text-xl mb-6">المعلومات الأساسية</h2>

              <div className="flex flex-col items-center gap-3 mb-6">
                <div
                  onClick={() => logoRef.current?.click()}
                  className="w-24 h-24 rounded-2xl bg-white/5 border-2 border-dashed border-white/20 flex flex-col items-center justify-center cursor-pointer hover:border-[#00d2ff]/50 transition overflow-hidden"
                >
                  {form.logoUrl ? (
                    <img src={form.logoUrl} className="w-full h-full object-cover" />
                  ) : (
                    <>
                      {uploadingLogo ? <Loader2 size={22} className="text-[#00d2ff] animate-spin" /> : <Camera size={22} className="text-white/30 mb-1" />}
                      <span className="text-white/30 text-xs">شعار العيادة</span>
                    </>
                  )}
                </div>
                <input ref={logoRef} type="file" accept="image/*" className="hidden" onChange={e => e.target.files?.[0] && uploadFile(e.target.files[0], setUploadingLogo, 'logoUrl')} />
                <span className="text-white/30 text-xs">اختياري - صورة الشعار</span>
              </div>

              <div>
                <label className="text-sm text-white/60 mb-1 block">اسم العيادة *</label>
                <input value={form.name} onChange={e => set('name', e.target.value)} className="input-field w-full" placeholder="مثال: عيادة الدكتور أحمد للأطفال" />
              </div>

              <div>
                <label className="text-sm text-white/60 mb-1 block">نوع المنشأة *</label>
                <select value={form.type} onChange={e => set('type', e.target.value)} className="input-field w-full">
                  {CLINIC_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                </select>
              </div>

              <div>
                <label className="text-sm text-white/60 mb-1 block">التخصص الرئيسي *</label>
                <select value={form.specialty} onChange={e => set('specialty', e.target.value)} className="input-field w-full">
                  <option value="">-- اختر التخصص --</option>
                  {SPECIALTIES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>

              <div>
                <label className="text-sm text-white/60 mb-1 block">وصف العيادة</label>
                <textarea value={form.description} onChange={e => set('description', e.target.value)} rows={3} className="input-field w-full resize-none" placeholder="اكتب وصفاً مختصراً عن العيادة وخدماتها..." />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <h2 className="text-white font-bold text-xl mb-6">بيانات الاتصال والموقع</h2>

              <div>
                <label className="text-sm text-white/60 mb-1 block">المدينة *</label>
                <select value={form.city} onChange={e => set('city', e.target.value)} className="input-field w-full">
                  <option value="">-- اختر المدينة --</option>
                  {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div>
                <label className="text-sm text-white/60 mb-1 block">العنوان التفصيلي *</label>
                <div className="relative">
                  <MapPin size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30" />
                  <input value={form.address} onChange={e => set('address', e.target.value)} className="input-field w-full pr-9" placeholder="الشارع، الحي، الرقم البريدي" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-white/60 mb-1 block">رقم الهاتف *</label>
                  <div className="relative">
                    <Phone size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30" />
                    <input value={form.phone} onChange={e => set('phone', e.target.value)} className="input-field w-full pr-9" placeholder="01xxxxxxxxx" />
                  </div>
                </div>
                <div>
                  <label className="text-sm text-white/60 mb-1 block">واتساب</label>
                  <input value={form.whatsapp} onChange={e => set('whatsapp', e.target.value)} className="input-field w-full" placeholder="01xxxxxxxxx" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-white/60 mb-1 block">البريد الإلكتروني</label>
                  <input value={form.email} onChange={e => set('email', e.target.value)} type="email" className="input-field w-full" placeholder="clinic@example.com" />
                </div>
                <div>
                  <label className="text-sm text-white/60 mb-1 block">الموقع الإلكتروني</label>
                  <input value={form.website} onChange={e => set('website', e.target.value)} className="input-field w-full" placeholder="https://..." />
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <h2 className="text-white font-bold text-xl mb-6">أوقات العمل</h2>
              {DAYS.map(day => (
                <div key={day} className="flex items-center gap-4 p-3 bg-white/5 rounded-xl">
                  <button
                    onClick={() => setForm(f => ({ ...f, workingDays: { ...f.workingDays, [day]: { ...f.workingDays[day], open: !f.workingDays[day].open } } }))}
                    className={`w-12 h-6 rounded-full transition-colors relative flex-shrink-0 ${form.workingDays[day].open ? 'bg-[#00d2ff]' : 'bg-white/10'}`}
                  >
                    <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all ${form.workingDays[day].open ? 'left-0.5' : 'right-0.5'}`} />
                  </button>
                  <span className={`w-20 text-sm flex-shrink-0 ${form.workingDays[day].open ? 'text-white' : 'text-white/30'}`}>{day}</span>
                  {form.workingDays[day].open ? (
                    <div className="flex items-center gap-2 flex-1">
                      <input
                        type="time"
                        value={form.workingDays[day].from}
                        onChange={e => setForm(f => ({ ...f, workingDays: { ...f.workingDays, [day]: { ...f.workingDays[day], from: e.target.value } } }))}
                        className="input-field flex-1 text-sm"
                      />
                      <span className="text-white/30 text-sm">إلى</span>
                      <input
                        type="time"
                        value={form.workingDays[day].to}
                        onChange={e => setForm(f => ({ ...f, workingDays: { ...f.workingDays, [day]: { ...f.workingDays[day], to: e.target.value } } }))}
                        className="input-field flex-1 text-sm"
                      />
                    </div>
                  ) : (
                    <span className="text-white/20 text-sm flex-1">مغلق</span>
                  )}
                </div>
              ))}
            </div>
          )}

          {step === 4 && (
            <div className="space-y-5">
              <h2 className="text-white font-bold text-xl mb-6">المستندات والتراخيص</h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-white/60 mb-1 block">رقم ترخيص المنشأة *</label>
                  <input value={form.licenseNumber} onChange={e => set('licenseNumber', e.target.value)} className="input-field w-full" placeholder="أدخل رقم الترخيص" />
                </div>
                <div>
                  <label className="text-sm text-white/60 mb-1 block">الرقم القومي لصاحب العيادة *</label>
                  <input value={form.nationalId} onChange={e => set('nationalId', e.target.value)} className="input-field w-full" placeholder="14 رقم" maxLength={14} />
                </div>
              </div>

              <div className="space-y-3">
                <UploadField
                  label="صورة ترخيص المنشأة"
                  description="صورة واضحة من الترخيص الرسمي (PDF أو صورة)"
                  url={form.licenseUrl}
                  loading={uploadingLicense}
                  onUpload={file => uploadFile(file, setUploadingLicense, 'licenseUrl')}
                  inputRef={licenseRef}
                />
                <UploadField
                  label="صورة البطاقة القومية"
                  description="وجه البطاقة القومية لصاحب العيادة"
                  url={form.nationalIdUrl}
                  loading={uploadingId}
                  onUpload={file => uploadFile(file, setUploadingId, 'nationalIdUrl')}
                  inputRef={idRef}
                />
              </div>

              <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-xl">
                <p className="text-blue-300 text-sm">سيتم مراجعة مستنداتك خلال 24-48 ساعة. ستصلك إشعار عند اتخاذ قرار.</p>
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-4">
              <h2 className="text-white font-bold text-xl mb-6">اختر خطة الاشتراك</h2>
              {PLANS.map(plan => (
                <button
                  key={plan.id}
                  onClick={() => set('subscriptionPlan', plan.id)}
                  className={`w-full p-5 rounded-xl border-2 text-right transition-all ${
                    form.subscriptionPlan === plan.id
                      ? 'border-[#00d2ff] bg-[#00d2ff]/10'
                      : 'border-white/10 bg-white/5 hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${form.subscriptionPlan === plan.id ? 'border-[#00d2ff] bg-[#00d2ff]' : 'border-white/20'}`}>
                        {form.subscriptionPlan === plan.id && <div className="w-2 h-2 rounded-full bg-white" />}
                      </div>
                      <span className="text-white font-bold text-lg">{plan.name}</span>
                    </div>
                    <span className="text-[#00d2ff] font-bold">{plan.price} ج.م <span className="text-white/40 text-sm font-normal">/شهر</span></span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {plan.features.map(f => (
                      <span key={f} className="text-xs px-2 py-1 rounded-full bg-white/5 text-white/60">{f}</span>
                    ))}
                  </div>
                </button>
              ))}
              <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-xl mt-4">
                <p className="text-amber-300 text-sm">سيتم تفعيل الاشتراك بعد الموافقة على حسابك. يمكنك تغيير الخطة لاحقاً.</p>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between mt-6">
          {step > 1 ? (
            <button onClick={prev} className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-white/10 text-white/70 hover:text-white hover:border-white/20 transition">
              <ChevronRight size={18} />
              السابق
            </button>
          ) : <div />}

          {step < 5 ? (
            <button onClick={next} className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-white font-medium transition" style={{ background: 'linear-gradient(135deg,#00d2ff,#0072ff)' }}>
              التالي
              <ChevronLeft size={18} />
            </button>
          ) : (
            <button onClick={handleSubmit} disabled={saving} className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-white font-medium transition disabled:opacity-50" style={{ background: 'linear-gradient(135deg,#00d2ff,#0072ff)' }}>
              {saving ? <Loader2 size={18} className="animate-spin" /> : <CheckCircle size={18} />}
              {saving ? 'جاري الإرسال...' : 'إرسال للمراجعة'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

interface UploadFieldProps {
  label: string;
  description: string;
  url: string;
  loading: boolean;
  onUpload: (file: File) => void;
  inputRef: React.RefObject<HTMLInputElement>;
}

const UploadField: React.FC<UploadFieldProps> = ({ label, description, url, loading, onUpload, inputRef }) => (
  <div
    onClick={() => inputRef.current?.click()}
    className={`p-4 rounded-xl border-2 border-dashed cursor-pointer transition flex items-center gap-4 ${
      url ? 'border-green-500/30 bg-green-500/5' : 'border-white/10 bg-white/3 hover:border-[#00d2ff]/30'
    }`}
  >
    <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${url ? 'bg-green-500/20' : 'bg-white/5'}`}>
      {loading ? <Loader2 size={18} className="text-[#00d2ff] animate-spin" /> :
       url ? <CheckCircle size={18} className="text-green-400" /> :
       <Upload size={18} className="text-white/30" />}
    </div>
    <div className="flex-1 min-w-0">
      <div className={`font-medium text-sm ${url ? 'text-green-400' : 'text-white'}`}>{url ? 'تم الرفع بنجاح' : label}</div>
      <div className="text-white/40 text-xs truncate">{url || description}</div>
    </div>
    <input ref={inputRef} type="file" accept="image/*,.pdf" className="hidden" onChange={e => e.target.files?.[0] && onUpload(e.target.files[0])} />
  </div>
);
