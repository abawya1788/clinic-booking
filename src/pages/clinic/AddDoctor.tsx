import React from 'react';
import { ClinicLayout } from '../../components/ClinicLayout';

export const AddDoctor: React.FC = () => {
  return (
    <ClinicLayout>
      <div className="space-y-6">
        <div>
          <h2 className="text-3xl font-bold text-white mb-2">إضافة دكتور جديد</h2>
          <p className="text-white/60">أضف دكتور جديد للعيادة</p>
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
