import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { Clock, CheckCircle, XCircle, AlertTriangle, LogOut, RefreshCw } from 'lucide-react';

interface ApprovalStatus {
  status: 'pending_approval' | 'approved' | 'rejected';
  rejectionReason?: string;
  submittedAt?: string;
  reviewedAt?: string;
  entityName?: string;
}

export const PendingApproval: React.FC = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [status, setStatus] = useState<ApprovalStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchStatus = async () => {
    if (!user) return;
    try {
      const { data: userData } = await supabase
        .from('users')
        .select('registration_status, role')
        .eq('id', user.id)
        .maybeSingle();

      if (userData?.registration_status === 'approved' || userData?.registration_status === 'complete') {
        const role = userData.role;
        if (role === 'doctor') navigate('/doctor', { replace: true });
        else if (role === 'clinic') navigate('/clinic', { replace: true });
        return;
      }

      if (userData?.role === 'doctor') {
        const { data: doc } = await supabase
          .from('doctor_profiles')
          .select('is_approved, rejection_reason, submitted_at, reviewed_at, name')
          .eq('user_id', user.id)
          .maybeSingle();

        setStatus({
          status: userData?.registration_status as any || 'pending_approval',
          rejectionReason: doc?.rejection_reason || '',
          submittedAt: doc?.submitted_at,
          reviewedAt: doc?.reviewed_at,
          entityName: doc?.name || '',
        });
      } else if (userData?.role === 'clinic') {
        const { data: clinic } = await supabase
          .from('clinic_profiles')
          .select('is_approved, rejection_reason, submitted_at, reviewed_at, name')
          .eq('user_id', user.id)
          .maybeSingle();

        setStatus({
          status: userData?.registration_status as any || 'pending_approval',
          rejectionReason: clinic?.rejection_reason || '',
          submittedAt: clinic?.submitted_at,
          reviewedAt: clinic?.reviewed_at,
          entityName: clinic?.name || '',
        });
      }
    } catch {
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { fetchStatus(); }, [user]);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchStatus();
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center" dir="rtl">
        <div className="w-10 h-10 border-4 border-[#00d2ff] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const isRejected = status?.status === 'rejected';

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4" dir="rtl">
      <div className="max-w-lg w-full">
        <div className="bg-white/5 border border-white/10 rounded-2xl p-8 text-center">
          {isRejected ? (
            <>
              <div className="w-20 h-20 rounded-full bg-red-500/10 flex items-center justify-center mx-auto mb-6">
                <XCircle size={40} className="text-red-400" />
              </div>
              <h2 className="text-white font-bold text-2xl mb-3">تم رفض طلبك</h2>
              <p className="text-white/50 mb-6">نأسف، لم يتم قبول طلب تسجيلك في الوقت الحالي.</p>

              {status?.rejectionReason && (
                <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-right mb-6">
                  <div className="flex items-center gap-2 mb-2">
                    <AlertTriangle size={16} className="text-red-400" />
                    <span className="text-red-400 font-medium text-sm">سبب الرفض</span>
                  </div>
                  <p className="text-white/70 text-sm">{status.rejectionReason}</p>
                </div>
              )}

              <p className="text-white/40 text-sm mb-6">يمكنك تعديل بياناتك وإعادة التقديم، أو التواصل مع الدعم.</p>

              <div className="flex gap-3">
                <button
                  onClick={() => navigate(user?.user_metadata?.role === 'doctor' ? '/doctor/register' : '/clinic/register')}
                  className="flex-1 py-3 rounded-xl text-white font-medium"
                  style={{ background: 'linear-gradient(135deg,#00d2ff,#0072ff)' }}
                >
                  إعادة التقديم
                </button>
                <button onClick={handleSignOut} className="px-4 py-3 rounded-xl border border-white/10 text-white/60 hover:text-white transition">
                  <LogOut size={18} />
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="relative w-20 h-20 mx-auto mb-6">
                <div className="w-20 h-20 rounded-full bg-[#00d2ff]/10 flex items-center justify-center">
                  <Clock size={36} className="text-[#00d2ff]" />
                </div>
                <div className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-amber-400 flex items-center justify-center">
                  <span className="text-xs font-bold text-white">!</span>
                </div>
              </div>

              <h2 className="text-white font-bold text-2xl mb-3">طلبك قيد المراجعة</h2>
              {status?.entityName && (
                <p className="text-[#00d2ff] font-medium mb-2">{status.entityName}</p>
              )}
              <p className="text-white/50 mb-8">
                استلمنا بياناتك ومستنداتك بنجاح. يقوم فريقنا بمراجعتها والتحقق منها.
                ستصلك رسالة إشعار عند اتخاذ القرار.
              </p>

              <div className="space-y-3 mb-8 text-right">
                <TimelineItem
                  icon={<CheckCircle size={16} />}
                  label="تم إرسال الطلب"
                  date={status?.submittedAt ? new Date(status.submittedAt).toLocaleDateString('ar-EG') : 'اليوم'}
                  done
                />
                <TimelineItem
                  icon={<Clock size={16} />}
                  label="مراجعة المستندات"
                  sub="يجري الفريق مراجعة وثائقك"
                  active
                />
                <TimelineItem
                  icon={<CheckCircle size={16} />}
                  label="الموافقة وتفعيل الحساب"
                  sub="خلال 24-48 ساعة"
                />
              </div>

              <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-xl text-right mb-6">
                <p className="text-blue-300 text-sm">
                  إذا مرت 48 ساعة بدون رد، يرجى التواصل معنا عبر البريد الإلكتروني أو الواتساب.
                </p>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={handleRefresh}
                  disabled={refreshing}
                  className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border border-white/10 text-white/70 hover:text-white hover:border-white/20 transition"
                >
                  <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
                  تحديث الحالة
                </button>
                <button onClick={handleSignOut} className="px-4 py-3 rounded-xl border border-white/10 text-white/60 hover:text-white transition">
                  <LogOut size={18} />
                </button>
              </div>
            </>
          )}
        </div>

        <p className="text-center text-white/20 text-sm mt-4">
          للتواصل: support@platform.com
        </p>
      </div>
    </div>
  );
};

interface TimelineItemProps {
  icon: React.ReactNode;
  label: string;
  sub?: string;
  date?: string;
  done?: boolean;
  active?: boolean;
}

const TimelineItem: React.FC<TimelineItemProps> = ({ icon, label, sub, date, done, active }) => (
  <div className="flex items-start gap-3 p-3 rounded-xl bg-white/3">
    <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${
      done ? 'bg-green-500/20 text-green-400' :
      active ? 'bg-[#00d2ff]/20 text-[#00d2ff]' :
      'bg-white/5 text-white/20'
    }`}>
      {icon}
    </div>
    <div className="flex-1">
      <div className={`text-sm font-medium ${done ? 'text-white' : active ? 'text-white' : 'text-white/30'}`}>{label}</div>
      {sub && <div className="text-xs text-white/30 mt-0.5">{sub}</div>}
    </div>
    {date && <span className="text-xs text-white/30">{date}</span>}
  </div>
);
