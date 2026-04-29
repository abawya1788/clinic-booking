import React, { useState, useEffect } from 'react';
import { PatientLayout } from '../../components/PatientLayout';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { RatingModal } from '../../components/RatingStars';
import {
  X, MapPin, Star, Navigation, CheckCircle
} from 'lucide-react';

export const Appointments: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'upcoming' | 'completed' | 'cancelled'>('upcoming');
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDelayModal, setShowDelayModal] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<any>(null);
  const [showRating, setShowRating] = useState(false);
  const [ratingAppointment, setRatingAppointment] = useState<any>(null);
  const [locationShared, setLocationShared] = useState<Record<string, boolean>>({});
  const [locationLoading, setLocationLoading] = useState<string | null>(null);

  useEffect(() => {
    fetchAppointments();
  }, [user, activeTab]);

  const fetchAppointments = async () => {
    if (!user) return;
    try {
      let query = supabase
        .from('appointments')
        .select(`
          *,
          doctor_profiles(
            users(name),
            specialty,
            consultation_fee,
            doctor_clinic(clinic_profiles(name, address, city))
          )
        `)
        .eq('patient_id', user.id);

      if (activeTab === 'upcoming') {
        query = query.in('status', ['pending', 'confirmed', 'on_the_way']);
      } else if (activeTab === 'completed') {
        query = query.eq('status', 'completed');
      } else {
        query = query.eq('status', 'cancelled');
      }

      const { data } = await query.order('appointment_date', { ascending: false });
      setAppointments(data || []);
    } catch (error) {
      console.error('Error fetching appointments:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (appointmentId: string, status: string, delayMinutes?: number) => {
    try {
      const updateData: any = { patient_status: status };
      if (delayMinutes) updateData.delay_minutes = delayMinutes;

      const { error } = await supabase
        .from('appointments')
        .update(updateData)
        .eq('id', appointmentId);

      if (!error) {
        fetchAppointments();
        setShowDelayModal(false);
      }
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const cancelAppointment = async (appointmentId: string) => {
    if (!confirm('هل أنت متأكد من إلغاء هذا الموعد؟')) return;
    try {
      const { error } = await supabase
        .from('appointments')
        .update({ status: 'cancelled' })
        .eq('id', appointmentId);
      if (!error) fetchAppointments();
    } catch (error) {
      console.error('Error cancelling appointment:', error);
    }
  };

  const shareLocation = (appointmentId: string) => {
    setLocationLoading(appointmentId);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const locationData = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          appointmentId,
          timestamp: Date.now(),
        };
        localStorage.setItem(`patient_location_${appointmentId}`, JSON.stringify(locationData));
        setLocationShared((prev) => ({ ...prev, [appointmentId]: true }));
        setLocationLoading(null);
      },
      (err) => {
        alert('لم يتم السماح بالوصول للموقع. يرجى تفعيل خدمة الموقع.');
        setLocationLoading(null);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleRatingSubmit = async (rating: number, comment: string) => {
    if (!ratingAppointment || !user) return;
    await supabase.from('doctor_ratings').upsert({
      doctor_id: ratingAppointment.doctor_profiles?.id,
      patient_id: user.id,
      appointment_id: ratingAppointment.id,
      rating,
      comment,
    });
  };

  const getStatusBadge = (status: string) => {
    const statuses: any = {
      pending: { label: 'قيد الانتظار', color: 'bg-yellow-500/20 text-yellow-400' },
      confirmed: { label: 'مؤكد', color: 'bg-blue-500/20 text-blue-400' },
      on_the_way: { label: 'في الطريق', color: 'bg-green-500/20 text-green-400' },
      arrived: { label: 'وصلت', color: 'bg-green-500/20 text-green-400' },
      completed: { label: 'مكتمل', color: 'bg-gray-500/20 text-gray-400' },
      cancelled: { label: 'ملغي', color: 'bg-red-500/20 text-red-400' },
    };
    return statuses[status] || statuses.pending;
  };

  return (
    <PatientLayout>
      <div className="space-y-6">
        <div>
          <h2 className="text-3xl font-bold text-white mb-2">مواعيدي</h2>
          <p className="text-white/60">إدارة مواعيدك الطبية</p>
        </div>

        <div className="flex gap-4 border-b border-white/10">
          {(['upcoming', 'completed', 'cancelled'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`pb-3 px-4 font-medium transition ${
                activeTab === tab
                  ? 'text-[#00d2ff] border-b-2 border-[#00d2ff]'
                  : 'text-white/60 hover:text-white'
              }`}
            >
              {tab === 'upcoming' ? 'القادمة' : tab === 'completed' ? 'المكتملة' : 'الملغية'}
            </button>
          ))}
        </div>

        <div className="space-y-4">
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <div className="w-16 h-16 border-4 border-[#00d2ff] border-t-transparent rounded-full animate-spin" />
            </div>
          ) : appointments.length === 0 ? (
            <div className="card p-12 text-center">
              <p className="text-white/40">لا توجد مواعيد</p>
            </div>
          ) : (
            appointments.map((appointment) => {
              const status = getStatusBadge(appointment.status);
              const isLocShared = locationShared[appointment.id];
              return (
                <div key={appointment.id} className="card p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-xl font-bold text-white mb-1">
                        د. {appointment.doctor_profiles?.users?.name}
                      </h3>
                      <p className="text-white/60">{appointment.doctor_profiles?.specialty}</p>
                    </div>
                    <span className={`px-3 py-1 text-sm rounded-full ${status.color}`}>
                      {status.label}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                    <div>
                      <span className="text-white/60">التاريخ: </span>
                      <span className="text-white">{appointment.appointment_date}</span>
                    </div>
                    <div>
                      <span className="text-white/60">الوقت: </span>
                      <span className="text-white">{appointment.appointment_time}</span>
                    </div>
                    <div className="col-span-2 flex items-start gap-2">
                      <MapPin size={16} className="text-[#00d2ff] mt-1" />
                      <span className="text-white/70">
                        {appointment.doctor_profiles?.doctor_clinic?.[0]?.clinic_profiles?.name} -{' '}
                        {appointment.doctor_profiles?.doctor_clinic?.[0]?.clinic_profiles?.address}
                      </span>
                    </div>
                  </div>

                  {appointment.status === 'confirmed' && (
                    <div className="flex flex-wrap gap-2 pt-4 border-t border-white/10">
                      <button
                        onClick={() => updateStatus(appointment.id, 'on_the_way')}
                        className="btn-primary flex-1 min-w-[120px]"
                      >
                        أنا في الطريق
                      </button>
                      <button
                        onClick={() => {
                          setSelectedAppointment(appointment);
                          setShowDelayModal(true);
                        }}
                        className="btn-secondary flex-1 min-w-[100px]"
                      >
                        سأتأخر
                      </button>
                      <button
                        onClick={() => shareLocation(appointment.id)}
                        disabled={locationLoading === appointment.id}
                        className={`flex items-center gap-1.5 px-4 py-2 rounded-lg transition text-sm font-medium ${
                          isLocShared
                            ? 'bg-green-500/20 text-green-400'
                            : 'bg-white/10 text-white/70 hover:bg-white/20'
                        }`}
                      >
                        {locationLoading === appointment.id ? (
                          <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                        ) : isLocShared ? (
                          <CheckCircle size={16} />
                        ) : (
                          <Navigation size={16} />
                        )}
                        {isLocShared ? 'تم المشاركة' : 'مشاركة الموقع'}
                      </button>
                      <button
                        onClick={() => cancelAppointment(appointment.id)}
                        className="px-4 py-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 text-sm"
                      >
                        إلغاء
                      </button>
                    </div>
                  )}

                  {appointment.status === 'on_the_way' && (
                    <div className="flex gap-2 pt-4 border-t border-white/10">
                      <button
                        onClick={() => updateStatus(appointment.id, 'arrived')}
                        className="btn-primary flex-1"
                      >
                        وصلت
                      </button>
                      <button
                        onClick={() => shareLocation(appointment.id)}
                        disabled={locationLoading === appointment.id}
                        className={`flex items-center gap-1.5 px-4 py-2 rounded-lg transition text-sm font-medium ${
                          isLocShared
                            ? 'bg-green-500/20 text-green-400'
                            : 'bg-white/10 text-white/70 hover:bg-white/20'
                        }`}
                      >
                        {locationLoading === appointment.id ? (
                          <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                        ) : isLocShared ? (
                          <CheckCircle size={16} />
                        ) : (
                          <Navigation size={16} />
                        )}
                        {isLocShared ? 'تم' : 'موقعي'}
                      </button>
                    </div>
                  )}

                  {appointment.status === 'completed' && (
                    <button
                      onClick={() => {
                        setRatingAppointment(appointment);
                        setShowRating(true);
                      }}
                      className="btn-secondary w-full mt-4 flex items-center justify-center gap-2"
                    >
                      <Star size={18} />
                      تقييم الطبيب
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {showDelayModal && selectedAppointment && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4" onClick={() => setShowDelayModal(false)}>
          <div className="card max-w-md w-full" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white">كم دقيقة ستتأخر؟</h3>
              <button onClick={() => setShowDelayModal(false)}>
                <X className="text-white/60 hover:text-white" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[15, 30, 45, 60].map((minutes) => (
                <button
                  key={minutes}
                  onClick={() => updateStatus(selectedAppointment.id, 'delayed', minutes)}
                  className="btn-secondary py-4"
                >
                  {minutes} دقيقة
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {showRating && ratingAppointment && (
        <RatingModal
          doctorName={ratingAppointment.doctor_profiles?.users?.name || 'الطبيب'}
          onSubmit={handleRatingSubmit}
          onClose={() => { setShowRating(false); setRatingAppointment(null); }}
        />
      )}
    </PatientLayout>
  );
};
