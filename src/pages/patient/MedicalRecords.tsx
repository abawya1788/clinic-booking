import React, { useState, useEffect } from 'react';
import { PatientLayout } from '../../components/PatientLayout';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { Activity } from 'lucide-react';

export const MedicalRecords: React.FC = () => {
  const { user } = useAuth();
  const [records, setRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRecords();
  }, [user]);

  const fetchRecords = async () => {
    if (!user) return;

    try {
      const { data } = await supabase
        .from('medical_records')
        .select(`
          *,
          doctor_profiles(users(name), specialty)
        `)
        .eq('patient_id', user.id)
        .order('created_at', { ascending: false });

      setRecords(data || []);
    } catch (error) {
      console.error('Error fetching records:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <PatientLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="w-16 h-16 border-4 border-[#00d2ff] border-t-transparent rounded-full animate-spin"></div>
        </div>
      </PatientLayout>
    );
  }

  return (
    <PatientLayout>
      <div className="space-y-6">
        <div>
          <h2 className="text-3xl font-bold text-white mb-2">سجلاتي الطبية</h2>
          <p className="text-white/60">تاريخ زياراتك وتشخيصاتك الطبية</p>
        </div>

        <div className="space-y-4">
          {records.length === 0 ? (
            <div className="card p-12 text-center">
              <Activity className="w-20 h-20 text-white/20 mx-auto mb-4" />
              <p className="text-white/40">لا توجد سجلات طبية بعد</p>
            </div>
          ) : (
            records.map((record, index) => (
              <div key={index} className="card p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 rounded-xl bg-[#00d2ff]/20 flex items-center justify-center">
                    <Activity size={24} className="text-[#00d2ff]" />
                  </div>
                  <div>
                    <div className="font-bold text-white">
                      {new Date(record.created_at).toLocaleDateString('ar-EG')}
                    </div>
                    <div className="text-sm text-white/60">
                      د. {record.doctor_profiles?.users?.name} - {record.doctor_profiles?.specialty}
                    </div>
                  </div>
                </div>
                <div className="space-y-3 text-sm">
                  <div>
                    <span className="text-white/60">التشخيص: </span>
                    <span className="text-white">{record.diagnosis}</span>
                  </div>
                  <div>
                    <span className="text-white/60">العلاج: </span>
                    <span className="text-white">{record.treatment}</span>
                  </div>
                  {record.notes && (
                    <div>
                      <span className="text-white/60">ملاحظات: </span>
                      <span className="text-white">{record.notes}</span>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </PatientLayout>
  );
};
