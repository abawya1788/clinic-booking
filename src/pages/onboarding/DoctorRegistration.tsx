import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import {
  Stethoscope, Upload, ChevronRight, ChevronLeft, CheckCircle,
  User, FileText, CreditCard, Camera, Loader2, AlertCircle, Star
} from 'lucide-react';

const SPECIALTIES = [
  'طب عام', 'طب الأسنان', 'طب العيون', 'طب الأطفال', 'أمراض القلب',
  'أمراض الجهاز الهضمي', 'أمراض النساء والتوليد', 'العظام والمفاصل',
  'الأمراض الجلدية', 'الأنف والأذن والحنجرة', 'الأعصاب',
  'الكلى والمسالك البولية', 'الأورام', 'الغدد الصماء', 'الطب النفسي',
  'الصدر والجهاز التنفسي', 'جراحة عامة', 'جراحة تجميل',
  'الطب الطبيعي والتأهيل', 'طب الطوارئ', 'تخدير وعناية مركزة',
  'الأشعة التشخيصية', 'المختبرات الطبية', 'الصيدلة الإكلينيكية',
];

const CITIES = [
  'القاهرة', 'الإسكندرية', 'الجيزة', 'الأقصر', 'أسوان', 'أسيوط',
  'سوهاج', 'قنا', 'المنيا', 'بني سويف', 'الفيوم', 'بورسعيد', 'السويس',
  'الإسماعيلية', 'دمياط', 'المنصورة', 'طنطا', 'الزقازيق', 'شبين الكوم',
  'بنها', 'الشرقية', 'كفر الشيخ', 'دمنهور', 'مرسى مطروح', 'العريش',
];

const DEGREES = [
  'بكالوريوس طب وجراحة', 'دكتوراه في الطب', 'ماجستير في الطب',
  'دكتوراه في التخصص', 'زمالة جراحية', 'دبلوم تخصصي',
];

const STEPS = [
  { id: 1, title: 'البيانات الشخصية', icon: User },
  { id: 2, title: 'التخصص والخبرة', icon: Stethoscope },
  { id: 3, title: 'المستندات', icon: FileText },
  { id: 4, title: 'رسوم الكشف', icon: CreditCard },
];

interface FormData {
  name: string;
  gender: string;
  city: string;
  address: string;
  phone: string;
  nationalId: string;
  specialty: string;
  subSpecialty: string;
  degree: string;
  university: string;
  yearsExperience: number;
  bio: string;
  licenseNumber: string;
  consultationFee: number;
  followUpFee: number;
  onlineFee: number;
  photoUrl: string;
  licenseUrl: string;
  nationalIdUrl: string;
  degreeUrl: string;
  walletNumber: string;
}

export const DoctorRegistration: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [uploadingLicense, setUploadingLicense] = useState(false);
  const [uploadingId, setUploadingId] = useState(false);
  const [uploadingDegree, setUploadingDegree] = useState(false);

  const photoRef = useRef<HTMLInputElement>(null);
  const licenseRef = useRef<HTMLInputElement>(null);
  const idRef = useRef<HTMLInputElement>(null);
  const degreeRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState<FormData>({
    name: user?.user_metadata?.name || '',
    gender: 'male',
    city: '',
    address: '',
    phone: '',
    nationalId: '',
    specialty: '',
    subSpecialty: '',
    degree: '',
    university: '',
    yearsExperience: 0,
    bio: '',
    licenseNumber: '',
    consultationFee: 200,
    followUpFee: 100,
    onlineFee: 150,
    photoUrl: '',
    licenseUrl: '',
    nationalIdUrl: '',
    degreeUrl: '',
    walletNumber: '',
  });

  const set = (field: keyof FormData, val: string | number) => setForm(f => ({ ...f, [field]: val }));

  const uploadFile = async (
    file: File,
    setLoading: (v: boolean) => void,
    field: keyof FormData
  ) => {
    if (!user) return;
    setLoading(true);
    try {
      const ext = file.name.split('.').pop();
      const path = `doctor-docs/${user.id}/${field}-${Date.now()}.${ext}`;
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
      if (!form.name.trim()) return 'الاسم مطلوب';
      if (!form.city) return 'المدينة مطلوبة';
      if (!form.phone.trim()) return 'رقم الهاتف مطلوب';
      if (!form.nationalId.trim()) return 'الرقم القومي مطلوب';
    }
    if (step === 2) {
      if (!form.specialty) return 'التخصص مطلوب';
      if (!form.degree) return 'الدرجة العلمية مطلوبة';
    }
    if (step === 3) {
      if (!form.licenseNumber.trim()) return 'رقم الترخيص مطلوب';
    }
    if (step === 4) {
      if (!form.consultationFee || form.consultationFee <= 0) return 'رسوم الكشف مطلوبة';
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
    const err = validateStep();
    if (err) { setError(err); return; }
    setSaving(true);
    setError('');
    try {
      await supabase.from('users').update({ name: form.name }).eq('id', user!.id);

      const slug = form.name.trim().toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, '') + '-' + Date.now();

      const { error: profileErr } = await supabase.from('doctor_profiles').upsert({
        user_id: user!.id,
        name: form.name.trim(),
        gender: form.gender,
        city: form.city,
        address: form.address,
        phone: form.phone,
        national_id: form.nationalId,
        specialty: form.specialty,
        bio: form.bio,
        years_of_experience: form.yearsExperience,
        license_number: form.licenseNumber,
        consultation_fee: form.consultationFee,
        profile_photo: form.photoUrl || null,
        license_url: form.licenseUrl || null,
        national_id_url: form.nationalIdUrl || null,
        slug,
        is_approved: false,
        is_completed: true,
        wallet_balance: 0,
        wallet_number: form.walletNumber || null,
        submitted_at: new Date().toISOString(),
      }, { onConflict: 'user_id' });

      if (profileErr) throw profileErr;

      await supabase.from('users').update({ registration_status: 'pending_approval' }).eq('id', user!.id);

      navigate('/doctor/pending');
    } catch (e: any) {
      setError(e.message || 'حدث خطأ، حاول مجدداً');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex flex-col" dir="rtl">
      <div className="bg-slate-900/80 border-b border-white/5 px-6 py-4 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg,#10b981,#059669)' }}>
          <Stethoscope size={20} className="text-white" />
        </div>
        <div>
          <h1 className="text-white font-bold text-lg">تسجيل حساب طبيب</h1>
          <p className="text-white/40 text-sm">أكمل ملفك الطبي للحصول على الموافقة</p>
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
                  done ? 'bg-emerald-500 border-emerald-500' :
                  active ? 'bg-emerald-500/20 border-emerald-500' :
                  'bg-slate-800 border-white/10'
                }`}>
                  {done ? <CheckCircle size={18} className="text-white" /> : <Icon size={18} className={active ? 'text-emerald-400' : 'text-white/30'} />}
                </div>
                <span className={`text-xs hidden sm:block ${active ? 'text-emerald-400' : done ? 'text-white/60' : 'text-white/20'}`}>{s.title}</span>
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
              <h2 className="text-white font-bold text-xl mb-6">البيانات الشخصية</h2>

              <div className="flex flex-col items-center gap-3 mb-6">
                <div
                  onClick={() => photoRef.current?.click()}
                  className="w-24 h-24 rounded-full bg-white/5 border-2 border-dashed border-white/20 flex flex-col items-center justify-center cursor-pointer hover:border-emerald-500/50 transition overflow-hidden"
                >
                  {form.photoUrl ? (
                    <img src={form.photoUrl} className="w-full h-full object-cover" />
                  ) : (
                    <>
                      {uploadingPhoto ? <Loader2 size={22} className="text-emerald-400 animate-spin" /> : <Camera size={22} className="text-white/30 mb-1" />}
                      <span className="text-white/30 text-xs">صورتك</span>
                    </>
                  )}
                </div>
                <input ref={photoRef} type="file" accept="image/*" className="hidden" onChange={e => e.target.files?.[0] && uploadFile(e.target.files[0], setUploadingPhoto, 'photoUrl')} />
                <span className="text-white/30 text-xs">صورة شخصية واضحة (اختياري)</span>
              </div>

              <div>
                <label className="text-sm text-white/60 mb-1 block">الاسم بالكامل *</label>
                <input value={form.name} onChange={e => set('name', e.target.value)} className="input-field w-full" placeholder="د. محمد أحمد علي" />
              </div>

              <div>
                <label className="text-sm text-white/60 mb-2 block">الجنس *</label>
                <div className="flex gap-3">
                  {[{ val: 'male', label: 'ذكر' }, { val: 'female', label: 'أنثى' }].map(g => (
                    <button key={g.val} onClick={() => set('gender', g.val)} className={`flex-1 py-2.5 rounded-xl border transition ${form.gender === g.val ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400' : 'border-white/10 text-white/50 hover:border-white/20'}`}>
                      {g.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-white/60 mb-1 block">المدينة *</label>
                  <select value={form.city} onChange={e => set('city', e.target.value)} className="input-field w-full">
                    <option value="">-- اختر --</option>
                    {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-sm text-white/60 mb-1 block">رقم الهاتف *</label>
                  <input value={form.phone} onChange={e => set('phone', e.target.value)} className="input-field w-full" placeholder="01xxxxxxxxx" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-white/60 mb-1 block">الرقم القومي *</label>
                  <input value={form.nationalId} onChange={e => set('nationalId', e.target.value)} className="input-field w-full" placeholder="14 رقم" maxLength={14} />
                </div>
                <div>
                  <label className="text-sm text-white/60 mb-1 block">العنوان</label>
                  <input value={form.address} onChange={e => set('address', e.target.value)} className="input-field w-full" placeholder="الحي / الشارع" />
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <h2 className="text-white font-bold text-xl mb-6">التخصص والخبرة الطبية</h2>

              <div>
                <label className="text-sm text-white/60 mb-1 block">التخصص الرئيسي *</label>
                <select value={form.specialty} onChange={e => set('specialty', e.target.value)} className="input-field w-full">
                  <option value="">-- اختر التخصص --</option>
                  {SPECIALTIES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>

              <div>
                <label className="text-sm text-white/60 mb-1 block">التخصص الفرعي (اختياري)</label>
                <input value={form.subSpecialty} onChange={e => set('subSpecialty', e.target.value)} className="input-field w-full" placeholder="مثال: أمراض القلب التدخلية" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-white/60 mb-1 block">الدرجة العلمية *</label>
                  <select value={form.degree} onChange={e => set('degree', e.target.value)} className="input-field w-full">
                    <option value="">-- اختر --</option>
                    {DEGREES.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-sm text-white/60 mb-1 block">الجامعة / المعهد</label>
                  <input value={form.university} onChange={e => set('university', e.target.value)} className="input-field w-full" placeholder="جامعة القاهرة" />
                </div>
              </div>

              <div>
                <label className="text-sm text-white/60 mb-2 block">سنوات الخبرة: <span className="text-emerald-400">{form.yearsExperience} سنة</span></label>
                <input
                  type="range" min="0" max="40" value={form.yearsExperience}
                  onChange={e => set('yearsExperience', Number(e.target.value))}
                  className="w-full accent-emerald-500"
                />
                <div className="flex justify-between text-xs text-white/30 mt-1">
                  <span>0</span><span>10</span><span>20</span><span>30</span><span>40+</span>
                </div>
              </div>

              <div>
                <label className="text-sm text-white/60 mb-1 block">نبذة عن الطبيب</label>
                <textarea value={form.bio} onChange={e => set('bio', e.target.value)} rows={4} className="input-field w-full resize-none" placeholder="اكتب نبذة مختصرة عن تخصصك وخبراتك والحالات التي تعالجها..." />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <h2 className="text-white font-bold text-xl mb-6">الوثائق والمؤهلات</h2>

              <div>
                <label className="text-sm text-white/60 mb-1 block">رقم نقابة الأطباء / الترخيص المهني *</label>
                <input value={form.licenseNumber} onChange={e => set('licenseNumber', e.target.value)} className="input-field w-full" placeholder="أدخل رقم القيد بالنقابة" />
              </div>

              <div className="space-y-3">
                <UploadField
                  label="بطاقة عضوية نقابة الأطباء"
                  description="صورة واضحة من بطاقة النقابة أو الترخيص المهني"
                  url={form.licenseUrl}
                  loading={uploadingLicense}
                  onUpload={file => uploadFile(file, setUploadingLicense, 'licenseUrl')}
                  inputRef={licenseRef}
                  color="emerald"
                />
                <UploadField
                  label="صورة البطاقة القومية"
                  description="وجه البطاقة القومية بوضوح"
                  url={form.nationalIdUrl}
                  loading={uploadingId}
                  onUpload={file => uploadFile(file, setUploadingId, 'nationalIdUrl')}
                  inputRef={idRef}
                  color="emerald"
                />
                <UploadField
                  label="شهادة التخصص / الدرجة العلمية (اختياري)"
                  description="صورة من شهادة التخصص أو الدكتوراه"
                  url={form.degreeUrl}
                  loading={uploadingDegree}
                  onUpload={file => uploadFile(file, setUploadingDegree, 'degreeUrl')}
                  inputRef={degreeRef}
                  color="emerald"
                />
              </div>

              <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
                <p className="text-emerald-300 text-sm">جميع المستندات سرية وتُستخدم فقط للتحقق من هويتك. سيتم مراجعتها خلال 24-48 ساعة.</p>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-5">
              <h2 className="text-white font-bold text-xl mb-6">رسوم الكشف والمحفظة</h2>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-sm text-white/60 mb-1 block">رسوم الكشف الأول *</label>
                  <div className="relative">
                    <input
                      type="number" min="0" value={form.consultationFee}
                      onChange={e => set('consultationFee', Number(e.target.value))}
                      className="input-field w-full pl-12"
                    />
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30 text-sm">ج.م</span>
                  </div>
                </div>
                <div>
                  <label className="text-sm text-white/60 mb-1 block">رسوم الإعادة</label>
                  <div className="relative">
                    <input
                      type="number" min="0" value={form.followUpFee}
                      onChange={e => set('followUpFee', Number(e.target.value))}
                      className="input-field w-full pl-12"
                    />
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30 text-sm">ج.م</span>
                  </div>
                </div>
                <div>
                  <label className="text-sm text-white/60 mb-1 block">رسوم الاستشارة الأونلاين</label>
                  <div className="relative">
                    <input
                      type="number" min="0" value={form.onlineFee}
                      onChange={e => set('onlineFee', Number(e.target.value))}
                      className="input-field w-full pl-12"
                    />
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30 text-sm">ج.م</span>
                  </div>
                </div>
              </div>

              <div>
                <label className="text-sm text-white/60 mb-1 block">رقم المحفظة الإلكترونية (للتحصيل)</label>
                <input value={form.walletNumber} onChange={e => set('walletNumber', e.target.value)} className="input-field w-full" placeholder="رقم فودافون كاش / انستاباي" />
                <p className="text-white/30 text-xs mt-1">سيتم تحويل مستحقاتك على هذا الرقم</p>
              </div>

              <div className="p-4 bg-white/5 border border-white/10 rounded-xl">
                <div className="flex items-center gap-3 mb-3">
                  <Star size={18} className="text-amber-400" />
                  <span className="text-white font-medium">ملخص ملفك</span>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-white/50">الاسم</span>
                    <span className="text-white">{form.name || '-'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/50">التخصص</span>
                    <span className="text-white">{form.specialty || '-'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/50">الخبرة</span>
                    <span className="text-white">{form.yearsExperience} سنة</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/50">المدينة</span>
                    <span className="text-white">{form.city || '-'}</span>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-xl">
                <p className="text-amber-300 text-sm">بعد إرسال طلبك، سيقوم الفريق بمراجعة بياناتك ومستنداتك والتواصل معك خلال 48 ساعة.</p>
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

          {step < 4 ? (
            <button onClick={next} className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-white font-medium transition" style={{ background: 'linear-gradient(135deg,#10b981,#059669)' }}>
              التالي
              <ChevronLeft size={18} />
            </button>
          ) : (
            <button onClick={handleSubmit} disabled={saving} className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-white font-medium transition disabled:opacity-50" style={{ background: 'linear-gradient(135deg,#10b981,#059669)' }}>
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
  color?: string;
}

const UploadField: React.FC<UploadFieldProps> = ({ label, description, url, loading, onUpload, inputRef }) => (
  <div
    onClick={() => inputRef.current?.click()}
    className={`p-4 rounded-xl border-2 border-dashed cursor-pointer transition flex items-center gap-4 ${
      url ? 'border-green-500/30 bg-green-500/5' : 'border-white/10 bg-white/3 hover:border-emerald-500/30'
    }`}
  >
    <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${url ? 'bg-green-500/20' : 'bg-white/5'}`}>
      {loading ? <Loader2 size={18} className="text-emerald-400 animate-spin" /> :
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
