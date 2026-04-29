import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import {
  MapPin, Phone, Mail, Stethoscope, Building2, Clock,
  CheckCircle, Star, ArrowRight,
} from 'lucide-react';

const getTypeLabel = (type: string) => {
  const map: Record<string, string> = {
    private_clinic: 'عيادة خاصة',
    private_hospital: 'مستشفى خاص',
    public_hospital: 'مستشفى عام',
  };
  return map[type] || type;
};

export const PublicClinicPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [clinic, setClinic] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!slug) return;
    const fetchClinic = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from('clinics')
        .select('*')
        .eq('slug', slug)
        .maybeSingle();
      if (error || !data) {
        setNotFound(true);
      } else {
        setClinic(data);
      }
      setLoading(false);
    };
    fetchClinic();
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a1a] flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[#00d2ff] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white/60">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  if (notFound || !clinic) {
    return (
      <div className="min-h-screen bg-[#0a0a1a] flex items-center justify-center" dir="rtl">
        <div className="text-center">
          <div className="w-20 h-20 rounded-full bg-white/10 flex items-center justify-center mx-auto mb-6">
            <Building2 size={36} className="text-white/40" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">العيادة غير موجودة</h2>
          <p className="text-white/60 mb-6">لم نتمكن من العثور على هذه العيادة</p>
          <button onClick={() => navigate('/')} className="flex items-center gap-2 mx-auto text-sm text-[#00d2ff] hover:underline">
            <ArrowRight size={16} />العودة للرئيسية
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a1a]" dir="rtl">
      <div className="glass-effect border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-start gap-5">
            <div className="w-20 h-20 rounded-xl gradient-primary flex items-center justify-center overflow-hidden flex-shrink-0">
              {clinic.logo ? (
                <img src={clinic.logo} alt={clinic.name} className="w-full h-full object-cover" />
              ) : (
                <Stethoscope size={40} className="text-white" />
              )}
            </div>
            <div className="flex-1">
              <div className="flex items-start justify-between">
                <div>
                  <h1 className="text-3xl font-bold text-white">{clinic.name}</h1>
                  <p className="text-white/50 text-sm mt-1">{getTypeLabel(clinic.type)}</p>
                  <div className="flex items-center gap-4 mt-2 flex-wrap">
                    {clinic.address && (
                      <div className="flex items-center gap-1 text-white/60 text-sm">
                        <MapPin size={14} />
                        <span>{clinic.address}</span>
                      </div>
                    )}
                    {clinic.phone && (
                      <div className="flex items-center gap-1 text-white/60 text-sm">
                        <Phone size={14} />
                        <span style={{ direction: 'ltr' }}>{clinic.phone}</span>
                      </div>
                    )}
                  </div>
                </div>
                <span className={`text-xs font-medium px-3 py-1 rounded-full ${clinic.is_active ? 'bg-green-500/20 text-green-400 border border-green-500/30' : 'bg-red-500/20 text-red-400 border border-red-500/30'}`}>
                  {clinic.is_active ? 'مفتوح' : 'مغلق'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {clinic.description && (
              <div className="card p-6">
                <h2 className="text-xl font-bold text-white mb-4">عن العيادة</h2>
                <p className="text-white/70 leading-relaxed">{clinic.description}</p>
              </div>
            )}

            <div className="card p-6">
              <h2 className="text-xl font-bold text-white mb-4">خدماتنا</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  'الكشف والتشخيص',
                  'متابعة الحالات المزمنة',
                  'تحليل النتائج الطبية',
                  'كتابة التقارير الطبية',
                  'الإحالة للتخصصات',
                  'الاستشارات الطبية',
                ].map((service, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 bg-white/5 rounded-xl hover:bg-white/10 transition">
                    <CheckCircle size={16} className="text-[#00d2ff] flex-shrink-0" />
                    <span className="text-white/80 text-sm">{service}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="card p-6">
              <h2 className="text-xl font-bold text-white mb-4">التقييمات</h2>
              <div className="flex items-center gap-4 mb-4">
                <div className="text-4xl font-bold text-white">4.8</div>
                <div>
                  <div className="flex items-center gap-1 mb-1">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star key={s} size={16} className={s <= 5 ? 'text-yellow-400 fill-yellow-400' : 'text-white/20'} />
                    ))}
                  </div>
                  <p className="text-white/40 text-sm">بناءً على آراء المرضى</p>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="card p-6">
              <h3 className="text-lg font-bold text-white mb-4">معلومات الاتصال</h3>
              <div className="space-y-3">
                {clinic.phone && (
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-[#00d2ff]/10 flex items-center justify-center flex-shrink-0">
                      <Phone size={14} className="text-[#00d2ff]" />
                    </div>
                    <span className="text-white/80 text-sm" style={{ direction: 'ltr' }}>{clinic.phone}</span>
                  </div>
                )}
                {clinic.email && (
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-[#00d2ff]/10 flex items-center justify-center flex-shrink-0">
                      <Mail size={14} className="text-[#00d2ff]" />
                    </div>
                    <span className="text-white/80 text-sm">{clinic.email}</span>
                  </div>
                )}
                {clinic.address && (
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-[#00d2ff]/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <MapPin size={14} className="text-[#00d2ff]" />
                    </div>
                    <span className="text-white/80 text-sm">{clinic.address}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="card p-6">
              <h3 className="text-lg font-bold text-white mb-4">ساعات العمل</h3>
              <div className="space-y-2">
                <div className="flex items-center gap-3 text-white/70 text-sm">
                  <Clock size={16} className="text-[#00d2ff]" />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span>السبت - الخميس</span>
                      <span>9:00 ص - 9:00 م</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-white/40 text-sm">
                  <Clock size={16} className="text-white/20" />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span>الجمعة</span>
                      <span>مغلق</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="card p-6">
              <h3 className="text-lg font-bold text-white mb-4">الموقع على الخريطة</h3>
              <div className="aspect-video bg-white/5 rounded-xl flex items-center justify-center border border-white/10">
                <div className="text-center">
                  <MapPin size={32} className="text-white/20 mx-auto mb-2" />
                  <p className="text-white/30 text-xs">{clinic.address || 'العنوان غير محدد'}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
