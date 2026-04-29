import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { DoctorLayout } from '../../components/DoctorLayout';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { Clock, CheckCircle, AlertCircle, Users, MapPin, Navigation } from 'lucide-react';

export const TodayAppointments: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTodayAppointments();
  }, [user]);

  const fetchTodayAppointments = async () => {
    if (!user) return;

    try {
      const { data: doctorData } = await supabase
        .from('doctor_profiles')
        .select('id')
        .eq('user_id', user.id)
        .single();

      if (doctorData) {
        const today = new Date().toISOString().split('T')[0];
        const { data: appointmentsData } = await supabase
          .from('appointments')
          .select('*, users(name, phone, date_of_birth), patient_status')
          .eq('doctor_id', doctorData.id)
          .eq('appointment_date', today)
          .order('appointment_time');

        setAppointments(appointmentsData || []);
      }
    } catch (error) {
      console.error('Error fetching appointments:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const statuses: any = {
      pending: { label: 'قيد الانتظار', color: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30', icon: Clock },
      on_the_way: { label: 'في الطريق', color: 'bg-blue-500/20 text-blue-400 border-blue-500/30', icon: Clock },
      arrived: { label: 'وصل', color: 'bg-green-500/20 text-green-400 border-green-500/30', icon: CheckCircle },
      delayed: { label: 'متأخر', color: 'bg-orange-500/20 text-orange-400 border-orange-500/30', icon: AlertCircle },
      completed: { label: 'تم الكشف', color: 'bg-gray-500/20 text-gray-400 border-gray-500/30', icon: CheckCircle },
    };
    return statuses[status] || statuses.pending;
  };

  const calculateAge = (birthDate: string) => {
    if (!birthDate) return '';
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return `${age} سنة`;
  };

  if (loading) {
    return (
      <DoctorLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-[#00d2ff] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-white/60">جاري التحميل...</p>
          </div>
        </div>
      </DoctorLayout>
    );
  }

  return (
    <DoctorLayout>
      <div className="space-y-6">
        <div>
          <h2 className="text-3xl font-bold text-white mb-2">مواعيد اليوم</h2>
          <p className="text-white/60">قائمة المرضى المحجوزين اليوم</p>
        </div>

        <div className="grid grid-cols-1 gap-4">
          {appointments.length > 0 ? (
            appointments.map((appointment, index) => {
              const status = getStatusBadge(appointment.patient_status || 'pending');
              const StatusIcon = status.icon;
              const age = calculateAge(appointment.users?.date_of_birth);

              return (
                <div
                  key={index}
                  onClick={() => navigate(`/doctor/patients/${appointment.patient_id}/record`)}
                  className="card p-6 hover:ring-2 hover:ring-[#00d2ff] cursor-pointer transition"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 rounded-full gradient-primary flex items-center justify-center">
                        <Users size={28} className="text-white" />
                      </div>
                      <div>
                        <div className="text-xl font-bold text-white mb-1">
                          {appointment.users?.name || 'مريض'}
                        </div>
                        <div className="flex items-center gap-4 text-sm text-white/60">
                          <span>{appointment.users?.phone || ''}</span>
                          {age && <span>{age}</span>}
                          <span>الموعد: {appointment.appointment_time}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-3">
                      <span className={`px-4 py-2 text-sm rounded-lg border flex items-center gap-2 ${status.color}`}>
                        <StatusIcon size={16} />
                        {status.label}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            const stored = localStorage.getItem(`patient_location_${appointment.id}`);
                            if (stored) {
                              const loc = JSON.parse(stored);
                              window.open(`https://www.google.com/maps?q=${loc.lat},${loc.lng}`, '_blank');
                            } else {
                              alert('لم يشارك المريض موقعه بعد');
                            }
                          }}
                          className="flex items-center gap-1.5 px-3 py-2 bg-white/10 hover:bg-white/20 text-white/70 rounded-lg transition text-sm"
                          title="عرض موقع المريض"
                        >
                          <Navigation size={14} />
                          الموقع
                        </button>
                        <button className="btn-primary text-sm">
                          بدء الكشف
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="card p-12 text-center">
              <Users className="w-20 h-20 text-white/20 mx-auto mb-4" />
              <p className="text-white/40 text-lg">لا توجد مواعيد اليوم</p>
            </div>
          )}
        </div>
      </div>
    </DoctorLayout>
  );
};
