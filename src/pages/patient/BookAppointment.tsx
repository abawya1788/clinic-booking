import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { PatientLayout } from '../../components/PatientLayout';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import {
  Search,
  Star,
  Stethoscope,
  ChevronLeft,
  ChevronRight,
  Calendar,
  Clock,
  CheckCircle,
  Wallet,
  Banknote,
  User,
  ArrowRight,
  X,
  AlertCircle,
} from 'lucide-react';

interface DoctorResult {
  id: string;
  name: string;
  specialty: string;
  consultation_fee: number;
  rating: number;
  reviews_count: number;
  profile_photo: string | null;
  wallet_number: string | null;
}

interface LocalAppointment {
  id: string;
  doctor_id: string;
  doctorName: string;
  specialty: string;
  appointment_date: string;
  appointment_time: string;
  payment_method: string;
  total_amount: number;
  status: 'pending';
  created_at: string;
}

const LS_KEY = 'clinic_appointments';

const getLocalAppointments = (): LocalAppointment[] => {
  try {
    return JSON.parse(localStorage.getItem(LS_KEY) || '[]');
  } catch {
    return [];
  }
};

const saveLocalAppointment = (appt: LocalAppointment) => {
  const existing = getLocalAppointments();
  existing.unshift(appt);
  localStorage.setItem(LS_KEY, JSON.stringify(existing));
};

const SPECIALTIES = ['الكل', 'قلب وأوعية دموية', 'أسنان', 'أطفال', 'عظام ومفاصل', 'جلدية وتجميل', 'باطنة', 'نساء وتوليد', 'عيون', 'أنف وأذن وحنجرة'];

const TIME_SLOTS = [
  '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
  '12:00', '12:30', '14:00', '14:30', '15:00', '15:30',
  '16:00', '16:30', '17:00', '17:30', '18:00', '18:30',
  '19:00', '19:30', '20:00', '20:30',
];

const FALLBACK_DOCTORS: DoctorResult[] = [
  { id: '1', name: 'أحمد محمد علي', specialty: 'قلب وأوعية دموية', consultation_fee: 250, rating: 4.8, reviews_count: 120, profile_photo: null, wallet_number: '01012345678' },
  { id: '2', name: 'سارة حسن إبراهيم', specialty: 'أطفال', consultation_fee: 180, rating: 4.9, reviews_count: 203, profile_photo: null, wallet_number: '01098765432' },
  { id: '3', name: 'محمود أحمد صالح', specialty: 'عظام ومفاصل', consultation_fee: 300, rating: 4.7, reviews_count: 89, profile_photo: null, wallet_number: '01155667788' },
  { id: '4', name: 'ريم عبدالله محمد', specialty: 'جلدية وتجميل', consultation_fee: 220, rating: 4.6, reviews_count: 150, profile_photo: null, wallet_number: '01234567890' },
  { id: '5', name: 'خالد عمر فاروق', specialty: 'باطنة', consultation_fee: 150, rating: 4.5, reviews_count: 310, profile_photo: null, wallet_number: '01567890123' },
  { id: '6', name: 'نور الدين يوسف', specialty: 'أسنان', consultation_fee: 200, rating: 4.8, reviews_count: 75, profile_photo: null, wallet_number: '01623456789' },
];

type Step = 'search' | 'date' | 'time' | 'confirm';
type PaymentMethod = 'wallet' | 'on_site';

function getCalendarDays(year: number, month: number) {
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const adjusted = (firstDay + 6) % 7;
  const days: (number | null)[] = Array(adjusted).fill(null);
  for (let i = 1; i <= daysInMonth; i++) days.push(i);
  return days;
}

const ARABIC_MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const ARABIC_DAYS = ['الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت', 'الأحد'];

const AVAILABLE_DAYS = [0, 1, 2, 3, 6];

export const BookAppointment: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState('الكل');
  const [doctors, setDoctors] = useState<DoctorResult[]>([]);
  const [filteredDoctors, setFilteredDoctors] = useState<DoctorResult[]>([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);

  const [step, setStep] = useState<Step>('search');
  const [selectedDoctor, setSelectedDoctor] = useState<DoctorResult | null>(null);

  const today = new Date();
  const [calendarYear, setCalendarYear] = useState(today.getFullYear());
  const [calendarMonth, setCalendarMonth] = useState(today.getMonth());
  const [selectedDay, setSelectedDay] = useState<number | null>(null);

  const [selectedTime, setSelectedTime] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('wallet');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [bookedSlots, setBookedSlots] = useState<string[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [myAppointments, setMyAppointments] = useState<any[]>([]);
  const [localAppointments, setLocalAppointments] = useState<LocalAppointment[]>([]);

  useEffect(() => {
    fetchDoctors();
    setLocalAppointments(getLocalAppointments());
    if (user) fetchMyAppointments();
  }, [user]);

  const fetchDoctors = async () => {
    setLoadingDoctors(true);
    try {
      const { data, error } = await supabase
        .from('doctor_profiles')
        .select('id, full_name, specialty, consultation_fee, profile_photo, wallet_number')
        .eq('is_active', true)
        .limit(50);

      if (error || !data || data.length === 0) {
        setDoctors(FALLBACK_DOCTORS);
        return;
      }

      const doctorsWithRatings = await Promise.all(
        data.map(async (d) => {
          const { data: ratings } = await supabase
            .from('doctor_ratings')
            .select('rating')
            .eq('doctor_id', d.id);
          const avgRating = ratings && ratings.length > 0
            ? parseFloat((ratings.reduce((s: number, r: { rating: number }) => s + r.rating, 0) / ratings.length).toFixed(1))
            : 4.5;
          return {
            id: d.id,
            name: d.full_name || 'طبيب',
            specialty: d.specialty || 'عام',
            consultation_fee: d.consultation_fee || 150,
            rating: avgRating,
            reviews_count: ratings?.length || 0,
            profile_photo: d.profile_photo,
            wallet_number: d.wallet_number,
          } as DoctorResult;
        })
      );
      setDoctors(doctorsWithRatings);
    } catch {
      setDoctors(FALLBACK_DOCTORS);
    } finally {
      setLoadingDoctors(false);
    }
  };

  useEffect(() => {
    let result = doctors;
    if (selectedSpecialty !== 'الكل') {
      result = result.filter((d) => d.specialty === selectedSpecialty);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      result = result.filter(
        (d) => d.name.toLowerCase().includes(q) || d.specialty.toLowerCase().includes(q)
      );
    }
    setFilteredDoctors(result);
  }, [searchQuery, selectedSpecialty, doctors]);

  const fetchMyAppointments = async () => {
    if (!user) return;
    try {
      const { data } = await supabase
        .from('appointments')
        .select('id, appointment_date, appointment_time, status, doctor_id')
        .eq('patient_id', user.id)
        .in('status', ['pending', 'confirmed'])
        .order('appointment_date', { ascending: true })
        .limit(5);
      setMyAppointments(data || []);
    } catch {}
  };

  useEffect(() => {
    if (selectedDoctor && selectedDate && step === 'time') {
      fetchBookedSlots();
    }
  }, [selectedDoctor, selectedDate, step]);

  const fetchBookedSlots = async () => {
    if (!selectedDoctor || !selectedDate) return;
    setLoadingSlots(true);
    try {
      const { data } = await supabase
        .from('appointments')
        .select('appointment_time')
        .eq('doctor_id', selectedDoctor.id)
        .eq('appointment_date', selectedDate)
        .in('status', ['pending', 'confirmed']);
      const slots = (data || []).map((r: any) => r.appointment_time);
      setBookedSlots(slots);
    } catch {
      setBookedSlots([]);
    } finally {
      setLoadingSlots(false);
    }
  };

  const calendarDays = getCalendarDays(calendarYear, calendarMonth);

  const isAvailableDay = (day: number) => {
    const date = new Date(calendarYear, calendarMonth, day);
    const dow = (date.getDay() + 6) % 7;
    return AVAILABLE_DAYS.includes(dow) && date >= new Date(today.getFullYear(), today.getMonth(), today.getDate());
  };

  const selectedDate = selectedDay
    ? `${calendarYear}-${String(calendarMonth + 1).padStart(2, '0')}-${String(selectedDay).padStart(2, '0')}`
    : '';

  const formatDateArabic = (dateStr: string) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return `${d.getDate()} ${ARABIC_MONTHS[d.getMonth()]} ${d.getFullYear()}`;
  };

  const handleConfirmBooking = async () => {
    if (!selectedDoctor || !selectedDate || !selectedTime) return;
    setLoading(true);

    const localEntry: LocalAppointment = {
      id: `local_${Date.now()}`,
      doctor_id: selectedDoctor.id,
      doctorName: selectedDoctor.name,
      specialty: selectedDoctor.specialty,
      appointment_date: selectedDate,
      appointment_time: selectedTime,
      payment_method: paymentMethod,
      total_amount: selectedDoctor.consultation_fee,
      status: 'pending',
      created_at: new Date().toISOString(),
    };

    saveLocalAppointment(localEntry);
    setLocalAppointments(getLocalAppointments());

    if (user) {
      try {
        await supabase.from('appointments').insert({
          patient_id: user.id,
          doctor_id: selectedDoctor.id,
          appointment_date: selectedDate,
          appointment_time: selectedTime,
          status: 'pending',
          payment_status: 'pending',
          payment_method: paymentMethod,
          total_amount: selectedDoctor.consultation_fee,
          reason: '',
        });
      } catch (err) {
        console.error('Supabase insert failed, saved locally:', err);
      }
    }

    setLoading(false);
    setSuccess(true);
  };

  const resetToSearch = () => {
    setStep('search');
    setSelectedDoctor(null);
    setSelectedDay(null);
    setSelectedTime('');
    setPaymentMethod('wallet');
    setSuccess(false);
    setLocalAppointments(getLocalAppointments());
    if (user) fetchMyAppointments();
  };

  const StarRating = ({ rating }: { rating: number }) => (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <Star
          key={s}
          size={14}
          className={s <= Math.round(rating) ? 'text-yellow-400 fill-yellow-400' : 'text-white/20'}
        />
      ))}
      <span className="text-xs text-white/60 mr-1">{rating}</span>
    </div>
  );

  const StepIndicator = () => {
    const steps = [
      { key: 'search', label: 'اختيار الطبيب' },
      { key: 'date', label: 'التاريخ' },
      { key: 'time', label: 'الوقت' },
      { key: 'confirm', label: 'التأكيد' },
    ];
    const currentIndex = steps.findIndex((s) => s.key === step);
    return (
      <div className="flex items-center justify-center gap-2 mb-8">
        {steps.map((s, i) => (
          <React.Fragment key={s.key}>
            <div className="flex flex-col items-center">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                  i < currentIndex
                    ? 'bg-green-500 text-white'
                    : i === currentIndex
                    ? 'bg-[#00d2ff] text-white'
                    : 'bg-white/10 text-white/40'
                }`}
              >
                {i < currentIndex ? <CheckCircle size={16} /> : i + 1}
              </div>
              <span className={`text-xs mt-1 hidden sm:block ${i === currentIndex ? 'text-[#00d2ff]' : 'text-white/40'}`}>
                {s.label}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div className={`h-0.5 w-8 sm:w-16 transition-all ${i < currentIndex ? 'bg-green-500' : 'bg-white/10'}`} />
            )}
          </React.Fragment>
        ))}
      </div>
    );
  };

  if (success) {
    return (
      <PatientLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="card p-10 max-w-md w-full text-center">
            <div className="w-24 h-24 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle size={48} className="text-green-400" />
            </div>
            <h2 className="text-3xl font-bold text-white mb-3">تم تأكيد الحجز!</h2>
            <p className="text-white/70 mb-2">
              تم إرسال طلب حجز موعدك مع{' '}
              <span className="text-[#00d2ff] font-bold">د. {selectedDoctor?.name}</span>
            </p>
            <p className="text-white/60 text-sm mb-1">
              <Calendar size={14} className="inline ml-1" />
              {formatDateArabic(selectedDate)}
            </p>
            <p className="text-white/60 text-sm mb-6">
              <Clock size={14} className="inline ml-1" />
              {selectedTime}
            </p>
            {paymentMethod === 'wallet' && (
              <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-4 mb-6 text-sm text-yellow-300">
                يرجى تحويل {selectedDoctor?.consultation_fee} ج.م إلى رقم المحفظة{' '}
                <span className="font-bold">{selectedDoctor?.wallet_number}</span>
              </div>
            )}
            <div className="flex gap-3">
              <button onClick={() => navigate('/patient/appointments')} className="btn-primary flex-1">
                مواعيدي
              </button>
              <button onClick={resetToSearch} className="btn-secondary flex-1">
                حجز آخر
              </button>
            </div>
          </div>
        </div>
      </PatientLayout>
    );
  }

  return (
    <PatientLayout>
      <div className="space-y-6">
        <div>
          <h2 className="text-3xl font-bold text-white mb-2">حجز موعد</h2>
          <p className="text-white/60">ابحث عن طبيبك وأحجز موعدك في دقائق</p>
        </div>

        {step !== 'search' && <StepIndicator />}

        {step === 'search' && (() => {
          const statusMap: Record<string, { label: string; color: string }> = {
            pending: { label: 'قيد الانتظار', color: 'bg-yellow-500/20 text-yellow-400' },
            confirmed: { label: 'مؤكد', color: 'bg-blue-500/20 text-blue-400' },
          };

          const remoteItems = myAppointments.map((appt) => {
            const realDoctor = doctors.find((d) => d.id === appt.doctor_id);
            return {
              id: appt.id,
              doctorName: realDoctor ? realDoctor.name : (appt.doctor_name || 'طبيب'),
              date: appt.appointment_date,
              time: appt.appointment_time,
              status: appt.status,
              source: 'remote' as const,
            };
          });

          const localItems = localAppointments
            .filter((la) => !remoteItems.some((r) => r.date === la.appointment_date && r.time === la.appointment_time))
            .map((la) => ({
              id: la.id,
              doctorName: la.doctorName,
              date: la.appointment_date,
              time: la.appointment_time,
              status: la.status,
              source: 'local' as const,
            }));

          const combined = [...remoteItems, ...localItems]
            .sort((a, b) => a.date.localeCompare(b.date))
            .slice(0, 5);

          if (combined.length === 0) return null;

          return (
            <div className="card p-5 border-l-4 border-l-[#00d2ff]">
              <div className="flex items-center gap-2 mb-4">
                <AlertCircle size={18} className="text-[#00d2ff]" />
                <h3 className="font-bold text-white text-sm">مواعيدك القادمة</h3>
                <button
                  onClick={() => navigate('/patient/appointments')}
                  className="mr-auto text-xs text-[#00d2ff] hover:underline"
                >
                  عرض الكل
                </button>
              </div>
              <div className="space-y-2">
                {combined.map((item) => {
                  const s = statusMap[item.status] || statusMap.pending;
                  return (
                    <div key={item.id} className="flex items-center gap-3 bg-white/5 rounded-lg px-4 py-3">
                      <Calendar size={15} className="text-[#00d2ff] flex-shrink-0" />
                      <span className="text-white/80 text-sm flex-1">د. {item.doctorName}</span>
                      <span className="text-white/50 text-xs">
                        {formatDateArabic(item.date)} — {item.time}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {item.source === 'local' && (
                          <span className="text-[9px] bg-white/10 text-white/40 px-1.5 py-0.5 rounded">محلي</span>
                        )}
                        <span className={`px-2 py-0.5 rounded-full text-xs ${s.color}`}>{s.label}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })()}

        {step === 'search' && (
          <div className="space-y-6">
            <div className="card p-6">
              <div className="relative mb-4">
                <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40" size={20} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ابحث بالاسم أو التخصص..."
                  className="w-full pr-12 pl-4 py-4 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-[#00d2ff] text-sm"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40 hover:text-white"
                  >
                    <X size={18} />
                  </button>
                )}
              </div>

              <div className="flex gap-2 flex-wrap">
                {SPECIALTIES.map((s) => (
                  <button
                    key={s}
                    onClick={() => setSelectedSpecialty(s)}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition ${
                      selectedSpecialty === s
                        ? 'bg-[#00d2ff] text-white'
                        : 'bg-white/5 text-white/70 hover:bg-white/10'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div className="text-sm text-white/60 font-medium">
              {loadingDoctors ? 'جاري تحميل الأطباء...' : `${filteredDoctors.length} طبيب متاح`}
            </div>

            {loadingDoctors ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="card p-6 animate-pulse">
                    <div className="flex items-start gap-4">
                      <div className="w-14 h-14 rounded-2xl bg-white/10 flex-shrink-0" />
                      <div className="flex-1 space-y-2">
                        <div className="h-4 bg-white/10 rounded w-3/4" />
                        <div className="h-3 bg-white/10 rounded w-1/2" />
                        <div className="h-3 bg-white/10 rounded w-1/3" />
                      </div>
                    </div>
                    <div className="flex items-center justify-between pt-4 mt-4 border-t border-white/10">
                      <div className="h-6 bg-white/10 rounded w-16" />
                      <div className="h-8 bg-white/10 rounded w-20" />
                    </div>
                  </div>
                ))}
              </div>
            ) : null}

            <div className={`grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 ${loadingDoctors ? 'hidden' : ''}`}>
              {filteredDoctors.map((doctor) => (
                <div key={doctor.id} className="card p-6 flex flex-col gap-4 hover:border-[#00d2ff]/40 transition">
                  <div className="flex items-start gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#00d2ff]/30 to-[#3a7bd5]/30 flex items-center justify-center flex-shrink-0 text-2xl font-bold text-[#00d2ff]">
                      {doctor.name.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-white text-base truncate">د. {doctor.name}</div>
                      <div className="flex items-center gap-1 mt-1">
                        <Stethoscope size={13} className="text-[#00d2ff] flex-shrink-0" />
                        <span className="text-xs text-white/60 truncate">{doctor.specialty}</span>
                      </div>
                      <StarRating rating={doctor.rating} />
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-white/10">
                    <div>
                      <div className="text-xs text-white/40 mb-0.5">سعر الكشف</div>
                      <div className="text-lg font-bold text-green-400">{doctor.consultation_fee} ج.م</div>
                    </div>
                    <button
                      onClick={() => {
                        setSelectedDoctor(doctor);
                        setStep('date');
                      }}
                      className="btn-primary px-5 py-2 text-sm flex items-center gap-2"
                    >
                      اختيار
                      <ArrowRight size={16} />
                    </button>
                  </div>
                </div>
              ))}

              {filteredDoctors.length === 0 && (
                <div className="col-span-full card p-12 text-center">
                  <Stethoscope className="w-16 h-16 text-white/20 mx-auto mb-4" />
                  <p className="text-white/60 text-lg font-bold mb-2">لا توجد نتائج</p>
                  <p className="text-white/40 text-sm">جرب تغيير كلمة البحث أو التخصص</p>
                </div>
              )}
            </div>
          </div>
        )}

        {step === 'date' && selectedDoctor && (
          <div className="max-w-lg mx-auto space-y-4">
            <button
              onClick={resetToSearch}
              className="flex items-center gap-2 text-white/60 hover:text-white text-sm transition mb-2"
            >
              <ChevronRight size={18} />
              العودة للبحث
            </button>

            <div className="card p-5 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#00d2ff]/30 to-[#3a7bd5]/30 flex items-center justify-center text-lg font-bold text-[#00d2ff]">
                {selectedDoctor.name.charAt(0)}
              </div>
              <div>
                <div className="font-bold text-white">د. {selectedDoctor.name}</div>
                <div className="text-sm text-white/60">{selectedDoctor.specialty}</div>
              </div>
              <div className="mr-auto text-green-400 font-bold text-lg">{selectedDoctor.consultation_fee} ج.م</div>
            </div>

            <div className="card p-6">
              <h3 className="text-lg font-bold text-white mb-5 flex items-center gap-2">
                <Calendar size={20} className="text-[#00d2ff]" />
                اختر التاريخ
              </h3>

              <div className="flex items-center justify-between mb-4">
                <button
                  onClick={() => {
                    if (calendarMonth === 0) { setCalendarYear(y => y - 1); setCalendarMonth(11); }
                    else setCalendarMonth(m => m - 1);
                    setSelectedDay(null);
                  }}
                  className="p-2 hover:bg-white/10 rounded-lg transition text-white/60 hover:text-white"
                >
                  <ChevronRight size={20} />
                </button>
                <div className="font-bold text-white">
                  {ARABIC_MONTHS[calendarMonth]} {calendarYear}
                </div>
                <button
                  onClick={() => {
                    if (calendarMonth === 11) { setCalendarYear(y => y + 1); setCalendarMonth(0); }
                    else setCalendarMonth(m => m + 1);
                    setSelectedDay(null);
                  }}
                  className="p-2 hover:bg-white/10 rounded-lg transition text-white/60 hover:text-white"
                >
                  <ChevronLeft size={20} />
                </button>
              </div>

              <div className="grid grid-cols-7 gap-1 mb-2">
                {ARABIC_DAYS.map((d) => (
                  <div key={d} className="text-center text-xs text-white/40 py-1 font-medium">
                    {d.slice(0, 3)}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1">
                {calendarDays.map((day, i) => {
                  if (!day) return <div key={`empty-${i}`} />;
                  const available = isAvailableDay(day);
                  const isSelected = selectedDay === day;
                  return (
                    <button
                      key={day}
                      disabled={!available}
                      onClick={() => setSelectedDay(day)}
                      className={`aspect-square rounded-lg text-sm font-medium transition flex items-center justify-center ${
                        isSelected
                          ? 'bg-[#00d2ff] text-white font-bold shadow-lg shadow-[#00d2ff]/30'
                          : available
                          ? 'bg-green-500/15 text-green-400 hover:bg-green-500/25 border border-green-500/20'
                          : 'text-white/20 cursor-not-allowed'
                      }`}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-4 mt-4 text-xs text-white/50">
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-green-500/30 border border-green-500/30" />
                  يوم متاح
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-[#00d2ff]" />
                  محدد
                </span>
              </div>
            </div>

            <button
              onClick={() => setStep('time')}
              disabled={!selectedDay}
              className="btn-primary w-full py-4 text-base disabled:opacity-40 flex items-center justify-center gap-2"
            >
              التالي: اختيار الوقت
              <ArrowRight size={18} />
            </button>
          </div>
        )}

        {step === 'time' && selectedDoctor && (
          <div className="max-w-lg mx-auto space-y-4">
            <button
              onClick={() => setStep('date')}
              className="flex items-center gap-2 text-white/60 hover:text-white text-sm transition mb-2"
            >
              <ChevronRight size={18} />
              العودة للتاريخ
            </button>

            <div className="card p-5 flex items-center gap-4">
              <Calendar size={20} className="text-[#00d2ff] flex-shrink-0" />
              <div>
                <div className="text-sm text-white/60">التاريخ المحدد</div>
                <div className="font-bold text-white">{formatDateArabic(selectedDate)}</div>
              </div>
            </div>

            <div className="card p-6">
              <h3 className="text-lg font-bold text-white mb-5 flex items-center gap-2">
                <Clock size={20} className="text-[#00d2ff]" />
                اختر الوقت المناسب
              </h3>

              {loadingSlots ? (
                <div className="flex items-center justify-center py-8">
                  <div className="w-8 h-8 border-2 border-[#00d2ff] border-t-transparent rounded-full animate-spin" />
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                    {TIME_SLOTS.map((time) => {
                      const isBooked = bookedSlots.includes(time);
                      const isSelected = selectedTime === time;
                      return (
                        <button
                          key={time}
                          disabled={isBooked}
                          onClick={() => setSelectedTime(time)}
                          className={`py-3 rounded-xl text-sm font-semibold transition relative ${
                            isBooked
                              ? 'bg-red-500/10 text-red-400/50 border border-red-500/20 cursor-not-allowed line-through'
                              : isSelected
                              ? 'bg-[#00d2ff] text-white shadow-lg shadow-[#00d2ff]/30 scale-105'
                              : 'bg-white/5 text-white/70 hover:bg-white/10 hover:text-white border border-white/5'
                          }`}
                        >
                          {time}
                          {isBooked && (
                            <span className="block text-[9px] text-red-400/60 leading-tight mt-0.5">محجوز</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex items-center gap-4 mt-4 text-xs text-white/50">
                    <span className="flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded bg-white/10 border border-white/10" />
                      متاح
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded bg-[#00d2ff]" />
                      محدد
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded bg-red-500/20 border border-red-500/20" />
                      محجوز
                    </span>
                  </div>
                </>
              )}
            </div>

            <button
              onClick={() => setStep('confirm')}
              disabled={!selectedTime}
              className="btn-primary w-full py-4 text-base disabled:opacity-40 flex items-center justify-center gap-2"
            >
              التالي: تأكيد الحجز
              <ArrowRight size={18} />
            </button>
          </div>
        )}

        {step === 'confirm' && selectedDoctor && (
          <div className="max-w-lg mx-auto space-y-4">
            <button
              onClick={() => setStep('time')}
              className="flex items-center gap-2 text-white/60 hover:text-white text-sm transition mb-2"
            >
              <ChevronRight size={18} />
              العودة لاختيار الوقت
            </button>

            <div className="card p-6 space-y-4">
              <h3 className="text-lg font-bold text-white border-b border-white/10 pb-4">
                ملخص الموعد
              </h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-white/60 text-sm">
                    <User size={16} />
                    الطبيب
                  </div>
                  <div className="font-bold text-white">د. {selectedDoctor.name}</div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-white/60 text-sm">
                    <Stethoscope size={16} />
                    التخصص
                  </div>
                  <div className="font-medium text-white/80">{selectedDoctor.specialty}</div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-white/60 text-sm">
                    <Calendar size={16} />
                    التاريخ
                  </div>
                  <div className="font-medium text-white/80">{formatDateArabic(selectedDate)}</div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-white/60 text-sm">
                    <Clock size={16} />
                    الوقت
                  </div>
                  <div className="font-medium text-white/80">{selectedTime}</div>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-white/10">
                  <div className="text-white/60 text-sm">المبلغ المطلوب</div>
                  <div className="text-xl font-bold text-green-400">{selectedDoctor.consultation_fee} ج.م</div>
                </div>
              </div>
            </div>

            <div className="card p-6 space-y-4">
              <h3 className="text-lg font-bold text-white mb-1">طريقة الدفع</h3>

              <button
                onClick={() => setPaymentMethod('wallet')}
                className={`w-full flex items-start gap-4 p-4 rounded-xl border-2 transition ${
                  paymentMethod === 'wallet'
                    ? 'border-[#00d2ff] bg-[#00d2ff]/10'
                    : 'border-white/10 bg-white/5 hover:border-white/20'
                }`}
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                  paymentMethod === 'wallet' ? 'bg-[#00d2ff]/20' : 'bg-white/10'
                }`}>
                  <Wallet size={20} className={paymentMethod === 'wallet' ? 'text-[#00d2ff]' : 'text-white/40'} />
                </div>
                <div className="text-right flex-1">
                  <div className={`font-bold ${paymentMethod === 'wallet' ? 'text-[#00d2ff]' : 'text-white'}`}>
                    دفع عبر المحفظة (فودافون كاش)
                  </div>
                  <div className="text-sm text-white/60 mt-0.5">تحويل فوري على رقم المحفظة</div>
                  {paymentMethod === 'wallet' && (
                    <div className="mt-3 p-3 bg-white/5 rounded-lg text-sm">
                      <div className="text-white/50 mb-1 text-xs">رقم المحفظة</div>
                      <div className="text-white font-bold text-lg tracking-wider">
                        {selectedDoctor.wallet_number || '01012345678'}
                      </div>
                      <div className="text-[#00d2ff] font-bold mt-1">{selectedDoctor.consultation_fee} ج.م</div>
                    </div>
                  )}
                </div>
                {paymentMethod === 'wallet' && (
                  <CheckCircle size={20} className="text-[#00d2ff] flex-shrink-0 mt-1" />
                )}
              </button>

              <button
                onClick={() => setPaymentMethod('on_site')}
                className={`w-full flex items-start gap-4 p-4 rounded-xl border-2 transition ${
                  paymentMethod === 'on_site'
                    ? 'border-[#00d2ff] bg-[#00d2ff]/10'
                    : 'border-white/10 bg-white/5 hover:border-white/20'
                }`}
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                  paymentMethod === 'on_site' ? 'bg-[#00d2ff]/20' : 'bg-white/10'
                }`}>
                  <Banknote size={20} className={paymentMethod === 'on_site' ? 'text-[#00d2ff]' : 'text-white/40'} />
                </div>
                <div className="text-right flex-1">
                  <div className={`font-bold ${paymentMethod === 'on_site' ? 'text-[#00d2ff]' : 'text-white'}`}>
                    الدفع عند الكشف
                  </div>
                  <div className="text-sm text-white/60 mt-0.5">ادفع نقداً في العيادة يوم الموعد</div>
                </div>
                {paymentMethod === 'on_site' && (
                  <CheckCircle size={20} className="text-[#00d2ff] flex-shrink-0 mt-1" />
                )}
              </button>
            </div>

            <button
              onClick={handleConfirmBooking}
              disabled={loading}
              className="btn-primary w-full py-4 text-base font-bold flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  جاري الحجز...
                </>
              ) : (
                <>
                  <CheckCircle size={20} />
                  تأكيد الحجز
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </PatientLayout>
  );
};
