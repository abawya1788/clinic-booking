import React, { useState, useEffect } from 'react';
import { PatientLayout } from '../../components/PatientLayout';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { FileText, Download } from 'lucide-react';

export const Prescriptions: React.FC = () => {
  const { user } = useAuth();
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPrescriptions();
  }, [user]);

  const fetchPrescriptions = async () => {
    if (!user) return;

    try {
      const { data } = await supabase
        .from('prescriptions')
        .select(`
          *,
          doctor_profiles(users(name), specialty)
        `)
        .eq('patient_id', user.id)
        .order('created_at', { ascending: false });

      setPrescriptions(data || []);
    } catch (error) {
      console.error('Error fetching prescriptions:', error);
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
          <h2 className="text-3xl font-bold text-white mb-2">روشتاتي</h2>
          <p className="text-white/60">جميع الروشتات الطبية الخاصة بك</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {prescriptions.length === 0 ? (
            <div className="col-span-2 card p-12 text-center">
              <FileText className="w-20 h-20 text-white/20 mx-auto mb-4" />
              <p className="text-white/40">لا توجد روشتات بعد</p>
            </div>
          ) : (
            prescriptions.map((prescription, index) => (
              <div key={index} className="card p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 rounded-xl bg-[#00d2ff]/20 flex items-center justify-center">
                    <FileText size={24} className="text-[#00d2ff]" />
                  </div>
                  <div>
                    <div className="font-bold text-white">روشتة #{prescription.id.slice(0, 8)}</div>
                    <div className="text-sm text-white/60">
                      {new Date(prescription.created_at).toLocaleDateString('ar-EG')}
                    </div>
                  </div>
                </div>
                <div className="text-sm text-white/70 mb-4">
                  د. {prescription.doctor_profiles?.users?.name}
                </div>
                <div className="flex gap-2">
                  <button className="btn-primary flex-1 flex items-center justify-center gap-2">
                    <FileText size={18} />
                    عرض
                  </button>
                  <button className="btn-secondary flex items-center justify-center gap-2 px-4">
                    <Download size={18} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </PatientLayout>
  );
};
