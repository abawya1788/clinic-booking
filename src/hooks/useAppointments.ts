import { useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';

export interface CreateAppointmentData {
  patientId: string;
  doctorId: string;
  clinicId: string;
  appointmentDate: string;
  appointmentTime: string;
  diseaseType: string;
  fee: number;
}

export const useAppointments = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createAppointment = useCallback(async (data: CreateAppointmentData) => {
    setLoading(true);
    setError(null);

    try {
      const { data: appointment, error: insertError } = await supabase
        .from('appointments')
        .insert({
          patient_id: data.patientId,
          doctor_id: data.doctorId,
          clinic_id: data.clinicId,
          appointment_date: data.appointmentDate,
          appointment_time: data.appointmentTime,
          disease_type: data.diseaseType,
          fee: data.fee,
          payment_status: 'unpaid',
          status: 'pending',
        })
        .select()
        .single();

      if (insertError) throw insertError;

      return { success: true, appointment };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'حدث خطأ أثناء إنشاء الموعد';
      setError(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  }, []);

  const updateAppointmentStatus = useCallback(async (appointmentId: string, status: string) => {
    setLoading(true);
    setError(null);

    try {
      const { error: updateError } = await supabase
        .from('appointments')
        .update({ status })
        .eq('id', appointmentId);

      if (updateError) throw updateError;

      return { success: true };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'حدث خطأ أثناء تحديث الموعد';
      setError(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  }, []);

  const cancelAppointment = useCallback(async (appointmentId: string, reason?: string) => {
    setLoading(true);
    setError(null);

    try {
      const { error: updateError } = await supabase
        .from('appointments')
        .update({
          status: 'cancelled',
          cancellation_reason: reason || '',
          payment_status: 'refunded',
        })
        .eq('id', appointmentId);

      if (updateError) throw updateError;

      return { success: true };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'حدث خطأ أثناء إلغاء الموعد';
      setError(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    error,
    createAppointment,
    updateAppointmentStatus,
    cancelAppointment,
  };
};
