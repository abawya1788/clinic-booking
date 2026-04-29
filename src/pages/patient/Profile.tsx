import React, { useState, useEffect } from 'react';
import { PatientLayout } from '../../components/PatientLayout';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { User, Mail, Phone, MapPin, Calendar, Save, Camera, CheckCircle } from 'lucide-react';

export const Profile: React.FC = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    birthdate: '',
    gender: 'male',
    address: '',
    nationalId: '',
    bloodType: 'O+',
    chronic_diseases: '',
    allergies: '',
  });

  useEffect(() => {
    if (user?.id) fetchProfile();
  }, [user]);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const { data: userData } = await supabase
        .from('users')
        .select('name, email, phone')
        .eq('id', user!.id)
        .maybeSingle();

      const { data: patientData } = await supabase
        .from('patient_profiles')
        .select('birthdate, gender, address, national_id, blood_type, chronic_diseases, allergies')
        .eq('user_id', user!.id)
        .maybeSingle();

      if (userData) {
        setFormData(prev => ({
          ...prev,
          name: userData.name || '',
          email: userData.email || '',
          phone: userData.phone || '',
        }));
      }

      if (patientData) {
        setFormData(prev => ({
          ...prev,
          birthdate: patientData.birthdate || '',
          gender: patientData.gender || 'male',
          address: patientData.address || '',
          nationalId: patientData.national_id || '',
          bloodType: patientData.blood_type || 'O+',
          chronic_diseases: patientData.chronic_diseases || '',
          allergies: patientData.allergies || '',
        }));
      }
    } catch {
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.id) return;
    setSaving(true);
    try {
      await supabase.from('users').update({ name: formData.name, phone: formData.phone }).eq('id', user.id);

      const { data: existing } = await supabase.from('patient_profiles').select('id').eq('user_id', user.id).maybeSingle();
      const patientPayload = {
        user_id: user.id,
        birthdate: formData.birthdate || null,
        gender: formData.gender,
        address: formData.address,
        national_id: formData.nationalId,
        blood_type: formData.bloodType,
        chronic_diseases: formData.chronic_diseases,
        allergies: formData.allergies,
        updated_at: new Date().toISOString(),
      };

      if (existing) {
        await supabase.from('patient_profiles').update(patientPayload).eq('user_id', user.id);
      } else {
        await supabase.from('patient_profiles').insert(patientPayload);
      }

      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch {
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <PatientLayout>
        <div className="flex items-center justify-center py-20">
          <div className="w-10 h-10 border-2 border-[#00d2ff] border-t-transparent rounded-full animate-spin" />
        </div>
      </PatientLayout>
    );
  }

  const initials = formData.name ? formData.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() : 'M';

  return (
    <PatientLayout>
      <div className="space-y-6" dir="rtl">
        <div>
          <h2 className="text-3xl font-bold text-white mb-1">الملف الشخصي</h2>
          <p className="text-white/50">إدارة بياناتك الشخصية والطبية</p>
        </div>

        <div className="glass-effect rounded-xl border border-white/10 overflow-hidden">
          <div className="p-6 border-b border-white/10 bg-gradient-to-r from-[#00d2ff]/20 to-[#0099cc]/10">
            <div className="flex items-center gap-5">
              <div className="relative">
                <div className="w-20 h-20 rounded-full gradient-primary flex items-center justify-center text-2xl font-bold text-white">
                  {initials}
                </div>
                <button className="absolute bottom-0 right-0 w-7 h-7 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition border border-white/20">
                  <Camera size={14} className="text-white" />
                </button>
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">{formData.name || 'المريض'}</h3>
                <p className="text-white/50 text-sm">{formData.email}</p>
                {saved && (
                  <div className="flex items-center gap-1.5 mt-1 text-green-400 text-sm">
                    <CheckCircle size={14} />
                    <span>تم الحفظ بنجاح</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-semibold text-white/70 mb-2">الاسم الكامل</label>
                <div className="relative">
                  <User className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30" size={18} />
                  <input type="text" name="name" value={formData.name} onChange={handleChange}
                    className="w-full pr-10 pl-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/30 focus:outline-none focus:border-[#00d2ff]/50" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-white/70 mb-2">البريد الإلكتروني</label>
                <div className="relative">
                  <Mail className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30" size={18} />
                  <input type="email" name="email" value={formData.email} disabled
                    className="w-full pr-10 pl-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white/50 cursor-not-allowed" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-white/70 mb-2">رقم الجوال</label>
                <div className="relative">
                  <Phone className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30" size={18} />
                  <input type="tel" name="phone" value={formData.phone} onChange={handleChange}
                    className="w-full pr-10 pl-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/30 focus:outline-none focus:border-[#00d2ff]/50" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-white/70 mb-2">تاريخ الميلاد</label>
                <div className="relative">
                  <Calendar className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30" size={18} />
                  <input type="date" name="birthdate" value={formData.birthdate} onChange={handleChange}
                    className="w-full pr-10 pl-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-[#00d2ff]/50" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-white/70 mb-2">الجنس</label>
                <select name="gender" value={formData.gender} onChange={handleChange}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-[#00d2ff]/50">
                  <option value="male">ذكر</option>
                  <option value="female">أنثى</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-white/70 mb-2">فصيلة الدم</label>
                <select name="bloodType" value={formData.bloodType} onChange={handleChange}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-[#00d2ff]/50">
                  {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bt => (
                    <option key={bt} value={bt}>{bt}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-white/70 mb-2">الرقم الوطني</label>
                <input type="text" name="nationalId" value={formData.nationalId} onChange={handleChange}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/30 focus:outline-none focus:border-[#00d2ff]/50"
                  placeholder="أدخل رقمك الوطني" />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-white/70 mb-2">العنوان</label>
                <div className="relative">
                  <MapPin className="absolute right-3 top-3 text-white/30" size={18} />
                  <textarea name="address" value={formData.address} onChange={handleChange} rows={2}
                    className="w-full pr-10 pl-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/30 focus:outline-none focus:border-[#00d2ff]/50"
                    placeholder="أدخل عنوانك" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-white/70 mb-2">الأمراض المزمنة</label>
                <textarea name="chronic_diseases" value={formData.chronic_diseases} onChange={handleChange} rows={2}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/30 focus:outline-none focus:border-[#00d2ff]/50"
                  placeholder="مثال: السكري، ضغط الدم..." />
              </div>

              <div>
                <label className="block text-sm font-semibold text-white/70 mb-2">الحساسية</label>
                <textarea name="allergies" value={formData.allergies} onChange={handleChange} rows={2}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/30 focus:outline-none focus:border-[#00d2ff]/50"
                  placeholder="مثال: البنسلين، الغلوتين..." />
              </div>
            </div>

            <div className="flex items-center gap-4 mt-6 pt-6 border-t border-white/10">
              <button type="submit" disabled={saving}
                className="flex items-center gap-2 gradient-primary text-white px-6 py-3 rounded-lg font-semibold disabled:opacity-50">
                {saving ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Save size={18} />}
                حفظ التغييرات
              </button>
              <button type="button" onClick={fetchProfile}
                className="px-6 py-3 bg-white/5 text-white/70 rounded-lg hover:bg-white/10 transition font-semibold">
                إلغاء
              </button>
            </div>
          </form>
        </div>
      </div>
    </PatientLayout>
  );
};
