import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MapPin, Phone, Clock, ArrowRight, FlaskConical, CheckCircle, XCircle, Mail, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface Laboratory {
  id: string;
  name: string;
  license_number: string;
  email: string;
  address: string;
  phone: string;
  is_active: boolean;
  logo: string;
  working_hours_start: string;
  working_hours_end: string;
  description: string;
  home_sample_collection: boolean;
  sample_collection_fee: number;
  tests_offered: string[];
}

const DEFAULT_TESTS = [
  'تحليل دم شامل (CBC)',
  'السكر التراكمي (HbA1c)',
  'وظائف الكلى والكبد',
  'هرمونات الغدة الدرقية',
  'الكوليسترول والدهون',
  'ثقافة بكتيرية',
  'تحليل البول الكامل',
  'اختبارات الفيروسات',
];

export const LaboratoryPublicPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [lab, setLab] = useState<Laboratory | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    const fetchLab = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from('laboratories')
        .select('*')
        .eq('id', id)
        .maybeSingle();

      if (error || !data) {
        setNotFound(true);
      } else {
        setLab(data);
      }
      setLoading(false);
    };

    if (id) fetchLab();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a1a] flex items-center justify-center" dir="rtl">
        <div className="text-center">
          <Loader2 size={48} className="text-white/40 mx-auto mb-4 animate-spin" />
          <p className="text-white/60">جاري تحميل البيانات...</p>
        </div>
      </div>
    );
  }

  if (notFound || !lab) {
    return (
      <div className="min-h-screen bg-[#0a0a1a] flex items-center justify-center" dir="rtl">
        <div className="text-center">
          <FlaskConical size={64} className="text-white/20 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white mb-2">المختبر غير موجود</h2>
          <p className="text-white/60 mb-6">لم نتمكن من العثور على هذا المختبر</p>
          <Link to="/" className="btn-primary inline-flex items-center gap-2">
            <ArrowRight size={18} />
            العودة للرئيسية
          </Link>
        </div>
      </div>
    );
  }

  const tests = lab.tests_offered && lab.tests_offered.length > 0 ? lab.tests_offered : DEFAULT_TESTS;

  return (
    <div className="min-h-screen bg-[#0a0a1a]" dir="rtl">
      <div className="glass-effect border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Link to="/" className="inline-flex items-center gap-2 text-white/60 hover:text-white transition mb-6 text-sm">
            <ArrowRight size={16} />
            العودة للرئيسية
          </Link>
          <div className="flex items-center gap-5">
            <div className="w-20 h-20 rounded-2xl overflow-hidden bg-white/10 flex-shrink-0 flex items-center justify-center">
              {lab.logo ? (
                <img src={lab.logo} alt={lab.name} className="w-full h-full object-cover" />
              ) : (
                <FlaskConical size={36} className="text-white/40" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-3 mb-1">
                <h1 className="text-3xl font-bold text-white">{lab.name}</h1>
                {lab.is_active ? (
                  <span className="inline-flex items-center gap-1 bg-green-500/20 text-green-400 text-xs font-medium px-2.5 py-1 rounded-full border border-green-500/20">
                    <CheckCircle size={12} />
                    نشط
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 bg-red-500/20 text-red-400 text-xs font-medium px-2.5 py-1 rounded-full border border-red-500/20">
                    <XCircle size={12} />
                    مؤقتاً مغلق
                  </span>
                )}
              </div>
              {lab.license_number && <p className="text-white/50 text-sm">{lab.license_number}</p>}
              {lab.address && (
                <div className="flex items-center gap-2 mt-1 text-white/60 text-sm">
                  <MapPin size={14} />
                  <span>{lab.address}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="card p-6">
              <h2 className="text-xl font-bold text-white mb-3">عن المختبر</h2>
              <p className="text-white/70 leading-relaxed">
                {lab.description || `${lab.name} يقدم أعلى معايير الجودة في التحليلات الطبية مع أحدث الأجهزة وأكثر الكوادر البشرية كفاءة.`}
              </p>
            </div>

            <div className="card p-6">
              <h2 className="text-xl font-bold text-white mb-4">التحليلات المتاحة</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {tests.map((test, i) => (
                  <div key={i} className="flex items-center gap-2 text-white/70">
                    <CheckCircle size={16} className="text-teal-400 flex-shrink-0" />
                    <span className="text-sm">{test}</span>
                  </div>
                ))}
              </div>
            </div>

            {lab.home_sample_collection && (
              <div className="card p-6 border border-teal-500/20">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 bg-teal-500/20 rounded-xl flex items-center justify-center">
                    <FlaskConical size={20} className="text-teal-400" />
                  </div>
                  <div>
                    <h3 className="font-bold text-white">خدمة أخذ العينات المنزلية</h3>
                    <p className="text-white/60 text-sm">نأتي إليك لأخذ العينات في المنزل</p>
                  </div>
                </div>
                <div className="mt-3 bg-white/5 rounded-xl px-4 py-3 flex items-center justify-between">
                  <span className="text-white/70 text-sm">رسوم الزيارة المنزلية</span>
                  <span className="font-bold text-white">{lab.sample_collection_fee} ج.م</span>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-6">
            <div className="card p-6">
              <h3 className="text-lg font-bold text-white mb-4">معلومات الاتصال</h3>
              <div className="space-y-4">
                {lab.phone && (
                  <a href={`tel:${lab.phone}`} className="flex items-center gap-3 text-white/70 hover:text-white transition group">
                    <div className="w-9 h-9 bg-teal-500/20 rounded-lg flex items-center justify-center group-hover:bg-teal-500/30 transition">
                      <Phone size={16} className="text-teal-400" />
                    </div>
                    <span className="text-sm" style={{ direction: 'ltr' }}>{lab.phone}</span>
                  </a>
                )}
                {lab.email && (
                  <a href={`mailto:${lab.email}`} className="flex items-center gap-3 text-white/70 hover:text-white transition group">
                    <div className="w-9 h-9 bg-teal-500/20 rounded-lg flex items-center justify-center group-hover:bg-teal-500/30 transition">
                      <Mail size={16} className="text-teal-400" />
                    </div>
                    <span className="text-sm break-all">{lab.email}</span>
                  </a>
                )}
                {lab.address && (
                  <div className="flex items-start gap-3 text-white/70">
                    <div className="w-9 h-9 bg-teal-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                      <MapPin size={16} className="text-teal-400" />
                    </div>
                    <span className="text-sm">{lab.address}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="card p-6">
              <h3 className="text-lg font-bold text-white mb-4">
                <span className="flex items-center gap-2">
                  <Clock size={18} className="text-teal-400" />
                  ساعات العمل
                </span>
              </h3>
              <div className="space-y-2">
                <div className="flex items-center justify-between bg-white/5 rounded-lg px-3 py-2">
                  <span className="text-white/60 text-sm">يفتح</span>
                  <span className="text-white font-medium text-sm" style={{ direction: 'ltr' }}>{lab.working_hours_start}</span>
                </div>
                <div className="flex items-center justify-between bg-white/5 rounded-lg px-3 py-2">
                  <span className="text-white/60 text-sm">يغلق</span>
                  <span className="text-white font-medium text-sm" style={{ direction: 'ltr' }}>{lab.working_hours_end}</span>
                </div>
              </div>
            </div>

            <div className="card p-6">
              <h3 className="text-lg font-bold text-white mb-3">الموقع على الخريطة</h3>
              <div className="aspect-video bg-white/5 rounded-xl flex flex-col items-center justify-center gap-2 border border-white/10">
                <MapPin size={32} className="text-white/20" />
                <p className="text-white/30 text-xs text-center px-2">{lab.address || 'العنوان غير متوفر'}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
