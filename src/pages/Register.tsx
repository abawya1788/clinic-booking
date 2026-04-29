import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthModal } from '../components/AuthModal';
import { useAuth } from '../contexts/AuthContext';

export const Register: React.FC = () => {
  const [showModal, setShowModal] = useState(true);
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      const roleRoutes = {
        admin: '/admin/dashboard',
        clinic: '/clinic/dashboard',
        doctor: '/doctor/dashboard',
        patient: '/patient/dashboard',
      };
      navigate(roleRoutes[user.role]);
    }
  }, [user, navigate]);

  const handleClose = () => {
    setShowModal(false);
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-[#0a0a1a]">
      <AuthModal isOpen={showModal} onClose={handleClose} defaultTab="register" />
    </div>
  );
};
