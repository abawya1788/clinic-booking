import React, { useState, useMemo, useEffect } from 'react';
import { AdminLayout } from '../../components/AdminLayout';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import {
  Search,
  Plus,
  Eye,
  Pencil,
  Trash2,
  Power,
  X,
  MapPin,
  Phone,
  Mail,
  Globe,
  Wallet,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Building2,
  BookOpen,
  CreditCard,
  Package,
  ExternalLink,
  CalendarDays,
  Copy,
  Loader2,
} from 'lucide-react';

interface Company {
  id: string;
  name: string;
  registration_number: string;
  email: string;
  phone: string;
  address: string;
  website: string;
  wallet_balance: number;
  is_active: boolean;
  logo: string;
  samples_sent: number;
  brochures_sent: number;
  description: string;
  established: string;
  products: string[];
}

interface Transaction {
  id: string;
  type: string;
  amount: number;
  date: string;
  description: string;
}

const MOCK_TRANSACTIONS: Transaction[] = [
  { id: 't1', type: 'إيداع', amount: 15000, date: '2026-04-02', description: 'شحن رصيد' },
  { id: 't2', type: 'سحب', amount: -5000, date: '2026-03-30', description: 'سحب أرباح' },
  { id: 't3', type: 'عينات', amount: -2000, date: '2026-03-27', description: 'تكلفة عينات طبية' },
  { id: 't4', type: 'إيداع', amount: 20000, date: '2026-03-22', description: 'شحن رصيد' },
];

type FormData = {
  name: string;
  registration_number: string;
  email: string;
  phone: string;
  address: string;
  website: string;
  is_active: boolean;
  logo: string;
  description: string;
  established: string;
  products_raw: string;
};

const EMPTY_FORM: FormData = {
  name: '',
  registration_number: '',
  email: '',
  phone: '',
  address: '',
  website: '',
  is_active: true,
  logo: '',
  description: '',
  established: '',
  products_raw: '',
};

const toFormData = (c: Company): FormData => ({
  name: c.name,
  registration_number: c.registration_number,
  email: c.email,
  phone: c.phone,
  address: c.address,
  website: c.website,
  is_active: c.is_active,
  logo: c.logo,
  description: c.description,
  established: c.established,
  products_raw: (c.products || []).join('\n'),
});

const parseProducts = (raw: string) =>
  raw.split(/[\n,]/).map((p) => p.trim()).filter(Boolean);

type ModalType = 'add' | 'edit' | 'view' | 'delete' | null;

export const PharmaCompaniesManagement: React.FC = () => {
  const navigate = useNavigate();
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [modal, setModal] = useState<ModalType>(null);
  const [selected, setSelected] = useState<Company | null>(null);
  const [form, setForm] = useState<FormData>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState<{ id: string; name: string } | null>(null);
  const [copied, setCopied] = useState(false);

  const fetchCompanies = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('pharma_companies')
      .select('*')
      .order('created_at', { ascending: false });
    setCompanies(data || []);
    setLoading(false);
  };

  useEffect(() => { fetchCompanies(); }, []);

  const filtered = useMemo(() => {
    const q = searchTerm.toLowerCase();
    if (!q) return companies;
    return companies.filter(
      (c) =>
        c.name.includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.phone.includes(q)
    );
  }, [companies, searchTerm]);

  const stats = useMemo(() => ({
    total: companies.length,
    active: companies.filter((c) => c.is_active).length,
    totalSamples: companies.reduce((s, c) => s + (c.samples_sent || 0), 0),
  }), [companies]);

  const openAdd = () => { setForm(EMPTY_FORM); setModal('add'); };
  const openEdit = (c: Company) => { setSelected(c); setForm(toFormData(c)); setModal('edit'); };
  const openView = (c: Company) => { setSelected(c); setModal('view'); };
  const openDelete = (c: Company) => { setSelected(c); setModal('delete'); };
  const closeModal = () => { setModal(null); setSelected(null); };

  const handleSave = async () => {
    if (!form.name.trim() || !form.registration_number.trim()) return;
    setSaving(true);

    const payload = {
      name: form.name.trim(),
      registration_number: form.registration_number.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      address: form.address.trim(),
      website: form.website.trim(),
      is_active: form.is_active,
      logo: form.logo.trim(),
      description: form.description.trim(),
      established: form.established.trim(),
      products: parseProducts(form.products_raw),
    };

    if (modal === 'add') {
      const { data, error } = await supabase
        .from('pharma_companies')
        .insert([payload])
        .select()
        .single();
      setSaving(false);
      if (!error && data) {
        closeModal();
        await fetchCompanies();
        setSuccessMsg({ id: data.id, name: data.name });
      }
    } else if (modal === 'edit' && selected) {
      await supabase.from('pharma_companies').update(payload).eq('id', selected.id);
      setSaving(false);
      closeModal();
      await fetchCompanies();
    }
  };

  const handleDelete = async () => {
    if (!selected) return;
    setSaving(true);
    await supabase.from('pharma_companies').delete().eq('id', selected.id);
    setSaving(false);
    closeModal();
    await fetchCompanies();
  };

  const toggleActive = async (c: Company) => {
    await supabase.from('pharma_companies').update({ is_active: !c.is_active }).eq('id', c.id);
    await fetchCompanies();
  };

  const updateForm = (field: keyof FormData, value: unknown) => {
    setForm((f) => ({ ...f, [field]: value }));
  };

  return (
    <AdminLayout>
      <div className="space-y-6" dir="rtl">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">إدارة شركات الأدوية</h2>
            <p className="text-gray-500 text-sm mt-0.5">إشراف وإدارة شركات الأدوية المشتركة في المنصة</p>
          </div>
          <button
            onClick={openAdd}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium px-5 py-2.5 rounded-xl transition-colors shadow-sm"
          >
            <Plus size={18} />
            إضافة شركة جديدة
          </button>
        </div>

        {successMsg && (
          <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-start gap-3">
            <CheckCircle size={20} className="text-green-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-semibold text-green-800 text-sm">تم إضافة الشركة بنجاح!</p>
              <p className="text-green-700 text-sm mt-1">
                رابط الصفحة العامة لـ <span className="font-bold">{successMsg.name}</span>:
                <span className="mx-2 font-mono bg-green-100 px-2 py-0.5 rounded text-green-900 text-xs">/pharma-company/{successMsg.id}</span>
              </p>
              <div className="flex items-center gap-2 mt-2">
                <button onClick={() => navigate(`/pharma-company/${successMsg.id}`)} className="flex items-center gap-1.5 text-xs bg-green-600 text-white px-3 py-1.5 rounded-lg hover:bg-green-700 transition">
                  <ExternalLink size={12} />فتح الصفحة
                </button>
                <button
                  onClick={() => { navigator.clipboard.writeText(`${window.location.origin}/pharma-company/${successMsg.id}`); setCopied(true); setTimeout(() => setCopied(false), 2000); }}
                  className="flex items-center gap-1.5 text-xs bg-white border border-green-300 text-green-700 px-3 py-1.5 rounded-lg hover:bg-green-50 transition"
                >
                  <Copy size={12} />{copied ? 'تم النسخ!' : 'نسخ الرابط'}
                </button>
                <button onClick={() => setSuccessMsg(null)} className="text-xs text-green-600 hover:text-green-800 underline mr-auto">إغلاق</button>
              </div>
            </div>
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 size={32} className="animate-spin text-blue-400" />
          </div>
        ) : null}

        <div className="grid grid-cols-3 gap-4">
          <StatCard
            icon={<Building2 size={20} className="text-blue-500" />}
            label="إجمالي الشركات"
            value={stats.total}
            color="blue"
          />
          <StatCard
            icon={<CheckCircle size={20} className="text-green-500" />}
            label="الشركات النشطة"
            value={stats.active}
            color="green"
          />
          <StatCard
            icon={<Package size={20} className="text-orange-500" />}
            label="إجمالي العينات المرسلة"
            value={stats.totalSamples}
            color="orange"
          />
        </div>

        <div className="relative">
          <Search size={18} className="absolute top-1/2 right-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="ابحث بالاسم، البريد الإلكتروني، الهاتف..."
            className="w-full pr-11 pl-4 py-3 border border-gray-200 rounded-xl text-sm text-gray-700 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-400 bg-white"
          />
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="text-right px-4 py-3 text-gray-500 font-medium">الشعار</th>
                  <th className="text-right px-4 py-3 text-gray-500 font-medium">اسم الشركة</th>
                  <th className="text-right px-4 py-3 text-gray-500 font-medium">البريد الإلكتروني</th>
                  <th className="text-right px-4 py-3 text-gray-500 font-medium">الهاتف</th>
                  <th className="text-right px-4 py-3 text-gray-500 font-medium">الموقع الإلكتروني</th>
                  <th className="text-right px-4 py-3 text-gray-500 font-medium">رصيد المحفظة</th>
                  <th className="text-center px-4 py-3 text-gray-500 font-medium">الحالة</th>
                  <th className="text-center px-4 py-3 text-gray-500 font-medium">الإجراءات</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-16 text-center text-gray-400">
                      <Building2 size={40} className="mx-auto mb-3 text-gray-200" />
                      لا توجد شركات مطابقة للبحث
                    </td>
                  </tr>
                ) : (
                  filtered.map((company, idx) => (
                    <tr
                      key={company.id}
                      className={`border-b border-gray-50 last:border-0 hover:bg-gray-50/60 transition-colors ${idx % 2 === 1 ? 'bg-gray-50/30' : 'bg-white'}`}
                    >
                      <td className="px-4 py-3">
                        <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-100 flex items-center justify-center">
                          {company.logo ? (
                            <img src={company.logo} alt={company.name} className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                          ) : (
                            <Building2 size={18} className="text-gray-400" />
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-gray-800">{company.name}</p>
                        <p className="text-gray-400 text-xs mt-0.5">{company.registration_number}</p>
                      </td>
                      <td className="px-4 py-3 text-gray-600 text-xs">{company.email}</td>
                      <td className="px-4 py-3 text-gray-600 text-xs" style={{ direction: 'ltr' }}>{company.phone}</td>
                      <td className="px-4 py-3">
                        {company.website ? (
                          <a
                            href={company.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 text-blue-500 hover:text-blue-700 text-xs transition-colors"
                          >
                            <Globe size={12} />
                            <span className="truncate max-w-[110px]">{company.website.replace('https://', '')}</span>
                            <ExternalLink size={10} />
                          </a>
                        ) : (
                          <span className="text-gray-300 text-xs">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-semibold text-gray-800">
                          {(company.wallet_balance || 0).toLocaleString('ar-EG')} ج
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        {company.is_active ? (
                          <span className="inline-block bg-green-100 text-green-700 text-xs font-medium px-2.5 py-1 rounded-full">نشط</span>
                        ) : (
                          <span className="inline-block bg-red-100 text-red-500 text-xs font-medium px-2.5 py-1 rounded-full">معطل</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-center gap-1">
                          <ActionBtn onClick={() => openView(company)} title="عرض" color="blue"><Eye size={15} /></ActionBtn>
                          <ActionBtn onClick={() => navigate(`/pharma-company/${company.id}`)} title="الصفحة العامة" color="gray"><ExternalLink size={15} /></ActionBtn>
                          <ActionBtn onClick={() => openEdit(company)} title="تعديل" color="gray"><Pencil size={15} /></ActionBtn>
                          <ActionBtn
                            onClick={() => toggleActive(company)}
                            title={company.is_active ? 'تعطيل' : 'تفعيل'}
                            color={company.is_active ? 'orange' : 'green'}
                          >
                            <Power size={15} />
                          </ActionBtn>
                          <ActionBtn onClick={() => openDelete(company)} title="حذف" color="red"><Trash2 size={15} /></ActionBtn>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>

      {(modal === 'add' || modal === 'edit') && (
        <CompanyFormModal
          mode={modal}
          form={form}
          saving={saving}
          onClose={closeModal}
          onSave={handleSave}
          onUpdate={updateForm}
        />
      )}

      {modal === 'view' && selected && (
        <ViewModal
          company={selected}
          transactions={MOCK_TRANSACTIONS}
          onClose={closeModal}
        />
      )}

      {modal === 'delete' && selected && (
        <DeleteModal company={selected} saving={saving} onClose={closeModal} onConfirm={handleDelete} />
      )}
    </AdminLayout>
  );
};

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: number;
  color: 'blue' | 'green' | 'orange';
}

const COLOR_MAP: Record<string, string> = {
  blue: 'bg-blue-50 border-blue-100',
  green: 'bg-green-50 border-green-100',
  orange: 'bg-orange-50 border-orange-100',
};

const StatCard: React.FC<StatCardProps> = ({ icon, label, value, color }) => (
  <div className={`rounded-2xl border p-5 flex items-center gap-4 ${COLOR_MAP[color]}`}>
    <div className="w-11 h-11 bg-white rounded-xl flex items-center justify-center shadow-sm">{icon}</div>
    <div>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
      <p className="text-gray-500 text-sm">{label}</p>
    </div>
  </div>
);

interface ActionBtnProps {
  onClick: () => void;
  title: string;
  color: 'blue' | 'gray' | 'orange' | 'green' | 'red';
  children: React.ReactNode;
}

const ACTION_COLORS: Record<string, string> = {
  blue: 'text-blue-500 hover:bg-blue-50',
  gray: 'text-gray-500 hover:bg-gray-100',
  orange: 'text-orange-500 hover:bg-orange-50',
  green: 'text-green-500 hover:bg-green-50',
  red: 'text-red-400 hover:bg-red-50',
};

const ActionBtn: React.FC<ActionBtnProps> = ({ onClick, title, color, children }) => (
  <button onClick={onClick} title={title} className={`p-1.5 rounded-lg transition-colors ${ACTION_COLORS[color]}`}>
    {children}
  </button>
);

interface CompanyFormModalProps {
  mode: 'add' | 'edit';
  form: FormData;
  saving: boolean;
  onClose: () => void;
  onSave: () => void;
  onUpdate: (field: keyof FormData, value: unknown) => void;
}

const CompanyFormModal: React.FC<CompanyFormModalProps> = ({ mode, form, saving, onClose, onSave, onUpdate }) => (
  <ModalOverlay onClose={onClose}>
    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl mx-4 overflow-hidden max-h-[90vh] flex flex-col" dir="rtl">
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
        <h3 className="font-bold text-gray-900 text-lg">
          {mode === 'add' ? 'إضافة شركة أدوية جديدة' : 'تعديل بيانات الشركة'}
        </h3>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors"><X size={20} /></button>
      </div>

      <div className="overflow-y-auto p-6 space-y-4 flex-1">
        <div className="grid grid-cols-2 gap-4">
          <FormField label="اسم الشركة *">
            <input type="text" value={form.name} onChange={(e) => onUpdate('name', e.target.value)} placeholder="شركة ..." className={inputCls} />
          </FormField>
          <FormField label="رقم التسجيل / السجل التجاري *">
            <input type="text" value={form.registration_number} onChange={(e) => onUpdate('registration_number', e.target.value)} placeholder="CR-XXXX-XXX" className={inputCls} />
          </FormField>
          <FormField label="البريد الإلكتروني">
            <input type="email" value={form.email} onChange={(e) => onUpdate('email', e.target.value)} placeholder="info@company.com" className={inputCls} />
          </FormField>
          <FormField label="رقم الهاتف">
            <input type="tel" value={form.phone} onChange={(e) => onUpdate('phone', e.target.value)} placeholder="01XXXXXXXXX" className={inputCls} />
          </FormField>
          <FormField label="سنة التأسيس">
            <input type="text" value={form.established} onChange={(e) => onUpdate('established', e.target.value)} placeholder="2005" className={inputCls} />
          </FormField>
          <FormField label="الموقع الإلكتروني">
            <input type="url" value={form.website} onChange={(e) => onUpdate('website', e.target.value)} placeholder="https://www.company.com" className={inputCls} />
          </FormField>
        </div>

        <FormField label="العنوان">
          <input type="text" value={form.address} onChange={(e) => onUpdate('address', e.target.value)} placeholder="الحي، المدينة، الشارع" className={inputCls} />
        </FormField>

        <FormField label="وصف الشركة">
          <textarea rows={3} value={form.description} onChange={(e) => onUpdate('description', e.target.value)} placeholder="نبذة عن الشركة ومنتجاتها..." className={`${inputCls} resize-none`} />
        </FormField>

        <FormField label="فئات المنتجات (كل منتج في سطر أو مفصول بفاصلة)">
          <textarea rows={3} value={form.products_raw} onChange={(e) => onUpdate('products_raw', e.target.value)} placeholder="أدوية القلب&#10;مضادات حيوية&#10;فيتامينات" className={`${inputCls} resize-none`} />
        </FormField>

        <FormField label="شعار الشركة (رابط الصورة)">
          <input type="url" value={form.logo} onChange={(e) => onUpdate('logo', e.target.value)} placeholder="https://..." className={inputCls} />
          {form.logo && (
            <div className="mt-2 flex items-center gap-2">
              <img src={form.logo} alt="preview" className="w-12 h-12 rounded-full object-cover border border-gray-200" />
              <span className="text-xs text-gray-400">معاينة الشعار</span>
            </div>
          )}
        </FormField>
      </div>

      <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-100 bg-gray-50">
        <button onClick={onClose} className="px-5 py-2 rounded-xl border border-gray-200 text-gray-600 text-sm font-medium hover:bg-gray-100 transition-colors">
          إلغاء
        </button>
        <button
          onClick={onSave}
          disabled={!form.name.trim() || !form.registration_number.trim() || saving}
          className="px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-xl transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2"
        >
          {saving && <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin inline-block" />}
          {saving ? 'جاري الحفظ...' : 'حفظ'}
        </button>
      </div>
    </div>
  </ModalOverlay>
);

interface ViewModalProps {
  company: Company;
  transactions: Transaction[];
  onClose: () => void;
}

const ViewModal: React.FC<ViewModalProps> = ({ company, transactions, onClose }) => (
  <ModalOverlay onClose={onClose}>
    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 overflow-hidden max-h-[90vh] flex flex-col" dir="rtl">
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
        <h3 className="font-bold text-gray-900">تفاصيل الشركة</h3>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors"><X size={20} /></button>
      </div>

      <div className="overflow-y-auto flex-1 p-6 space-y-5">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl overflow-hidden bg-gray-100 flex-shrink-0 flex items-center justify-center">
            {company.logo ? (
              <img src={company.logo} alt={company.name} className="w-full h-full object-cover" />
            ) : (
              <Building2 size={24} className="text-gray-400" />
            )}
          </div>
          <div>
            <h4 className="text-xl font-bold text-gray-900">{company.name}</h4>
            <p className="text-gray-400 text-sm">{company.registration_number}</p>
            <span className={`inline-block mt-1 text-xs font-medium px-2.5 py-0.5 rounded-full ${company.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-500'}`}>
              {company.is_active ? 'نشط' : 'معطل'}
            </span>
          </div>
        </div>

        {company.description && (
          <p className="text-gray-600 text-sm leading-relaxed bg-gray-50 rounded-xl px-4 py-3">{company.description}</p>
        )}

        <div className="grid grid-cols-1 gap-2.5">
          <InfoRow icon={<Mail size={14} className="text-gray-400" />} label="البريد الإلكتروني" value={company.email || '—'} />
          <InfoRow icon={<Phone size={14} className="text-gray-400" />} label="الهاتف" value={company.phone || '—'} />
          <InfoRow icon={<MapPin size={14} className="text-gray-400" />} label="العنوان" value={company.address || '—'} />
          <InfoRow icon={<Globe size={14} className="text-gray-400" />} label="الموقع" value={company.website || '—'} />
          <InfoRow icon={<Wallet size={14} className="text-gray-400" />} label="رصيد المحفظة" value={`${(company.wallet_balance || 0).toLocaleString('ar-EG')} جنيه`} />
          <InfoRow icon={<Package size={14} className="text-gray-400" />} label="العينات المرسلة" value={`${company.samples_sent || 0} عينة`} />
          <InfoRow icon={<BookOpen size={14} className="text-gray-400" />} label="النشرات المرسلة" value={`${company.brochures_sent || 0} نشرة`} />
        </div>

        {company.products && company.products.length > 0 && (
          <div>
            <h5 className="font-semibold text-gray-800 mb-3 flex items-center gap-2 text-sm">
              <Package size={15} className="text-orange-500" />
              فئات المنتجات
            </h5>
            <div className="flex flex-wrap gap-2">
              {company.products.map((p, i) => (
                <span key={i} className="text-xs bg-orange-50 text-orange-700 border border-orange-100 px-2.5 py-1 rounded-full">{p}</span>
              ))}
            </div>
          </div>
        )}

        <div>
          <h5 className="font-semibold text-gray-800 mb-3 flex items-center gap-2 text-sm">
            <CreditCard size={15} className="text-blue-500" />
            أحدث المعاملات المالية
          </h5>
          <div className="space-y-2">
            {transactions.map((t) => (
              <div key={t.id} className="flex items-center justify-between bg-gray-50 rounded-xl px-3 py-2">
                <div>
                  <p className="text-sm font-medium text-gray-800">{t.description}</p>
                  <p className="text-gray-400 text-xs">{t.date}</p>
                </div>
                <span className={`font-bold text-sm ${t.amount > 0 ? 'text-green-600' : 'text-red-500'}`}>
                  {t.amount > 0 ? '+' : ''}{t.amount.toLocaleString('ar-EG')} ج
                </span>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h5 className="font-semibold text-gray-800 mb-3 flex items-center gap-2 text-sm">
            <CalendarDays size={15} className="text-blue-500" />
            الندوات المجدولة
          </h5>
          <div className="bg-gray-50 rounded-xl px-4 py-3 text-center text-gray-400 text-sm">
            لا توجد ندوات مجدولة حالياً
          </div>
        </div>
      </div>

      <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex justify-end">
        <button onClick={onClose} className="px-5 py-2 rounded-xl border border-gray-200 text-gray-600 text-sm font-medium hover:bg-gray-100 transition-colors">
          إغلاق
        </button>
      </div>
    </div>
  </ModalOverlay>
);

interface DeleteModalProps {
  company: Company;
  saving: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

const DeleteModal: React.FC<DeleteModalProps> = ({ company, saving, onClose, onConfirm }) => (
  <ModalOverlay onClose={onClose}>
    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 overflow-hidden" dir="rtl">
      <div className="p-6 text-center">
        <div className="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <AlertTriangle size={28} className="text-red-500" />
        </div>
        <h3 className="text-lg font-bold text-gray-900 mb-2">تأكيد الحذف</h3>
        <p className="text-gray-600 text-sm mb-1">
          هل أنت متأكد من حذف شركة <span className="font-semibold text-gray-900">{company.name}</span>؟
        </p>
        <div className="flex items-center gap-2 justify-center mt-3 bg-red-50 border border-red-100 rounded-xl px-4 py-2.5">
          <XCircle size={15} className="text-red-400 flex-shrink-0" />
          <p className="text-red-600 text-xs">
            سيتم حذف جميع بيانات الشركة بما فيها العينات والنشرات والندوات
          </p>
        </div>
      </div>
      <div className="flex items-center gap-3 px-6 py-4 border-t border-gray-100 bg-gray-50">
        <button onClick={onClose} className="flex-1 py-2 rounded-xl border border-gray-200 text-gray-600 text-sm font-medium hover:bg-gray-100 transition-colors">
          إلغاء
        </button>
        <button
          onClick={onConfirm}
          disabled={saving}
          className="flex-1 py-2 bg-red-500 hover:bg-red-400 text-white text-sm font-medium rounded-xl transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {saving ? (
            <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin inline-block" />
          ) : (
            <Trash2 size={15} />
          )}
          {saving ? 'جاري الحذف...' : 'نعم، حذف'}
        </button>
      </div>
    </div>
  </ModalOverlay>
);

const ModalOverlay: React.FC<{ children: React.ReactNode; onClose: () => void }> = ({ children, onClose }) => (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
    onClick={(e) => e.target === e.currentTarget && onClose()}
  >
    {children}
  </div>
);

const FormField: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div>
    <label className="block text-sm font-medium text-gray-700 mb-1.5">{label}</label>
    {children}
  </div>
);

const InfoRow: React.FC<{ icon: React.ReactNode; label: string; value: string }> = ({ icon, label, value }) => (
  <div className="flex items-start gap-3 text-sm">
    <div className="mt-0.5">{icon}</div>
    <div>
      <span className="text-gray-400">{label}: </span>
      <span className="text-gray-800 font-medium">{value}</span>
    </div>
  </div>
);

const inputCls =
  'w-full border border-gray-200 rounded-xl px-4 py-2.5 text-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 placeholder:text-gray-400';
