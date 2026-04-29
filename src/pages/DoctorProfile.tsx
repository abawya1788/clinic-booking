import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { MapPin, Phone, Star, MessageCircle, Clock } from 'lucide-react';

interface Doctor {
  id: string;
  user_id: string;
  specialty: string;
  consultation_fee: number;
  profile_photo: string | null;
  bio: string | null;
  years_of_experience: number;
  slug: string;
}

interface Clinic {
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  phone: string;
}

interface DoctorProfileData {
  doctor: Doctor;
  clinic: Clinic | null;
  userName: string;
  rating: number;
  totalReviews: number;
  availableTimes: Array<{ date: string; times: string[] }>;
}

export const DoctorProfile: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [profile, setProfile] = useState<DoctorProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);

  useEffect(() => {
    fetchDoctorProfile();
  }, [slug]);

  const fetchDoctorProfile = async () => {
    try {
      const { data: doctorData, error: doctorError } = await supabase
        .from('doctor_profiles')
        .select('*')
        .eq('slug', slug)
        .single();

      if (doctorError) throw doctorError;

      const { data: userData } = await supabase
        .from('users')
        .select('name, profile_photo')
        .eq('id', doctorData.user_id)
        .single();

      const { data: clinicData } = await supabase
        .from('doctor_clinic')
        .select(
          `
          clinic_id,
          clinic_profiles(name, address, latitude, longitude, phone)
        `
        )
        .eq('doctor_id', doctorData.id)
        .limit(1)
        .single();

      setProfile({
        doctor: doctorData,
        clinic: (clinicData?.clinic_profiles as unknown) as Clinic | null,
        userName: userData?.name || 'د. لم يتم تحديد الاسم',
        rating: 4.5,
        totalReviews: 127,
        availableTimes: generateAvailableTimes(),
      });
    } catch (error) {
      console.error('Error fetching doctor profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateAvailableTimes = () => {
    const times = [];
    const today = new Date();
    for (let i = 0; i < 7; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() + i);
      const dateStr = date.toISOString().split('T')[0];
      const dayTimes = ['09:00', '09:30', '10:00', '10:30', '11:00', '14:00', '14:30', '15:00', '15:30', '16:00'];
      times.push({ date: dateStr, times: dayTimes });
    }
    return times;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50" dir="rtl">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50" dir="rtl">
        <div className="text-center">
          <p className="text-gray-600 text-xl">لم يتم العثور على الدكتور</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-lg p-8">
              <div className="flex gap-6 mb-8">
                <div className="flex-shrink-0">
                  <div className="w-32 h-32 bg-gray-300 rounded-full flex items-center justify-center">
                    {profile.doctor.profile_photo ? (
                      <img
                        src={profile.doctor.profile_photo}
                        alt={profile.userName}
                        className="w-full h-full rounded-full object-cover"
                      />
                    ) : (
                      <span className="text-4xl">👨‍⚕️</span>
                    )}
                  </div>
                </div>
                <div className="flex-1">
                  <h1 className="text-3xl font-bold text-gray-900 mb-2">{profile.userName}</h1>
                  <p className="text-blue-600 text-lg font-medium mb-2">{profile.doctor.specialty}</p>
                  <div className="flex items-center gap-4 mb-4">
                    <div className="flex items-center gap-1">
                      <Star className="w-5 h-5 text-yellow-400 fill-current" />
                      <span className="font-bold text-gray-900">{profile.rating}</span>
                      <span className="text-gray-600">({profile.totalReviews} تقييم)</span>
                    </div>
                    <div className="text-gray-600">
                      {profile.doctor.years_of_experience} سنوات خبرة
                    </div>
                  </div>
                  {profile.doctor.bio && (
                    <p className="text-gray-700">{profile.doctor.bio}</p>
                  )}
                </div>
              </div>

              <div className="border-t border-gray-200 pt-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">عن الدكتور</h2>
                <div className="space-y-4">
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-2">سعر الكشف</h3>
                    <p className="text-2xl font-bold text-blue-600">{profile.doctor.consultation_fee} ج.م</p>
                  </div>
                </div>
              </div>

              {profile.clinic && (
                <div className="border-t border-gray-200 pt-8 mt-8">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4">العيادة</h2>
                  <div className="bg-blue-50 rounded-lg p-4 space-y-3">
                    <div className="flex items-start gap-3">
                      <span className="font-semibold text-gray-900 min-w-[80px]">الاسم:</span>
                      <span className="text-gray-700">{profile.clinic.name}</span>
                    </div>
                    <div className="flex items-start gap-3">
                      <MapPin className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                      <span className="text-gray-700">{profile.clinic.address}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Phone className="w-5 h-5 text-blue-600" />
                      <a href={`tel:${profile.clinic.phone}`} className="text-blue-600 hover:underline">
                        {profile.clinic.phone}
                      </a>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div>
            <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">احجز موعداً</h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">اختر التاريخ</label>
                  <select
                    value={selectedDate || ''}
                    onChange={(e) => {
                      setSelectedDate(e.target.value);
                      setSelectedTime(null);
                    }}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">اختر تاريخاً</option>
                    {profile.availableTimes.map((day) => (
                      <option key={day.date} value={day.date}>
                        {new Date(day.date).toLocaleDateString('ar-EG', {
                          weekday: 'long',
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })}
                      </option>
                    ))}
                  </select>
                </div>

                {selectedDate && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">اختر الوقت</label>
                    <div className="grid grid-cols-2 gap-2">
                      {profile.availableTimes
                        .find((d) => d.date === selectedDate)
                        ?.times.map((time) => (
                          <button
                            key={time}
                            onClick={() => setSelectedTime(time)}
                            className={`p-2 rounded-lg font-medium transition ${
                              selectedTime === time
                                ? 'bg-blue-600 text-white'
                                : 'bg-gray-100 text-gray-900 hover:bg-gray-200'
                            }`}
                          >
                            {time}
                          </button>
                        ))}
                    </div>
                  </div>
                )}

                <div>
                  <label htmlFor="reason" className="block text-sm font-medium text-gray-700 mb-2">
                    سبب الزيارة
                  </label>
                  <textarea
                    id="reason"
                    placeholder="وصف المشكلة الصحية..."
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                    rows={3}
                  />
                </div>

                <button
                  disabled={!selectedDate || !selectedTime}
                  className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-3 rounded-lg transition"
                >
                  احجز الموعد
                </button>

                <button className="w-full bg-white border-2 border-blue-600 text-blue-600 hover:bg-blue-50 font-bold py-3 rounded-lg transition flex items-center justify-center gap-2">
                  <MessageCircle className="w-5 h-5" />
                  راسل الدكتور
                </button>
              </div>

              <div className="mt-6 pt-6 border-t border-gray-200">
                <div className="flex items-start gap-2 text-sm text-gray-600">
                  <Clock className="w-5 h-5 flex-shrink-0 mt-0.5" />
                  <p>وقت الرد عادة خلال ساعة</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
