import React, { useState } from 'react';
import { X, Mail, Lock, User, Phone, AlertCircle, CheckCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultTab?: 'login' | 'register';
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, defaultTab = 'login' }) => {
  const [activeTab, setActiveTab] = useState<'login' | 'register'>(defaultTab);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const [loginForm, setLoginForm] = useState({
    email: '',
    password: '',
  });

  const [registerForm, setRegisterForm] = useState({
    name: '',
    phone: '',
    email: '',
    password: '',
    role: 'patient' as 'admin' | 'clinic' | 'doctor' | 'patient',
  });

  if (!isOpen) return null;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    const result = await login(loginForm.email, loginForm.password);

    if (result.success) {
      setSuccess('تم تسجيل الدخول بنجاح');
      setTimeout(() => {
        onClose();
        navigate(result.redirectTo || '/dashboard');
      }, 800);
    } else {
      setError(result.error || 'حدث خطأ أثناء تسجيل الدخول');
    }

    setLoading(false);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    if (registerForm.password.length < 6) {
      setError('كلمة المرور يجب أن تكون 6 أحرف على الأقل');
      setLoading(false);
      return;
    }

    const result = await register(registerForm);

    if (result.success) {
      const isProfileNeeded = registerForm.role === 'doctor' || registerForm.role === 'clinic';
      setSuccess(isProfileNeeded ? 'تم إنشاء الحساب! سنوجهك لإكمال بياناتك...' : 'تم إنشاء الحساب بنجاح');
      setTimeout(() => {
        onClose();
        navigate(result.redirectTo || '/dashboard');
      }, 1000);
    } else {
      setError(result.error || 'حدث خطأ أثناء إنشاء الحساب');
    }

    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose}></div>

      <div className="relative card w-full max-w-md p-8 animate-fade-in">
        <button
          onClick={onClose}
          className="absolute top-4 left-4 text-white/60 hover:text-white transition"
        >
          <X size={24} />
        </button>

        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-white mb-2">مرحباً بك</h2>
          <p className="text-white/60">منصة العيادات الطبية</p>
        </div>

        <div className="flex gap-2 mb-8">
          <button
            onClick={() => setActiveTab('login')}
            className={`flex-1 py-3 rounded-xl font-bold transition ${
              activeTab === 'login'
                ? 'gradient-primary text-white'
                : 'bg-white/5 text-white/60 hover:bg-white/10'
            }`}
          >
            تسجيل الدخول
          </button>
          <button
            onClick={() => setActiveTab('register')}
            className={`flex-1 py-3 rounded-xl font-bold transition ${
              activeTab === 'register'
                ? 'gradient-primary text-white'
                : 'bg-white/5 text-white/60 hover:bg-white/10'
            }`}
          >
            حساب جديد
          </button>
        </div>

        {error && (
          <div className="mb-4 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3 animate-shake">
            <AlertCircle className="text-red-400" size={20} />
            <p className="text-red-400 text-sm">{error}</p>
          </div>
        )}

        {success && (
          <div className="mb-4 p-4 bg-green-500/10 border border-green-500/20 rounded-xl flex items-center gap-3 animate-fade-in">
            <CheckCircle className="text-green-400" size={20} />
            <p className="text-green-400 text-sm">{success}</p>
          </div>
        )}

        {activeTab === 'login' ? (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-white/80 mb-2 text-sm">البريد الإلكتروني</label>
              <div className="relative">
                <Mail className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40" size={20} />
                <input
                  type="email"
                  required
                  value={loginForm.email}
                  onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                  className="w-full pr-12"
                  placeholder="example@email.com"
                />
              </div>
            </div>

            <div>
              <label className="block text-white/80 mb-2 text-sm">كلمة المرور</label>
              <div className="relative">
                <Lock className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40" size={20} />
                <input
                  type="password"
                  required
                  value={loginForm.password}
                  onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                  className="w-full pr-12"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <div className="text-left">
              <button type="button" className="text-sm text-[#00d2ff] hover:underline">
                نسيت كلمة المرور؟
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'جاري تسجيل الدخول...' : 'تسجيل الدخول'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label className="block text-white/80 mb-2 text-sm">الاسم الكامل</label>
              <div className="relative">
                <User className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40" size={20} />
                <input
                  type="text"
                  required
                  value={registerForm.name}
                  onChange={(e) => setRegisterForm({ ...registerForm, name: e.target.value })}
                  className="w-full pr-12"
                  placeholder="أدخل اسمك الكامل"
                />
              </div>
            </div>

            <div>
              <label className="block text-white/80 mb-2 text-sm">رقم الهاتف</label>
              <div className="relative">
                <Phone className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40" size={20} />
                <input
                  type="tel"
                  value={registerForm.phone}
                  onChange={(e) => setRegisterForm({ ...registerForm, phone: e.target.value })}
                  className="w-full pr-12"
                  placeholder="01234567890"
                />
              </div>
            </div>

            <div>
              <label className="block text-white/80 mb-2 text-sm">البريد الإلكتروني</label>
              <div className="relative">
                <Mail className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40" size={20} />
                <input
                  type="email"
                  required
                  value={registerForm.email}
                  onChange={(e) => setRegisterForm({ ...registerForm, email: e.target.value })}
                  className="w-full pr-12"
                  placeholder="example@email.com"
                />
              </div>
            </div>

            <div>
              <label className="block text-white/80 mb-2 text-sm">كلمة المرور</label>
              <div className="relative">
                <Lock className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40" size={20} />
                <input
                  type="password"
                  required
                  value={registerForm.password}
                  onChange={(e) => setRegisterForm({ ...registerForm, password: e.target.value })}
                  className="w-full pr-12"
                  placeholder="••••••••"
                />
              </div>
              <p className="text-white/40 text-xs mt-1">6 أحرف على الأقل</p>
            </div>

            <div>
              <label className="block text-white/80 mb-2 text-sm">نوع الحساب</label>
              <select
                value={registerForm.role}
                onChange={(e) => setRegisterForm({ ...registerForm, role: e.target.value as any })}
                className="w-full"
              >
                <option value="patient">مريض</option>
                <option value="doctor">طبيب</option>
                <option value="clinic">عيادة / مركز طبي</option>
              </select>
              {(registerForm.role === 'doctor' || registerForm.role === 'clinic') && (
                <p className="text-[#00d2ff]/70 text-xs mt-1">
                  ستُحوَّل لإكمال بياناتك المهنية بعد إنشاء الحساب
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'جاري إنشاء الحساب...' : 'إنشاء حساب'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
