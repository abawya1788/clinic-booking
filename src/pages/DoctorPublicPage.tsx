import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { BookingModal } from '../components/BookingModal';
import { ChatWidget } from '../components/ChatWidget';
import { RatingStars } from '../components/RatingStars';
import {
  Stethoscope, Star, Calendar, DollarSign, MapPin, Phone, Clock,
  Building2, Mail, ArrowRight,
} from 'lucide-react';

export const DoctorPublicPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [doctor, setDoctor] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [showBookingModal, setShowBookingModal] = useState(false);

  useEffect(() => {
    if (!slug) return;
    const fetchDoctor = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from('doctors')
        .select('*')
        .eq('id', slug)
        .maybeSingle();
      if (error || !data) {
        setNotFound(true);
      } else {
        setDoctor(data);
      }
      setLoading(false);
    };
    fetchDoctor();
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

  if (notFound || !doctor) {
    return (
      <div className="min-h-screen bg-[#0a0a1a] flex items-center justify-center" dir="rtl">
        <div className="text-center">
          <div className="w-20 h-20 rounded-full bg-white/10 flex items-center justify-center mx-auto mb-6">
            <Stethoscope size={36} className="text-white/40" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">الطبيب غير موجود</h2>
          <p className="text-white/60 mb-6">لم نتمكن من العثور على هذا الطبيب</p>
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
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col md:flex-row items-start gap-6">
            <div className="w-32 h-32 rounded-xl gradient-primary flex items-center justify-center overflow-hidden flex-shrink-0">
              {doctor.avatar ? (
                <img src={doctor.avatar} alt={doctor.name} className="w-full h-full object-cover" />
              ) : (
                <Stethoscope size={64} className="text-white" />
              )}
            </div>
            <div className="flex-1">
              <h1 className="text-4xl font-bold text-white mb-1">{doctor.name}</h1>
              <p className="text-xl text-white/70 mb-4">{doctor.specialty}</p>
              <div className="flex items-center gap-6 flex-wrap">
                {doctor.rating > 0 && (
                  <div className="flex items-center gap-2">
                    <RatingStars value={doctor.rating} size={20} showValue />
                    <span className="text-white/60">({doctor.patients_count} مريض)</span>
                  </div>
                )}
                <div className="flex items-center gap-2 text-white/70">
                  <DollarSign size={20} className="text-[#00d2ff]" />
                  <span>سعر الكشف: <span className="font-bold text-white">{doctor.consultation_fee} ج.م</span></span>
                </div>
                {doctor.clinic_name && (
                  <div className="flex items-center gap-2 text-white/70">
                    <Building2 size={18} className="text-[#00d2ff]" />
                    <span>{doctor.clinic_name}</span>
                  </div>
                )}
              </div>
            </div>
            <button
              onClick={() => setShowBookingModal(true)}
              className="btn-primary flex items-center gap-2 text-lg px-8 py-4 flex-shrink-0"
            >
              <Calendar size={24} />
              احجز الآن
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="card p-6">
              <h2 className="text-2xl font-bold text-white mb-4">نبذة عن الطبيب</h2>
              <p className="text-white/70 leading-relaxed">
                {doctor.bio || `طبيب متخصص في ${doctor.specialty} مع خبرة واسعة في تقديم أفضل الخدمات الطبية للمرضى.`}
              </p>
            </div>

            {doctor.clinic_name && (
              <div className="card p-6">
                <h2 className="text-2xl font-bold text-white mb-4">العيادة</h2>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-[#00d2ff]/10 flex items-center justify-center">
                    <Building2 size={22} className="text-[#00d2ff]" />
                  </div>
                  <div>
                    <h3 className="font-bold text-white">{doctor.clinic_name}</h3>
                    {doctor.address && (
                      <p className="text-white/60 text-sm flex items-center gap-1 mt-1">
                        <MapPin size={13} />{doctor.address}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            <div className="card p-6">
              <h2 className="text-2xl font-bold text-white mb-4">التقييمات</h2>
              {doctor.rating > 0 ? (
                <div className="flex items-center gap-4 mb-4">
                  <div className="text-4xl font-bold text-white">{Number(doctor.rating).toFixed(1)}</div>
                  <div>
                    <div className="flex items-center gap-1 mb-1">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star key={s} size={16} className={s <= Math.round(doctor.rating) ? 'text-yellow-400 fill-yellow-400' : 'text-white/20'} />
                      ))}
                    </div>
                    <p className="text-white/40 text-sm">بناءً على {doctor.patients_count} حالة</p>
                  </div>
                </div>
              ) : (
                <p className="text-white/40 text-sm">لا توجد تقييمات بعد</p>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <div className="card p-6">
              <h3 className="text-xl font-bold text-white mb-4">معلومات الاتصال</h3>
              <div className="space-y-3">
                {doctor.phone && (
                  <div className="flex items-center gap-3 text-white/70">
                    <Phone size={18} className="text-[#00d2ff]" />
                    <span style={{ direction: 'ltr' }}>{doctor.phone}</span>
                  </div>
                )}
                {doctor.email && (
                  <div className="flex items-center gap-3 text-white/70">
                    <Mail size={18} className="text-[#00d2ff]" />
                    <span>{doctor.email}</span>
                  </div>
                )}
                {doctor.clinic_name && (
                  <div className="flex items-start gap-3 text-white/70">
                    <Building2 size={18} className="text-[#00d2ff] flex-shrink-0 mt-0.5" />
                    <span>{doctor.clinic_name}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="card p-6">
              <h3 className="text-xl font-bold text-white mb-4">ساعات العمل</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3 text-white/70">
                  <Clock size={18} className="text-[#00d2ff]" />
                  <div>
                    <div className="font-medium text-white">السبت - الخميس</div>
                    <div className="text-sm">9:00 ص - 9:00 م</div>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-white/40">
                  <Clock size={18} />
                  <div>
                    <div className="font-medium">الجمعة</div>
                    <div className="text-sm">مغلق</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="card p-6">
              <h3 className="text-xl font-bold text-white mb-4">معلومات الحجز</h3>
              <div className="space-y-3 text-white/70 text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-[#00d2ff]"></div>
                  <span>مدة الكشف: 20-30 دقيقة</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-[#00d2ff]"></div>
                  <span>يمكن إلغاء الحجز قبل 24 ساعة</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-[#00d2ff]"></div>
                  <span>الدفع نقداً أو تحويل بنكي</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => setShowBookingModal(true)}
              className="btn-primary w-full flex items-center justify-center gap-2 text-lg py-4"
            >
              <Calendar size={24} />
              احجز موعد الآن
            </button>
          </div>
        </div>
      </div>

      {showBookingModal && (
        <BookingModal
          doctorId={doctor.id}
          doctorName={doctor.name}
          specialty={doctor.specialty}
          consultationFee={doctor.consultation_fee}
          walletNumber={doctor.phone || ''}
          onClose={() => setShowBookingModal(false)}
        />
      )}

      <ChatWidget
        doctorId={doctor.id}
        doctorName={doctor.name}
      />
    </div>
  );
};
