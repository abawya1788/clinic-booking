import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Navigate } from 'react-router-dom';
import { AdminDashboard } from './admin/AdminDashboard';
import { ClinicDashboard } from './clinic/ClinicDashboard';
import { DoctorDashboard } from './doctor/DoctorDashboard';
import { PatientDashboard } from './patient/PatientDashboard';

export const Dashboard: React.FC = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" dir="rtl">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  switch (user.role) {
    case 'admin':
      return <AdminDashboard />;
    case 'clinic':
      if (!user.registration_status || user.registration_status === 'pending_profile') return <Navigate to="/clinic/register" replace />;
      if (user.registration_status === 'pending_approval' || user.registration_status === 'rejected') return <Navigate to="/clinic/pending" replace />;
      return <ClinicDashboard />;
    case 'doctor':
      if (!user.registration_status || user.registration_status === 'pending_profile') return <Navigate to="/doctor/register" replace />;
      if (user.registration_status === 'pending_approval' || user.registration_status === 'rejected') return <Navigate to="/doctor/pending" replace />;
      return <DoctorDashboard />;
    case 'patient':
      return <PatientDashboard />;
    default:
      return <Navigate to="/login" replace />;
  }
};
