import React, { useState, useEffect } from 'react';
import { DoctorLayout } from '../../components/DoctorLayout';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { Image as ImageIcon, CheckCircle, X } from 'lucide-react';

export const PaymentRequests: React.FC = () => {
  const { user } = useAuth();
  const [requests, setRequests] = useState<any[]>([]);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPaymentRequests();
  }, [user]);

  const fetchPaymentRequests = async () => {
    if (!user) return;

    try {
      const { data: doctorData } = await supabase
        .from('doctor_profiles')
        .select('id')
        .eq('user_id', user.id)
        .single();

      if (doctorData) {
        const { data: requestsData } = await supabase
          .from('appointments')
          .select('*, users(name)')
          .eq('doctor_id', doctorData.id)
          .eq('payment_status', 'pending')
          .not('payment_receipt_url', 'is', null)
          .order('created_at', { ascending: false });

        setRequests(requestsData || []);
      }
    } catch (error) {
      console.error('Error fetching payment requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmPayment = async (appointmentId: string, amount: number) => {
    try {
      const { data: doctorProfile } = await supabase
        .from('doctor_profiles')
        .select('wallet_balance')
        .eq('user_id', user?.id)
        .maybeSingle();

      const currentBalance = Number(doctorProfile?.wallet_balance || 0);
      const newBalance = currentBalance + Number(amount);

      await supabase
        .from('doctor_profiles')
        .update({ wallet_balance: newBalance })
        .eq('user_id', user?.id);

      const { error } = await supabase
        .from('appointments')
        .update({
          payment_status: 'confirmed',
          status: 'confirmed'
        })
        .eq('id', appointmentId);

      if (!error) {
        fetchPaymentRequests();
        alert('تم تأكيد الدفع وإضافة المبلغ للمحفظة');
      }
    } catch (error) {
      console.error('Error confirming payment:', error);
    }
  };

  const handleRejectPayment = async (appointmentId: string) => {
    try {
      const { error } = await supabase
        .from('appointments')
        .update({ payment_status: 'rejected' })
        .eq('id', appointmentId);

      if (!error) {
        fetchPaymentRequests();
      }
    } catch (error) {
      console.error('Error rejecting payment:', error);
    }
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
          <h2 className="text-3xl font-bold text-white mb-2">طلبات تأكيد الدفع</h2>
          <p className="text-white/60">مراجعة وتأكيد إيصالات الدفع من المرضى</p>
        </div>

        <div className="card p-6">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-right py-4 px-4 text-sm font-medium text-white/60">اسم المريض</th>
                  <th className="text-right py-4 px-4 text-sm font-medium text-white/60">المبلغ</th>
                  <th className="text-right py-4 px-4 text-sm font-medium text-white/60">إيصال الدفع</th>
                  <th className="text-right py-4 px-4 text-sm font-medium text-white/60">التاريخ</th>
                  <th className="text-right py-4 px-4 text-sm font-medium text-white/60">الإجراءات</th>
                </tr>
              </thead>
              <tbody>
                {requests.length > 0 ? (
                  requests.map((request, index) => (
                    <tr key={index} className="border-b border-white/5 hover:bg-white/5">
                      <td className="py-4 px-4 text-white">{request.users?.name || 'مريض'}</td>
                      <td className="py-4 px-4 text-white">{request.total_amount} ج.م</td>
                      <td className="py-4 px-4">
                        {request.payment_receipt_url ? (
                          <button
                            onClick={() => setSelectedImage(request.payment_receipt_url)}
                            className="flex items-center gap-2 text-[#00d2ff] hover:underline"
                          >
                            <ImageIcon size={16} />
                            عرض الإيصال
                          </button>
                        ) : (
                          <span className="text-white/40">لا يوجد</span>
                        )}
                      </td>
                      <td className="py-4 px-4 text-white/60">
                        {new Date(request.created_at).toLocaleDateString('ar-EG')}
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleConfirmPayment(request.id, request.total_amount)}
                            className="px-4 py-2 bg-green-500/20 text-green-400 rounded-lg hover:bg-green-500/30 transition flex items-center gap-2 text-sm"
                          >
                            <CheckCircle size={16} />
                            تأكيد
                          </button>
                          <button
                            onClick={() => handleRejectPayment(request.id)}
                            className="px-4 py-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition flex items-center gap-2 text-sm"
                          >
                            <X size={16} />
                            رفض
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-white/40">
                      لا توجد طلبات دفع منتظرة
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {selectedImage && (
        <div
          className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
          onClick={() => setSelectedImage(null)}
        >
          <div className="max-w-4xl max-h-full relative">
            <button
              onClick={() => setSelectedImage(null)}
              className="absolute top-4 right-4 w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white"
            >
              <X size={24} />
            </button>
            <img
              src={selectedImage}
              alt="إيصال الدفع"
              className="max-w-full max-h-[90vh] object-contain rounded-lg"
            />
          </div>
        </div>
      )}
    </DoctorLayout>
  );
};
