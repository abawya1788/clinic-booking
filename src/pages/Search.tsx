import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { MapPin, Star, Search as SearchIcon, Stethoscope, Filter } from 'lucide-react';

interface DoctorResult {
  id: string;
  user_id: string;
  specialty: string;
  consultation_fee: number;
  profile_photo: string | null;
  slug: string;
  userName: string;
  clinicName: string;
  clinicCity: string;
  rating: number;
  gender: string;
}

export const Search: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState<DoctorResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    name: '',
    specialty: searchParams.get('specialty') || '',
    city: searchParams.get('city') || '',
    minPrice: 0,
    maxPrice: 1000,
    rating: 0,
    gender: '',
    availability: '',
    sortBy: 'rating',
  });

  useEffect(() => {
    searchDoctors();
  }, [searchParams]);

  const searchDoctors = async () => {
    setLoading(true);
    try {
      let query = supabase
        .from('doctor_profiles')
        .select(
          `
          id, user_id, specialty, consultation_fee, profile_photo, slug, gender,
          users(name),
          doctor_clinic(
            clinic_profiles(name, address, city)
          )
        `
        );

      if (filters.specialty) {
        query = query.ilike('specialty', `%${filters.specialty}%`);
      }

      if (filters.gender) {
        query = query.eq('gender', filters.gender);
      }

      const { data, error } = await query;

      if (error) throw error;

      let results: DoctorResult[] = (data || []).map((doc: any) => ({
        id: doc.id,
        user_id: doc.user_id,
        specialty: doc.specialty,
        consultation_fee: doc.consultation_fee,
        profile_photo: doc.profile_photo,
        slug: doc.slug,
        gender: doc.gender || 'male',
        userName: doc.users?.name || 'د. لم يتم تحديد الاسم',
        clinicName: doc.doctor_clinic?.[0]?.clinic_profiles?.name || 'عيادة غير محددة',
        clinicCity: doc.doctor_clinic?.[0]?.clinic_profiles?.city || '',
        rating: 4.5,
      }));

      if (filters.name) {
        results = results.filter((doc) =>
          doc.userName.toLowerCase().includes(filters.name.toLowerCase())
        );
      }

      if (filters.city) {
        results = results.filter((doc) =>
          doc.clinicCity.toLowerCase().includes(filters.city.toLowerCase())
        );
      }

      results = results.filter(
        (doc) => doc.consultation_fee >= filters.minPrice && doc.consultation_fee <= filters.maxPrice
      );

      if (filters.rating > 0) {
        results = results.filter((doc) => doc.rating >= filters.rating);
      }

      if (filters.sortBy === 'price_low') {
        results.sort((a, b) => a.consultation_fee - b.consultation_fee);
      } else if (filters.sortBy === 'price_high') {
        results.sort((a, b) => b.consultation_fee - a.consultation_fee);
      } else if (filters.sortBy === 'rating') {
        results.sort((a, b) => b.rating - a.rating);
      }

      setDoctors(results);
    } catch (error) {
      console.error('Error searching doctors:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    searchDoctors();
  };

  const specialties = [
    'باطنة', 'أطفال', 'نساء وتوليد', 'جراحة', 'عيون', 'أنف وأذن وحنجرة',
    'جلدية', 'عظام', 'قلب وأوعية دموية', 'أسنان', 'نفسية', 'مخ وأعصاب'
  ];

  const cities = ['القاهرة', 'الجيزة', 'الإسكندرية', 'المنصورة', 'طنطا', 'أسيوط', 'الإسماعيلية'];

  return (
    <div className="min-h-screen bg-[#0a0a1a]" dir="rtl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">ابحث عن طبيبك</h1>
          <p className="text-white/60">اعثر على أفضل الأطباء في تخصصك المطلوب</p>
        </div>

        <div className="card p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
            <input
              type="text"
              value={filters.name}
              onChange={(e) => setFilters({ ...filters, name: e.target.value })}
              placeholder="اسم الطبيب..."
              className="px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder:text-white/40 focus:ring-2 focus:ring-[#00d2ff]"
            />

            <select
              value={filters.specialty}
              onChange={(e) => setFilters({ ...filters, specialty: e.target.value })}
              className="px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:ring-2 focus:ring-[#00d2ff]"
            >
              <option value="">كل التخصصات</option>
              {specialties.map((spec) => (
                <option key={spec} value={spec}>{spec}</option>
              ))}
            </select>

            <select
              value={filters.city}
              onChange={(e) => setFilters({ ...filters, city: e.target.value })}
              className="px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:ring-2 focus:ring-[#00d2ff]"
            >
              <option value="">كل المدن</option>
              {cities.map((city) => (
                <option key={city} value={city}>{city}</option>
              ))}
            </select>

            <button
              onClick={handleSearch}
              className="btn-primary flex items-center justify-center gap-2"
            >
              <SearchIcon size={20} />
              بحث
            </button>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 text-white/70 hover:text-white transition"
            >
              <Filter size={20} />
              {showFilters ? 'إخفاء الفلاتر' : 'إظهار الفلاتر'}
            </button>

            <select
              value={filters.sortBy}
              onChange={(e) => {
                setFilters({ ...filters, sortBy: e.target.value });
                setTimeout(searchDoctors, 100);
              }}
              className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white text-sm"
            >
              <option value="rating">الأعلى تقييماً</option>
              <option value="price_low">الأرخص</option>
              <option value="price_high">الأغلى</option>
            </select>
          </div>

          {showFilters && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6 pt-6 border-t border-white/10">
              <div>
                <label className="block text-sm font-medium text-white/70 mb-2">
                  نطاق السعر
                </label>
                <div className="flex items-center gap-4">
                  <input
                    type="number"
                    value={filters.minPrice}
                    onChange={(e) => setFilters({ ...filters, minPrice: Number(e.target.value) })}
                    placeholder="من"
                    className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white"
                  />
                  <span className="text-white/60">-</span>
                  <input
                    type="number"
                    value={filters.maxPrice}
                    onChange={(e) => setFilters({ ...filters, maxPrice: Number(e.target.value) })}
                    placeholder="إلى"
                    className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-white/70 mb-2">
                  التقييم
                </label>
                <select
                  value={filters.rating}
                  onChange={(e) => setFilters({ ...filters, rating: Number(e.target.value) })}
                  className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white"
                >
                  <option value="0">كل التقييمات</option>
                  <option value="4">4+ نجوم</option>
                  <option value="4.5">4.5+ نجوم</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-white/70 mb-2">
                  النوع
                </label>
                <select
                  value={filters.gender}
                  onChange={(e) => setFilters({ ...filters, gender: e.target.value })}
                  className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white"
                >
                  <option value="">الكل</option>
                  <option value="male">ذكر</option>
                  <option value="female">أنثى</option>
                </select>
              </div>
            </div>
          )}
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="text-center">
              <div className="w-16 h-16 border-4 border-[#00d2ff] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-white/60">جاري البحث...</p>
            </div>
          </div>
        ) : doctors.length === 0 ? (
          <div className="card p-12 text-center">
            <SearchIcon className="w-20 h-20 text-white/20 mx-auto mb-4" />
            <p className="text-white/60 text-lg">لم يتم العثور على نتائج</p>
            <p className="text-white/40 mt-2">حاول تغيير معايير البحث</p>
          </div>
        ) : (
          <div>
            <div className="mb-4 text-white/60">
              تم العثور على {doctors.length} طبيب
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {doctors.map((doctor) => (
                <div
                  key={doctor.id}
                  className="card overflow-hidden hover:ring-2 hover:ring-[#00d2ff] transition cursor-pointer"
                  onClick={() => navigate(`/dr/${doctor.slug}`)}
                >
                  <div className="h-48 gradient-primary flex items-center justify-center relative">
                    {doctor.profile_photo ? (
                      <img
                        src={doctor.profile_photo}
                        alt={doctor.userName}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Stethoscope size={64} className="text-white" />
                    )}
                    <div className="absolute top-4 left-4 px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-white text-sm font-bold">
                      {doctor.consultation_fee} ج.م
                    </div>
                  </div>

                  <div className="p-6">
                    <h3 className="text-xl font-bold text-white mb-1">{doctor.userName}</h3>
                    <p className="text-[#00d2ff] font-medium mb-3">{doctor.specialty}</p>

                    <div className="flex items-center gap-2 mb-4">
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`w-4 h-4 ${
                              star <= doctor.rating
                                ? 'text-yellow-400 fill-yellow-400'
                                : 'text-white/20'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-white/60 text-sm">({doctor.rating})</span>
                    </div>

                    <div className="flex items-start gap-2 text-white/70 mb-4">
                      <MapPin size={16} className="text-[#00d2ff] flex-shrink-0 mt-1" />
                      <span className="text-sm">{doctor.clinicName}</span>
                    </div>

                    <button className="btn-primary w-full">
                      احجز موعداً
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
