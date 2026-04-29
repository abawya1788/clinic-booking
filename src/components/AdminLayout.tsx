import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  LayoutDashboard, Building2, UserCog, Pill, FlaskConical,
  Factory, CreditCard, Wallet, BarChart3, Settings,
  Menu, X, LogOut, Bell, User, ChevronRight, MessageSquare,
  CheckSquare, Shield, Activity, Send, ShieldCheck
} from 'lucide-react';

interface AdminLayoutProps {
  children: React.ReactNode;
}

const menuItems = [
  { icon: LayoutDashboard, label: 'لوحة التحكم', path: '/admin' },
  { icon: Building2, label: 'العيادات', path: '/admin/clinics' },
  { icon: UserCog, label: 'الأطباء', path: '/admin/doctors' },
  { icon: Pill, label: 'الصيدليات', path: '/admin/pharmacies' },
  { icon: FlaskConical, label: 'المختبرات', path: '/admin/laboratories' },
  { icon: Factory, label: 'شركات الأدوية', path: '/admin/pharma' },
  { icon: CheckSquare, label: 'طلبات الموافقة', path: '/admin/approvals' },
  { icon: CreditCard, label: 'الاشتراكات', path: '/admin/subscriptions' },
  { icon: Wallet, label: 'المحافظ', path: '/admin/wallets' },
  { icon: MessageSquare, label: 'مركز المحادثات', path: '/admin/messaging' },
  { icon: Activity, label: 'التقارير والتحليلات', path: '/admin/reports' },
  { icon: Activity, label: 'سجل النشاطات', path: '/admin/activity-log' },
  { icon: Shield, label: 'ميزات المنصة', path: '/admin/features' },
  { icon: Send, label: 'إدارة الدعوات', path: '/admin/invitations' },
  { icon: ShieldCheck, label: 'صلاحيات المستخدمين', path: '/admin/user-features' },
  { icon: Settings, label: 'الإعدادات', path: '/admin/settings' },
];

export const AdminLayout: React.FC<AdminLayoutProps> = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const initials = (user?.name ?? 'A')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleNavClick = (path: string) => {
    navigate(path);
    setSidebarOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#0a0a1a]" dir="rtl">
      <nav className="glass-effect sticky top-0 z-40 border-b border-white/10">
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="text-white hover:bg-white/10 p-2 rounded-lg transition"
              >
                <Menu size={22} />
              </button>
              <h1 className="text-xl font-bold text-white">لوحة تحكم المدير</h1>
            </div>
            <div className="flex items-center gap-3">
              <button className="relative text-white hover:bg-white/10 p-2 rounded-lg transition">
                <Bell size={20} />
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
              </button>
              <button
                onClick={() => navigate('/profile')}
                className="flex items-center gap-2.5 hover:bg-white/5 rounded-xl px-2 py-1.5 transition"
              >
                <div className="text-right hidden sm:block">
                  <div className="text-sm font-bold text-white leading-tight">{user?.name}</div>
                  <div className="text-xs text-white/50">مدير النظام</div>
                </div>
                {user?.profile_photo ? (
                  <img src={user.profile_photo} alt={user.name} className="w-9 h-9 rounded-full object-cover ring-2 ring-white/10" />
                ) : (
                  <div className="w-9 h-9 rounded-full gradient-primary flex items-center justify-center text-sm font-bold text-white">
                    {initials}
                  </div>
                )}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-30"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed right-0 top-16 h-[calc(100vh-4rem)] glass-effect border-l border-white/10 transition-transform duration-300 z-40 flex flex-col w-64 ${
          sidebarOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex-1 overflow-y-auto p-3 space-y-0.5 pt-4">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <button
                key={item.path}
                onClick={() => handleNavClick(item.path)}
                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-150 group ${
                  isActive
                    ? 'gradient-primary text-white shadow-lg shadow-[#00d2ff]/10'
                    : 'text-white/60 hover:bg-white/8 hover:text-white'
                }`}
              >
                <Icon size={18} className="flex-shrink-0" />
                <span className="text-sm font-medium">{item.label}</span>
                {isActive && <ChevronRight size={14} className="mr-auto opacity-50" />}
              </button>
            );
          })}
        </div>

        <div className="p-3 border-t border-white/8 space-y-0.5">
          <button
            onClick={() => handleNavClick('/profile')}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-150 ${
              location.pathname === '/profile'
                ? 'gradient-primary text-white'
                : 'text-white/60 hover:bg-white/8 hover:text-white'
            }`}
          >
            <User size={18} />
            <span className="text-sm font-medium">الملف الشخصي</span>
          </button>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-red-400 hover:bg-red-500/10 transition"
          >
            <LogOut size={18} />
            <span className="text-sm font-medium">تسجيل الخروج</span>
          </button>
        </div>
      </aside>

      <main className="flex-1">
        <div className="p-4 sm:p-6 lg:p-8">{children}</div>
      </main>
    </div>
  );
};
