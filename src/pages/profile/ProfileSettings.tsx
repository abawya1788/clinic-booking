import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { AdminLayout } from '../../components/AdminLayout';
import { PatientLayout } from '../../components/PatientLayout';
import { DoctorLayout } from '../../components/DoctorLayout';
import { ClinicLayout } from '../../components/ClinicLayout';
import {
  User,
  Mail,
  Phone,
  Lock,
  Camera,
  Save,
  Check,
  Eye,
  EyeOff,
  Bell,
  Shield,
  MapPin,
  Stethoscope,
  DollarSign,
} from 'lucide-react';

const inputCls =
  'w-full bg-white/5 border border-white/10 text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#00d2ff] focus:ring-2 focus:ring-[#00d2ff]/10 transition placeholder-white/30';
const labelCls = 'block text-xs font-medium text-white/60 mb-1.5';

const mockProfile = {
  id: '1',
  name: 'د. أحمد علي',
  email: 'ahmed@alnoor.com',
  phone: '0111111111',
  address: 'شارع السلام، القاهرة',
  specialty: 'قلب',
  consultationFee: 200,
  profilePhoto: 'https://randomuser.me/api/portraits/men/1.jpg',
  role: 'doctor',
};

const mockNotificationPreferences = {
  appointmentReminders: true,
  messageNotifications: true,
  prescriptionNotifications: true,
  offerNotifications: true,
};

type TabId = 'profile' | 'password' | 'notifications';

const TABS: { id: TabId; label: string; icon: React.ElementType }[] = [
  { id: 'profile', label: 'البيانات الشخصية', icon: User },
  { id: 'password', label: 'تغيير كلمة المرور', icon: Lock },
  { id: 'notifications', label: 'الإشعارات', icon: Bell },
];

interface FieldProps {
  label: string;
  children: React.ReactNode;
}

const Field: React.FC<FieldProps> = ({ label, children }) => (
  <div>
    <label className={labelCls}>{label}</label>
    {children}
  </div>
);

interface ToggleRowProps {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}

const ToggleRow: React.FC<ToggleRowProps> = ({ label, description, checked, onChange }) => (
  <div className="flex items-center justify-between py-3.5 border-b border-white/5 last:border-0">
    <div>
      <p className="text-sm font-medium text-white">{label}</p>
      {description && <p className="text-xs text-white/40 mt-0.5">{description}</p>}
    </div>
    <button
      onClick={() => onChange(!checked)}
      className={`relative w-11 h-6 rounded-full transition-colors duration-200 focus:outline-none ${
        checked ? 'bg-[#00d2ff]' : 'bg-white/15'
      }`}
    >
      <span
        className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all duration-200 ${
          checked ? 'right-0.5' : 'right-5'
        }`}
      />
    </button>
  </div>
);

interface SaveButtonProps {
  onSave: () => void;
  saved: boolean;
  disabled?: boolean;
}

const SaveButton: React.FC<SaveButtonProps> = ({ onSave, saved, disabled }) => (
  <button
    onClick={onSave}
    disabled={disabled || saved}
    className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed ${
      saved
        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
        : 'gradient-primary text-white hover:opacity-90 shadow-lg shadow-[#00d2ff]/10'
    }`}
  >
    {saved ? <Check size={15} /> : <Save size={15} />}
    {saved ? 'تم الحفظ' : 'حفظ التغييرات'}
  </button>
);

interface SectionHeaderProps {
  icon: React.ElementType;
  title: string;
  subtitle: string;
}

const SectionHeader: React.FC<SectionHeaderProps> = ({ icon: Icon, title, subtitle }) => (
  <div className="flex items-center gap-3 pb-4 border-b border-white/5">
    <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center flex-shrink-0">
      <Icon size={18} className="text-white" />
    </div>
    <div>
      <h3 className="font-bold text-white text-base">{title}</h3>
      <p className="text-white/40 text-xs mt-0.5">{subtitle}</p>
    </div>
  </div>
);

const ProfileSettingsContent: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<TabId>('profile');
  const [saved, setSaved] = useState(false);

  const [profile, setProfile] = useState({
    name: user?.name ?? mockProfile.name,
    email: user?.email ?? mockProfile.email,
    phone: user?.phone ?? mockProfile.phone,
    address: mockProfile.address,
    specialty: mockProfile.specialty,
    consultationFee: mockProfile.consultationFee,
  });

  const [passwords, setPasswords] = useState({ current: '', next: '', confirm: '' });
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNext, setShowNext] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [notifPrefs, setNotifPrefs] = useState(mockNotificationPreferences);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const roleLabel: Record<string, string> = {
    admin: 'مدير النظام',
    clinic: 'عيادة',
    doctor: 'طبيب',
    patient: 'مريض',
  };

  const effectiveRole = user?.role ?? mockProfile.role;
  const isDoctor = effectiveRole === 'doctor';

  return (
    <div className="space-y-6 max-w-3xl" dir="rtl">
      <div>
        <h2 className="text-2xl font-bold text-white flex items-center gap-2">
          <User size={22} className="text-[#00d2ff]" />
          الملف الشخصي
        </h2>
        <p className="text-white/40 text-sm mt-1">إدارة بياناتك الشخصية وإعدادات الحساب</p>
      </div>

      <div className="card p-5 flex items-center gap-5">
        <div className="relative flex-shrink-0">
          {mockProfile.profilePhoto ? (
            <img
              src={mockProfile.profilePhoto}
              alt={profile.name}
              className="w-20 h-20 rounded-2xl object-cover shadow-lg"
            />
          ) : (
            <div className="w-20 h-20 rounded-2xl gradient-primary flex items-center justify-center text-2xl font-bold text-white shadow-lg">
              {profile.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()}
            </div>
          )}
          <button className="absolute -bottom-2 -left-2 w-8 h-8 bg-[#00d2ff] rounded-full flex items-center justify-center shadow-lg hover:bg-[#00b8d9] transition">
            <Camera size={14} className="text-white" />
          </button>
        </div>
        <div>
          <h3 className="text-lg font-bold text-white">{profile.name}</h3>
          <p className="text-white/50 text-sm">{profile.email}</p>
          {isDoctor && (
            <p className="text-white/40 text-xs mt-0.5">{profile.specialty} &bull; {profile.consultationFee} ج.م</p>
          )}
          <span className="inline-block mt-1.5 text-xs px-2.5 py-0.5 rounded-full bg-[#00d2ff]/15 text-[#00d2ff] font-medium border border-[#00d2ff]/20">
            {roleLabel[effectiveRole] ?? effectiveRole}
          </span>
        </div>
      </div>

      <div className="flex gap-2 flex-wrap">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                isActive
                  ? 'gradient-primary text-white shadow-lg shadow-[#00d2ff]/15'
                  : 'bg-white/5 text-white/60 hover:bg-white/10 hover:text-white border border-white/5'
              }`}
            >
              <Icon size={15} />
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="card p-6 space-y-5">
        {activeTab === 'profile' && (
          <>
            <SectionHeader icon={User} title="البيانات الشخصية" subtitle="تعديل معلوماتك الأساسية" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <Field label="الاسم الكامل">
                <div className="relative">
                  <User size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 pointer-events-none" />
                  <input
                    type="text"
                    value={profile.name}
                    onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                    className={`${inputCls} pr-9`}
                    placeholder="الاسم الكامل"
                  />
                </div>
              </Field>
              <Field label="البريد الإلكتروني">
                <div className="relative">
                  <Mail size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 pointer-events-none" />
                  <input
                    type="email"
                    value={profile.email}
                    onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                    className={`${inputCls} pr-9`}
                    placeholder="email@example.com"
                    dir="ltr"
                  />
                </div>
              </Field>
              <Field label="رقم الهاتف">
                <div className="relative">
                  <Phone size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 pointer-events-none" />
                  <input
                    type="tel"
                    value={profile.phone}
                    onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                    className={`${inputCls} pr-9`}
                    placeholder="01xxxxxxxxx"
                    dir="ltr"
                  />
                </div>
              </Field>
              <Field label="العنوان">
                <div className="relative">
                  <MapPin size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 pointer-events-none" />
                  <input
                    type="text"
                    value={profile.address}
                    onChange={(e) => setProfile({ ...profile, address: e.target.value })}
                    className={`${inputCls} pr-9`}
                    placeholder="العنوان"
                  />
                </div>
              </Field>
              {isDoctor && (
                <>
                  <Field label="التخصص">
                    <div className="relative">
                      <Stethoscope size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 pointer-events-none" />
                      <input
                        type="text"
                        value={profile.specialty}
                        onChange={(e) => setProfile({ ...profile, specialty: e.target.value })}
                        className={`${inputCls} pr-9`}
                        placeholder="التخصص الطبي"
                      />
                    </div>
                  </Field>
                  <Field label="سعر الكشف (ج.م)">
                    <div className="relative">
                      <DollarSign size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 pointer-events-none" />
                      <input
                        type="number"
                        min={0}
                        value={profile.consultationFee}
                        onChange={(e) => setProfile({ ...profile, consultationFee: Number(e.target.value) })}
                        className={`${inputCls} pr-9`}
                        placeholder="200"
                      />
                    </div>
                  </Field>
                </>
              )}
            </div>
            <div className="flex justify-end pt-2 border-t border-white/5">
              <SaveButton onSave={handleSave} saved={saved} />
            </div>
          </>
        )}

        {activeTab === 'password' && (
          <>
            <SectionHeader icon={Shield} title="تغيير كلمة المرور" subtitle="تأكد من استخدام كلمة مرور قوية وفريدة" />
            <div className="space-y-4 max-w-sm">
              <Field label="كلمة المرور الحالية">
                <div className="relative">
                  <input
                    type={showCurrent ? 'text' : 'password'}
                    value={passwords.current}
                    onChange={(e) => setPasswords({ ...passwords, current: e.target.value })}
                    className={`${inputCls} pl-10`}
                    placeholder="••••••••"
                    dir="ltr"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrent(!showCurrent)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition"
                  >
                    {showCurrent ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </Field>
              <Field label="كلمة المرور الجديدة">
                <div className="relative">
                  <input
                    type={showNext ? 'text' : 'password'}
                    value={passwords.next}
                    onChange={(e) => setPasswords({ ...passwords, next: e.target.value })}
                    className={`${inputCls} pl-10`}
                    placeholder="••••••••"
                    dir="ltr"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNext(!showNext)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition"
                  >
                    {showNext ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </Field>
              <Field label="تأكيد كلمة المرور الجديدة">
                <div className="relative">
                  <input
                    type={showConfirm ? 'text' : 'password'}
                    value={passwords.confirm}
                    onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })}
                    className={`${inputCls} pl-10`}
                    placeholder="••••••••"
                    dir="ltr"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm(!showConfirm)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition"
                  >
                    {showConfirm ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </Field>
              {passwords.next && passwords.confirm && passwords.next !== passwords.confirm && (
                <p className="text-red-400 text-xs">كلمتا المرور غير متطابقتين</p>
              )}
            </div>
            <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4">
              <p className="text-blue-300 text-xs leading-relaxed">
                يجب أن تحتوي كلمة المرور على 8 أحرف على الأقل، وتتضمن أحرفاً كبيرة وصغيرة وأرقاماً.
              </p>
            </div>
            <div className="flex justify-end pt-2 border-t border-white/5">
              <SaveButton
                onSave={handleSave}
                saved={saved}
                disabled={!passwords.current || !passwords.next || passwords.next !== passwords.confirm}
              />
            </div>
          </>
        )}

        {activeTab === 'notifications' && (
          <>
            <SectionHeader icon={Bell} title="تفضيلات الإشعارات" subtitle="تحكم في الإشعارات التي تريد تلقيها" />
            <div className="rounded-xl overflow-hidden border border-white/5 px-4">
              <ToggleRow
                label="تذكيرات المواعيد"
                description="إشعار قبل موعدك بفترة كافية"
                checked={notifPrefs.appointmentReminders}
                onChange={(v) => setNotifPrefs({ ...notifPrefs, appointmentReminders: v })}
              />
              <ToggleRow
                label="إشعارات الرسائل"
                description="تنبيه عند وصول رسالة جديدة"
                checked={notifPrefs.messageNotifications}
                onChange={(v) => setNotifPrefs({ ...notifPrefs, messageNotifications: v })}
              />
              <ToggleRow
                label="إشعارات الروشتات"
                description="تنبيه عند إصدار وصفة طبية جديدة"
                checked={notifPrefs.prescriptionNotifications}
                onChange={(v) => setNotifPrefs({ ...notifPrefs, prescriptionNotifications: v })}
              />
              <ToggleRow
                label="العروض والتحديثات"
                description="أخبار وعروض المنصة"
                checked={notifPrefs.offerNotifications}
                onChange={(v) => setNotifPrefs({ ...notifPrefs, offerNotifications: v })}
              />
            </div>
            <div className="flex justify-end pt-2 border-t border-white/5">
              <SaveButton onSave={handleSave} saved={saved} />
            </div>
          </>
        )}
      </div>
    </div>
  );
};

const LAYOUT_MAP: Record<string, React.FC<{ children: React.ReactNode }>> = {
  admin: AdminLayout,
  clinic: ClinicLayout,
  doctor: DoctorLayout,
  patient: PatientLayout,
};

export const ProfileSettings: React.FC = () => {
  const { user } = useAuth();
  const effectiveRole = user?.role ?? mockProfile.role;
  const Layout = LAYOUT_MAP[effectiveRole] ?? PatientLayout;

  return (
    <Layout>
      <ProfileSettingsContent />
    </Layout>
  );
};
