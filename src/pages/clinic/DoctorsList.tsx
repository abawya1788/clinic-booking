import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ClinicLayout } from '../../components/ClinicLayout';
import { UserPlus } from 'lucide-react';

export const DoctorsList: React.FC = () => {
  const navigate = useNavigate();

  return (
    <ClinicLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold text-white mb-2">إدارة الأطباء</h2>
            <p className="text-white/60">قائمة الأطباء التابعين للعيادة</p>
          </div>
          <button
            onClick={() => navigate('/clinic/doctors/add')}
            className="btn-primary flex items-center gap-2"
          >
            <UserPlus size={20} />
            إضافة دكتور جديد
          </button>
        </div>

        <div className="card p-6">
          <div className="text-center py-12 text-white/40">
            جاري تطوير هذه الصفحة...
          </div>
        </div>
      </div>
    </ClinicLayout>
  );
};
