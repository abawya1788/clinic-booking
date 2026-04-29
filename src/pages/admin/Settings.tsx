import React, { useState } from 'react';
import { AdminLayout } from '../../components/AdminLayout';
import {
  Settings as SettingsIcon,
  Globe,
  CreditCard,
  Bell,
  Shield,
  Star,
  Wallet,
  Save,
  Upload,
  Check,
} from 'lucide-react';

type TabId = 'general' | 'payment' | 'notifications' | 'security' | 'subscriptions' | 'wallets';

const mockSettings = {
  general: { siteName: 'منصة العيادات الطبية', logo: '/logo.png', language: 'ar', currency: 'EGP' },
  payment: { vodafoneCash: '01000000000', orangeMoney: '01000000001', instapay: 'platform@bank.com', commission: 5 },
  notifications: { email: true, sms: false, push: true, defaultEmail: 'admin@site.com' },
  security: { sessionTimeout: 30, maxLoginAttempts: 5, banDuration: 15 },
  subscriptions: { trialDays: 7, reminderDays: 7 },
  wallet: { minWithdrawalClinic: 500, minWithdrawalDoctor: 100, minWithdrawalPharmacy: 500, minWithdrawalLab: 500, maxDailyWithdrawal: 50000 },
};

const TABS: { id: TabId; label: string; icon: React.ElementType }[] = [
  { id: 'general', label: 'الإعدادات العامة', icon: Globe },
  { id: 'payment', label: 'إعدادات الدفع', icon: CreditCard },
  { id: 'notifications', label: 'الإشعارات', icon: Bell },
  { id: 'security', label: 'الأمان', icon: Shield },
  { id: 'subscriptions', label: 'الاشتراكات', icon: Star },
  { id: 'wallets', label: 'المحافظ', icon: Wallet },
];

const inputCls = 'w-full bg-white/5 border border-white/10 text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#00d2ff] focus:ring-2 focus:ring-[#00d2ff]/10 transition placeholder-white/30';
const labelCls = 'block text-xs font-medium text-white/60 mb-1.5';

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

interface ToggleProps {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  description?: string;
}

const Toggle: React.FC<ToggleProps> = ({ checked, onChange, label, description }) => (
  <div className="flex items-center justify-between py-3 border-b border-white/5 last:border-0">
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

interface SaveBtnProps {
  onClick: () => void;
  saved: boolean;
}

const SaveBtn: React.FC<SaveBtnProps> = ({ onClick, saved }) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
      saved
        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
        : 'gradient-primary text-white hover:opacity-90 shadow-lg shadow-[#00d2ff]/10'
    }`}
  >
    {saved ? <Check size={15} /> : <Save size={15} />}
    {saved ? 'تم الحفظ' : 'حفظ التغييرات'}
  </button>
);

export const Settings: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabId>('general');
  const [saved, setSaved] = useState<Record<TabId, boolean>>({
    general: false, payment: false, notifications: false,
    security: false, subscriptions: false, wallets: false,
  });

  const [general, setGeneral] = useState(mockSettings.general);
  const [payment, setPayment] = useState(mockSettings.payment);
  const [notifications, setNotifications] = useState(mockSettings.notifications);
  const [security, setSecurity] = useState(mockSettings.security);
  const [subscriptions, setSubscriptions] = useState(mockSettings.subscriptions);
  const [wallet, setWallet] = useState(mockSettings.wallet);

  const handleSave = (tab: TabId) => {
    setSaved((prev) => ({ ...prev, [tab]: true }));
    setTimeout(() => setSaved((prev) => ({ ...prev, [tab]: false })), 2500);
  };

  return (
    <AdminLayout>
      <div className="space-y-6" dir="rtl">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <SettingsIcon size={22} className="text-[#00d2ff]" />
            إعدادات النظام
          </h2>
          <p className="text-white/40 text-sm mt-1">إدارة وتخصيص إعدادات المنصة</p>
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

        <div className="card p-6 space-y-6">
          {activeTab === 'general' && (
            <>
              <SectionHeader icon={Globe} title="الإعدادات العامة" subtitle="تخصيص هوية المنصة والإعدادات الأساسية" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <Field label="اسم الموقع">
                  <input
                    type="text"
                    value={general.siteName}
                    onChange={(e) => setGeneral({ ...general, siteName: e.target.value })}
                    className={inputCls}
                    placeholder="اسم الموقع"
                  />
                </Field>
                <Field label="شعار الموقع">
                  <label className="flex items-center gap-3 w-full cursor-pointer bg-white/5 border border-white/10 border-dashed rounded-xl px-4 py-3 hover:border-[#00d2ff]/40 transition">
                    <Upload size={16} className="text-white/40" />
                    <span className="text-sm text-white/40">رفع شعار (PNG, SVG)</span>
                    <input type="file" accept="image/*" className="hidden" />
                  </label>
                </Field>
                <Field label="اللغة الافتراضية">
                  <select
                    value={general.language}
                    onChange={(e) => setGeneral({ ...general, language: e.target.value })}
                    className={inputCls}
                  >
                    <option value="ar">العربية</option>
                    <option value="en">الإنجليزية</option>
                  </select>
                </Field>
                <Field label="العملة الافتراضية">
                  <select
                    value={general.currency}
                    onChange={(e) => setGeneral({ ...general, currency: e.target.value })}
                    className={inputCls}
                  >
                    <option value="EGP">جنيه مصري (EGP)</option>
                    <option value="USD">دولار أمريكي (USD)</option>
                    <option value="SAR">ريال سعودي (SAR)</option>
                  </select>
                </Field>
              </div>
              <div className="flex justify-end pt-2 border-t border-white/5">
                <SaveBtn onClick={() => handleSave('general')} saved={saved.general} />
              </div>
            </>
          )}

          {activeTab === 'payment' && (
            <>
              <SectionHeader icon={CreditCard} title="إعدادات الدفع" subtitle="إعداد محافظ الاستقبال وعمولات المنصة" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <Field label="رقم محفظة فودافون كاش">
                  <input
                    type="text"
                    value={payment.vodafoneCash}
                    onChange={(e) => setPayment({ ...payment, vodafoneCash: e.target.value })}
                    className={inputCls}
                    placeholder="01xxxxxxxxx"
                    dir="ltr"
                  />
                </Field>
                <Field label="رقم محفظة أورانج موني">
                  <input
                    type="text"
                    value={payment.orangeMoney}
                    onChange={(e) => setPayment({ ...payment, orangeMoney: e.target.value })}
                    className={inputCls}
                    placeholder="01xxxxxxxxx"
                    dir="ltr"
                  />
                </Field>
                <Field label="حساب إنستاباي">
                  <input
                    type="text"
                    value={payment.instapay}
                    onChange={(e) => setPayment({ ...payment, instapay: e.target.value })}
                    className={inputCls}
                    placeholder="اسم المستخدم أو الإيميل"
                    dir="ltr"
                  />
                </Field>
                <Field label="العمولة على الحجوزات (%)">
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={payment.commission}
                    onChange={(e) => setPayment({ ...payment, commission: Number(e.target.value) })}
                    className={inputCls}
                    placeholder="5"
                  />
                </Field>
              </div>
              <div className="flex justify-end pt-2 border-t border-white/5">
                <SaveBtn onClick={() => handleSave('payment')} saved={saved.payment} />
              </div>
            </>
          )}

          {activeTab === 'notifications' && (
            <>
              <SectionHeader icon={Bell} title="إعدادات الإشعارات" subtitle="تحكم في قنوات إرسال الإشعارات للمستخدمين" />
              <div className="space-y-0 rounded-xl overflow-hidden bg-white/3 border border-white/5 px-4 mb-2">
                <Toggle
                  checked={notifications.email}
                  onChange={(v) => setNotifications({ ...notifications, email: v })}
                  label="إشعارات البريد الإلكتروني"
                  description="إرسال إشعارات عبر الإيميل"
                />
                <Toggle
                  checked={notifications.sms}
                  onChange={(v) => setNotifications({ ...notifications, sms: v })}
                  label="إشعارات SMS"
                  description="إرسال رسائل نصية قصيرة"
                />
                <Toggle
                  checked={notifications.push}
                  onChange={(v) => setNotifications({ ...notifications, push: v })}
                  label="إشعارات Push"
                  description="إشعارات فورية للمتصفح والتطبيق"
                />
              </div>
              <Field label="البريد الإلكتروني الافتراضي للإشعارات">
                <input
                  type="email"
                  value={notifications.defaultEmail}
                  onChange={(e) => setNotifications({ ...notifications, defaultEmail: e.target.value })}
                  className={inputCls}
                  placeholder="admin@site.com"
                  dir="ltr"
                />
              </Field>
              <div className="flex justify-end pt-2 border-t border-white/5">
                <SaveBtn onClick={() => handleSave('notifications')} saved={saved.notifications} />
              </div>
            </>
          )}

          {activeTab === 'security' && (
            <>
              <SectionHeader icon={Shield} title="إعدادات الأمان" subtitle="حماية الحسابات والتحكم في سياسات الوصول" />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <Field label="مدة الجلسة (دقائق)">
                  <input
                    type="number"
                    min={1}
                    value={security.sessionTimeout}
                    onChange={(e) => setSecurity({ ...security, sessionTimeout: Number(e.target.value) })}
                    className={inputCls}
                  />
                </Field>
                <Field label="عدد محاولات الدخول الفاشلة">
                  <input
                    type="number"
                    min={1}
                    value={security.maxLoginAttempts}
                    onChange={(e) => setSecurity({ ...security, maxLoginAttempts: Number(e.target.value) })}
                    className={inputCls}
                  />
                </Field>
                <Field label="مدة الحظر (دقائق)">
                  <input
                    type="number"
                    min={1}
                    value={security.banDuration}
                    onChange={(e) => setSecurity({ ...security, banDuration: Number(e.target.value) })}
                    className={inputCls}
                  />
                </Field>
              </div>
              <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4">
                <p className="text-amber-400 text-xs leading-relaxed">
                  تأكد من اختيار قيم مناسبة لمدة الجلسة ومحاولات الدخول. القيم المنخفضة جداً قد تؤثر على تجربة المستخدم.
                </p>
              </div>
              <div className="flex justify-end pt-2 border-t border-white/5">
                <SaveBtn onClick={() => handleSave('security')} saved={saved.security} />
              </div>
            </>
          )}

          {activeTab === 'subscriptions' && (
            <>
              <SectionHeader icon={Star} title="إعدادات الاشتراكات" subtitle="تحكم في فترات التجربة والتذكيرات" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <Field label="فترة التجربة المجانية (أيام)">
                  <input
                    type="number"
                    min={0}
                    value={subscriptions.trialDays}
                    onChange={(e) => setSubscriptions({ ...subscriptions, trialDays: Number(e.target.value) })}
                    className={inputCls}
                  />
                </Field>
                <Field label="أيام التذكير قبل انتهاء الاشتراك">
                  <input
                    type="number"
                    min={1}
                    value={subscriptions.reminderDays}
                    onChange={(e) => setSubscriptions({ ...subscriptions, reminderDays: Number(e.target.value) })}
                    className={inputCls}
                  />
                </Field>
              </div>
              <div className="flex justify-end pt-2 border-t border-white/5">
                <SaveBtn onClick={() => handleSave('subscriptions')} saved={saved.subscriptions} />
              </div>
            </>
          )}

          {activeTab === 'wallets' && (
            <>
              <SectionHeader icon={Wallet} title="إعدادات المحافظ" subtitle="تحديد حدود السحب لكل نوع من المستخدمين" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <Field label="الحد الأدنى للسحب - العيادة (ج.م)">
                  <input
                    type="number"
                    min={0}
                    value={wallet.minWithdrawalClinic}
                    onChange={(e) => setWallet({ ...wallet, minWithdrawalClinic: Number(e.target.value) })}
                    className={inputCls}
                  />
                </Field>
                <Field label="الحد الأدنى للسحب - الدكتور (ج.م)">
                  <input
                    type="number"
                    min={0}
                    value={wallet.minWithdrawalDoctor}
                    onChange={(e) => setWallet({ ...wallet, minWithdrawalDoctor: Number(e.target.value) })}
                    className={inputCls}
                  />
                </Field>
                <Field label="الحد الأدنى للسحب - الصيدلية (ج.م)">
                  <input
                    type="number"
                    min={0}
                    value={wallet.minWithdrawalPharmacy}
                    onChange={(e) => setWallet({ ...wallet, minWithdrawalPharmacy: Number(e.target.value) })}
                    className={inputCls}
                  />
                </Field>
                <Field label="الحد الأدنى للسحب - المختبر (ج.م)">
                  <input
                    type="number"
                    min={0}
                    value={wallet.minWithdrawalLab}
                    onChange={(e) => setWallet({ ...wallet, minWithdrawalLab: Number(e.target.value) })}
                    className={inputCls}
                  />
                </Field>
                <Field label="الحد الأقصى للسحب اليومي (ج.م)">
                  <input
                    type="number"
                    min={0}
                    value={wallet.maxDailyWithdrawal}
                    onChange={(e) => setWallet({ ...wallet, maxDailyWithdrawal: Number(e.target.value) })}
                    className={inputCls}
                  />
                </Field>
              </div>
              <div className="flex justify-end pt-2 border-t border-white/5">
                <SaveBtn onClick={() => handleSave('wallets')} saved={saved.wallets} />
              </div>
            </>
          )}
        </div>
      </div>
    </AdminLayout>
  );
};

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
