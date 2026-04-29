import { supabase } from '../lib/supabase';

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  body: string;
  type: 'appointment' | 'message' | 'payment' | 'system';
  is_read: boolean;
  created_at: string;
  action_url?: string;
}

export const createNotification = async (
  userId: string,
  title: string,
  body: string,
  type: Notification['type'] = 'system',
  action_url?: string
): Promise<boolean> => {
  try {
    const { error } = await supabase.from('notifications').insert({
      user_id: userId,
      title,
      body,
      type,
      is_read: false,
      action_url,
    });
    return !error;
  } catch {
    return false;
  }
};

export const markAsRead = async (notificationId: string): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('id', notificationId);
    return !error;
  } catch {
    return false;
  }
};

export const markAllAsRead = async (userId: string): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('user_id', userId)
      .eq('is_read', false);
    return !error;
  } catch {
    return false;
  }
};

export const getUnreadCount = async (userId: string): Promise<number> => {
  try {
    const { count } = await supabase
      .from('notifications')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('is_read', false);
    return count || 0;
  } catch {
    return 0;
  }
};

export const notifyAppointmentBooked = async (
  patientId: string,
  doctorName: string,
  date: string,
  time: string
) => {
  return createNotification(
    patientId,
    'تم حجز موعدك',
    `تم تأكيد موعدك مع ${doctorName} بتاريخ ${date} الساعة ${time}`,
    'appointment',
    '/patient/appointments'
  );
};

export const notifyAppointmentConfirmed = async (
  patientId: string,
  doctorName: string,
  date: string
) => {
  return createNotification(
    patientId,
    'تأكيد الموعد',
    `تم تأكيد موعدك مع ${doctorName} بتاريخ ${date}`,
    'appointment',
    '/patient/appointments'
  );
};

export const notifyAppointmentCancelled = async (
  patientId: string,
  doctorName: string,
  reason?: string
) => {
  return createNotification(
    patientId,
    'تم إلغاء الموعد',
    `تم إلغاء موعدك مع ${doctorName}${reason ? ` - السبب: ${reason}` : ''}`,
    'appointment',
    '/patient/appointments'
  );
};

export const notifyAppointmentReminder = async (
  patientId: string,
  doctorName: string,
  date: string
) => {
  return createNotification(
    patientId,
    'تذكير بموعدك',
    `لديك موعد مع ${doctorName} غداً بتاريخ ${date}`,
    'appointment',
    '/patient/appointments'
  );
};

export const notifyNewAppointment = async (
  doctorId: string,
  patientName: string,
  date: string,
  time: string
) => {
  return createNotification(
    doctorId,
    'حجز موعد جديد',
    `قام ${patientName} بحجز موعد بتاريخ ${date} الساعة ${time}`,
    'appointment',
    '/doctor/today'
  );
};

export const notifyPrescriptionReady = async (
  patientId: string,
  doctorName: string
) => {
  return createNotification(
    patientId,
    'وصفة طبية جديدة',
    `قام ${doctorName} بإصدار وصفة طبية جديدة لك`,
    'system',
    '/patient/prescriptions'
  );
};

export const notifyPaymentReceived = async (
  doctorId: string,
  amount: number,
  patientName: string
) => {
  return createNotification(
    doctorId,
    'تم استلام دفعة',
    `تم استلام دفعة بقيمة ${amount} ج.م من ${patientName}`,
    'payment',
    '/doctor/wallet'
  );
};

export const notifyPaymentSuccessful = async (
  patientId: string,
  amount: number,
  doctorName: string
) => {
  return createNotification(
    patientId,
    'تم الدفع بنجاح',
    `تم دفع ${amount} ج.م لـ ${doctorName} بنجاح`,
    'payment',
    '/patient/payments'
  );
};

export const notifyNewMessage = async (
  recipientId: string,
  senderName: string
) => {
  return createNotification(
    recipientId,
    'رسالة جديدة',
    `لديك رسالة جديدة من ${senderName}`,
    'message',
    '/messages'
  );
};

export const notifyWalletDeposit = async (
  userId: string,
  amount: number
) => {
  return createNotification(
    userId,
    'تم إيداع رصيد',
    `تم إضافة ${amount.toLocaleString('ar-EG')} ج.م إلى محفظتك`,
    'payment',
    '/patient/wallet'
  );
};

export const notifyRegistrationApproved = async (userId: string, entityName: string) => {
  return createNotification(
    userId,
    'تمت الموافقة على طلبك',
    `تمت الموافقة على تسجيل ${entityName} في المنصة. يمكنك الآن البدء في الاستخدام.`,
    'system'
  );
};

export const notifyRegistrationRejected = async (userId: string, entityName: string, reason?: string) => {
  return createNotification(
    userId,
    'تم رفض طلبك',
    `تم رفض طلب تسجيل ${entityName}${reason ? `. السبب: ${reason}` : ''}`,
    'system'
  );
};

export const notifyWithdrawalProcessed = async (userId: string, amount: number) => {
  return createNotification(
    userId,
    'تمت معالجة طلب السحب',
    `تمت معالجة طلب سحب ${amount.toLocaleString('ar-EG')} ج.م`,
    'payment',
    '/doctor/wallet'
  );
};
