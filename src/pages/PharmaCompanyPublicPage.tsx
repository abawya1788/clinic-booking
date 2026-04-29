import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MapPin, Phone, ArrowRight, Pill, CheckCircle, XCircle, Mail, Globe, Award, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface PharmaCompany {
  id: string;
  name: string;
  registration_number: string;
  email: string;
  address: string;
  phone: string;
  website: string;
  is_active: boolean;
  logo: string;
  description: string;
  established: string;
  products: string[];
}

export const PharmaCompanyPublicPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [company, setCompany] = useState<PharmaCompany | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    const fetchCompany = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from('pharma_companies')
        .select('*')
        .eq('id', id)
        .maybeSingle();

      if (error || !data) {
        setNotFound(true);
      } else {
        setCompany(data);
      }
      setLoading(false);
    };

    if (id) fetchCompany();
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

  if (notFound || !company) {
    return (
      <div className="min-h-screen bg-[#0a0a1a] flex items-center justify-center" dir="rtl">
        <div className="text-center">
          <Pill size={64} className="text-white/20 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white mb-2">الشركة غير موجودة</h2>
          <p className="text-white/60 mb-6">لم نتمكن من العثور على هذه الشركة</p>
          <Link to="/" className="btn-primary inline-flex items-center gap-2">
            <ArrowRight size={18} />
            العودة للرئيسية
          </Link>
        </div>
      </div>
    );
  }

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
              {company.logo ? (
                <img src={company.logo} alt={company.name} className="w-full h-full object-cover" />
              ) : (
                <Pill size={36} className="text-white/40" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-3 mb-1">
                <h1 className="text-3xl font-bold text-white">{company.name}</h1>
                {company.is_active ? (
                  <span className="inline-flex items-center gap-1 bg-green-500/20 text-green-400 text-xs font-medium px-2.5 py-1 rounded-full border border-green-500/20">
                    <CheckCircle size={12} />
                    نشط
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 bg-red-500/20 text-red-400 text-xs font-medium px-2.5 py-1 rounded-full border border-red-500/20">
                    <XCircle size={12} />
                    غير نشط
                  </span>
                )}
              </div>
              {company.registration_number && <p className="text-white/50 text-sm">{company.registration_number}</p>}
              {company.address && (
                <div className="flex items-center gap-2 mt-1 text-white/60 text-sm">
                  <MapPin size={14} />
                  <span>{company.address}</span>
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
              <h2 className="text-xl font-bold text-white mb-3">عن الشركة</h2>
              <p className="text-white/70 leading-relaxed">
                {company.description || `${company.name} من شركات تصنيع الأدوية الرائدة التي تقدم منتجات صيدلانية عالية الجودة وتلتزم بالمعايير الدولية.`}
              </p>
            </div>

            {company.products && company.products.length > 0 && (
              <div className="card p-6">
                <h2 className="text-xl font-bold text-white mb-4">فئات المنتجات</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {company.products.map((product, i) => (
                    <div key={i} className="flex items-center gap-2 text-white/70">
                      <CheckCircle size={16} className="text-blue-400 flex-shrink-0" />
                      <span className="text-sm">{product}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="card p-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-yellow-500/20 rounded-xl flex items-center justify-center">
                  <Award size={20} className="text-yellow-400" />
                </div>
                <div>
                  <h3 className="font-bold text-white">شركة موثقة ومعتمدة</h3>
                  <p className="text-white/60 text-sm">
                    {company.established
                      ? `مسجلة في هيئة الدواء منذ ${company.established}`
                      : 'شركة مرخصة ومعتمدة رسمياً'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="card p-6">
              <h3 className="text-lg font-bold text-white mb-4">معلومات الاتصال</h3>
              <div className="space-y-4">
                {company.phone && (
                  <a href={`tel:${company.phone}`} className="flex items-center gap-3 text-white/70 hover:text-white transition group">
                    <div className="w-9 h-9 bg-blue-500/20 rounded-lg flex items-center justify-center group-hover:bg-blue-500/30 transition">
                      <Phone size={16} className="text-blue-400" />
                    </div>
                    <span className="text-sm" style={{ direction: 'ltr' }}>{company.phone}</span>
                  </a>
                )}
                {company.email && (
                  <a href={`mailto:${company.email}`} className="flex items-center gap-3 text-white/70 hover:text-white transition group">
                    <div className="w-9 h-9 bg-blue-500/20 rounded-lg flex items-center justify-center group-hover:bg-blue-500/30 transition">
                      <Mail size={16} className="text-blue-400" />
                    </div>
                    <span className="text-sm break-all">{company.email}</span>
                  </a>
                )}
                {company.website && (
                  <div className="flex items-center gap-3 text-white/70">
                    <div className="w-9 h-9 bg-blue-500/20 rounded-lg flex items-center justify-center">
                      <Globe size={16} className="text-blue-400" />
                    </div>
                    <span className="text-sm">{company.website}</span>
                  </div>
                )}
                {company.address && (
                  <div className="flex items-start gap-3 text-white/70">
                    <div className="w-9 h-9 bg-blue-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                      <MapPin size={16} className="text-blue-400" />
                    </div>
                    <span className="text-sm">{company.address}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="card p-6">
              <h3 className="text-lg font-bold text-white mb-3">الموقع على الخريطة</h3>
              <div className="aspect-video bg-white/5 rounded-xl flex flex-col items-center justify-center gap-2 border border-white/10">
                <MapPin size={32} className="text-white/20" />
                <p className="text-white/30 text-xs text-center px-2">{company.address || 'العنوان غير متوفر'}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
