import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { DoctorLayout } from '../../components/DoctorLayout';
import { supabase } from '../../lib/supabase';
import { User, Phone, Calendar, Activity, FileText, Image as ImageIcon } from 'lucide-react';

export const PatientRecord: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [patient, setPatient] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'history' | 'investigations' | 'prescriptions'>('history');
  const [medicalHistory, setMedicalHistory] = useState<any[]>([]);
  const [investigations, _setInvestigations] = useState<any[]>([]);
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      fetchPatientData();
    }
  }, [id]);

  const fetchPatientData = async () => {
    try {
      const { data: patientData } = await supabase
        .from('users')
        .select('*, patient_profiles(*)')
        .eq('id', id)
        .single();

      if (patientData) {
        setPatient(patientData);

        const { data: historyData } = await supabase
          .from('medical_records')
          .select('*')
          .eq('patient_id', id)
          .order('created_at', { ascending: false });

        const { data: prescriptionsData } = await supabase
          .from('prescriptions')
          .select('*')
          .eq('patient_id', id)
          .order('created_at', { ascending: false });

        setMedicalHistory(historyData || []);
        setPrescriptions(prescriptionsData || []);
      }
    } catch (error) {
      console.error('Error fetching patient data:', error);
    } finally {
      setLoading(false);
    }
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
    return age;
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

  if (!patient) {
    return (
      <DoctorLayout>
        <div className="card p-12 text-center">
          <p className="text-white/40 text-lg">لم يتم العثور على بيانات المريض</p>
        </div>
      </DoctorLayout>
    );
  }

  return (
    <DoctorLayout>
      <div className="space-y-6">
        <div className="card p-6">
          <div className="flex items-start gap-6">
            <div className="w-24 h-24 rounded-full gradient-primary flex items-center justify-center">
              <User size={48} className="text-white" />
            </div>
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-white mb-4">{patient.name}</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex items-center gap-2 text-white/70">
                  <Calendar size={18} className="text-[#00d2ff]" />
                  <span>العمر: {calculateAge(patient.date_of_birth)} سنة</span>
                </div>
                <div className="flex items-center gap-2 text-white/70">
                  <Phone size={18} className="text-[#00d2ff]" />
                  <span>{patient.phone}</span>
                </div>
                <div className="flex items-center gap-2 text-white/70">
                  <Activity size={18} className="text-[#00d2ff]" />
                  <span>الأمراض المزمنة: {patient.patient_profiles?.chronic_diseases || 'لا يوجد'}</span>
                </div>
              </div>
            </div>
            <button className="btn-primary">
              بدء كشف جديد
            </button>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex gap-4 mb-6 border-b border-white/10">
            <button
              onClick={() => setActiveTab('history')}
              className={`pb-3 px-4 font-medium transition ${
                activeTab === 'history'
                  ? 'text-[#00d2ff] border-b-2 border-[#00d2ff]'
                  : 'text-white/60 hover:text-white'
              }`}
            >
              التاريخ المرضي
            </button>
            <button
              onClick={() => setActiveTab('investigations')}
              className={`pb-3 px-4 font-medium transition ${
                activeTab === 'investigations'
                  ? 'text-[#00d2ff] border-b-2 border-[#00d2ff]'
                  : 'text-white/60 hover:text-white'
              }`}
            >
              الفحوصات
            </button>
            <button
              onClick={() => setActiveTab('prescriptions')}
              className={`pb-3 px-4 font-medium transition ${
                activeTab === 'prescriptions'
                  ? 'text-[#00d2ff] border-b-2 border-[#00d2ff]'
                  : 'text-white/60 hover:text-white'
              }`}
            >
              الروشتات
            </button>
          </div>

          {activeTab === 'history' && (
            <div className="space-y-4">
              {medicalHistory.length > 0 ? (
                medicalHistory.map((record, index) => (
                  <div key={index} className="p-4 bg-white/5 rounded-lg">
                    <div className="flex items-center justify-between mb-3">
                      <div className="text-sm text-white/60">
                        {new Date(record.created_at).toLocaleDateString('ar-EG')}
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div>
                        <span className="text-sm text-white/60">التشخيص: </span>
                        <span className="text-white">{record.diagnosis}</span>
                      </div>
                      <div>
                        <span className="text-sm text-white/60">العلاج: </span>
                        <span className="text-white">{record.treatment}</span>
                      </div>
                      {record.notes && (
                        <div>
                          <span className="text-sm text-white/60">ملاحظات: </span>
                          <span className="text-white">{record.notes}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-12 text-white/40">لا يوجد تاريخ مرضي بعد</div>
              )}
            </div>
          )}

          {activeTab === 'investigations' && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {investigations.length > 0 ? (
                investigations.map((_inv, index) => (
                  <div key={index} className="aspect-square bg-white/5 rounded-lg flex items-center justify-center cursor-pointer hover:bg-white/10 transition">
                    <ImageIcon size={48} className="text-white/40" />
                  </div>
                ))
              ) : (
                <div className="col-span-4 text-center py-12 text-white/40">لا توجد فحوصات مرفوعة</div>
              )}
            </div>
          )}

          {activeTab === 'prescriptions' && (
            <div className="space-y-4">
              {prescriptions.length > 0 ? (
                prescriptions.map((prescription, index) => (
                  <div key={index} className="p-4 bg-white/5 rounded-lg flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <FileText size={20} className="text-[#00d2ff]" />
                        <span className="font-bold text-white">روشتة #{prescription.id.slice(0, 8)}</span>
                      </div>
                      <div className="text-sm text-white/60">
                        {new Date(prescription.created_at).toLocaleDateString('ar-EG')}
                      </div>
                    </div>
                    <button className="btn-secondary text-sm">
                      عرض
                    </button>
                  </div>
                ))
              ) : (
                <div className="text-center py-12 text-white/40">لا توجد روشتات بعد</div>
              )}
            </div>
          )}
        </div>
      </div>
    </DoctorLayout>
  );
};
