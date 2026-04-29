import React, { useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { X, Calendar, Clock, Upload, DollarSign, CheckCircle } from 'lucide-react';
import { AuthModal } from './AuthModal';
import { notifyAppointmentBooked, notifyNewAppointment } from '../services/notificationService';

interface BookingModalProps {
  doctorId: string;
  doctorName: string;
  specialty: string;
  consultationFee: number;
  walletNumber: string;
  onClose: () => void;
}

export const BookingModal: React.FC<BookingModalProps> = ({
  doctorId,
  doctorName,
  specialty,
  consultationFee,
  walletNumber,
  onClose,
}) => {
  const { user } = useAuth();
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [step, setStep] = useState<'datetime' | 'details' | 'payment' | 'success'>(
    user ? 'datetime' : 'datetime'
  );
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [reason, setReason] = useState('');
  const [paymentReceipt, setPaymentReceipt] = useState<File | null>(null);
  const [transactionId, setTransactionId] = useState('');
  const [loading, setLoading] = useState(false);

  const timeSlots = [
    '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
    '12:00', '12:30', '14:00', '14:30', '15:00', '15:30',
    '16:00', '16:30', '17:00', '17:30', '18:00', '18:30',
    '19:00', '19:30', '20:00', '20:30'
  ];

  const handleNext = () => {
    if (!user) {
      setShowAuthModal(true);
      return;
    }

    if (step === 'datetime' && selectedDate && selectedTime) {
      setStep('details');
    } else if (step === 'details' && reason) {
      setStep('payment');
    }
  };

  const handleBooking = async () => {
    if (!user || !paymentReceipt) return;

    setLoading(true);
    try {
      const fileExt = paymentReceipt.name.split('.').pop();
      const fileName = `${Math.random()}.${fileExt}`;
      const filePath = `receipts/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('appointments')
        .upload(filePath, paymentReceipt);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('appointments')
        .getPublicUrl(filePath);

      const { error: bookingError } = await supabase
        .from('appointments')
        .insert({
          patient_id: user.id,
          doctor_id: doctorId,
          appointment_date: selectedDate,
          appointment_time: selectedTime,
          reason: reason,
          status: 'pending',
          payment_status: 'pending',
          payment_receipt_url: publicUrl,
          transaction_id: transactionId,
          total_amount: consultationFee,
        });

      if (bookingError) throw bookingError;

      notifyAppointmentBooked(user.id, doctorName, selectedDate, selectedTime);

      const { data: doctorUser } = await supabase
        .from('doctor_profiles')
        .select('user_id, full_name')
        .eq('id', doctorId)
        .maybeSingle();

      if (doctorUser?.user_id) {
        const { data: patientProfile } = await supabase
          .from('users')
          .select('full_name')
          .eq('id', user.id)
          .maybeSingle();
        const patientName = patientProfile?.full_name || 'مريض';
        notifyNewAppointment(doctorUser.user_id, patientName, selectedDate, selectedTime);
      }

      setStep('success');
    } catch (error) {
      console.error('Error creating booking:', error);
      alert('حدث خطأ أثناء الحجز. حاول مرة أخرى.');
    } finally {
      setLoading(false);
    }
  };

  const getMinDate = () => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  };

  if (showAuthModal && !user) {
    return <AuthModal isOpen={true} onClose={() => setShowAuthModal(false)} />;
  }

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="card max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/10">
          <div>
            <h2 className="text-2xl font-bold text-white">حجز موعد</h2>
            <p className="text-white/60">د. {doctorName} - {specialty}</p>
          </div>
          <button onClick={onClose} className="text-white/60 hover:text-white">
            <X size={24} />
          </button>
        </div>

        {step === 'datetime' && (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-white mb-2 flex items-center gap-2">
                <Calendar size={18} className="text-[#00d2ff]" />
                اختر التاريخ
              </label>
              <input
                type="date"
                min={getMinDate()}
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:ring-2 focus:ring-[#00d2ff]"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-white mb-2 flex items-center gap-2">
                <Clock size={18} className="text-[#00d2ff]" />
                اختر الوقت
              </label>
              <div className="grid grid-cols-4 gap-2">
                {timeSlots.map((time) => (
                  <button
                    key={time}
                    onClick={() => setSelectedTime(time)}
                    className={`py-2 rounded-lg text-sm transition ${
                      selectedTime === time
                        ? 'bg-[#00d2ff] text-white'
                        : 'bg-white/5 text-white/70 hover:bg-white/10'
                    }`}
                  >
                    {time}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleNext}
              disabled={!selectedDate || !selectedTime}
              className="btn-primary w-full disabled:opacity-50"
            >
              التالي
            </button>
          </div>
        )}

        {step === 'details' && (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-white mb-2">
                سبب الزيارة / الأعراض
              </label>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                rows={4}
                placeholder="اكتب السبب أو الأعراض..."
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder:text-white/40 focus:ring-2 focus:ring-[#00d2ff]"
              />
            </div>

            <div className="card p-4 bg-white/5">
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-white/60">التاريخ:</span>
                  <span className="text-white">{selectedDate}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/60">الوقت:</span>
                  <span className="text-white">{selectedTime}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/60">سعر الكشف:</span>
                  <span className="text-white font-bold">{consultationFee} ج.م</span>
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <button onClick={() => setStep('datetime')} className="btn-secondary flex-1">
                رجوع
              </button>
              <button onClick={handleNext} disabled={!reason} className="btn-primary flex-1 disabled:opacity-50">
                التالي
              </button>
            </div>
          </div>
        )}

        {step === 'payment' && (
          <div className="space-y-6">
            <div className="card p-6 bg-white/5">
              <div className="flex items-center gap-3 mb-4">
                <DollarSign size={24} className="text-[#00d2ff]" />
                <h3 className="text-lg font-bold text-white">طريقة الدفع</h3>
              </div>
              <p className="text-white/70 mb-4">حول المبلغ إلى محفظة الدكتور:</p>
              <div className="p-4 bg-white/10 rounded-lg mb-4">
                <div className="text-center">
                  <div className="text-sm text-white/60 mb-1">رقم المحفظة (فودافون كاش)</div>
                  <div className="text-2xl font-bold text-white mb-2">{walletNumber || '01xxxxxxxxx'}</div>
                  <div className="text-lg text-[#00d2ff] font-bold">{consultationFee} ج.م</div>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-white mb-2">
                رقم العملية
              </label>
              <input
                type="text"
                value={transactionId}
                onChange={(e) => setTransactionId(e.target.value)}
                placeholder="أدخل رقم العملية..."
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder:text-white/40 focus:ring-2 focus:ring-[#00d2ff]"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-white mb-2 flex items-center gap-2">
                <Upload size={18} className="text-[#00d2ff]" />
                صورة إيصال الدفع
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setPaymentReceipt(e.target.files?.[0] || null)}
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:ring-2 focus:ring-[#00d2ff]"
              />
              {paymentReceipt && (
                <p className="text-sm text-white/60 mt-2">تم اختيار: {paymentReceipt.name}</p>
              )}
            </div>

            <div className="flex gap-3">
              <button onClick={() => setStep('details')} className="btn-secondary flex-1">
                رجوع
              </button>
              <button
                onClick={handleBooking}
                disabled={!paymentReceipt || loading}
                className="btn-primary flex-1 disabled:opacity-50"
              >
                {loading ? 'جاري الحجز...' : 'تأكيد الحجز'}
              </button>
            </div>
          </div>
        )}

        {step === 'success' && (
          <div className="text-center py-8">
            <div className="w-20 h-20 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-4">
              <CheckCircle size={40} className="text-green-400" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-2">تم إرسال طلب الحجز</h3>
            <p className="text-white/70 mb-6">
              تم إرسال طلب حجزك بنجاح. سيتم تأكيد الموعد من قبل الدكتور بعد مراجعة الدفع.
            </p>
            <button onClick={onClose} className="btn-primary">
              إغلاق
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
