import React, { useState, useEffect, useMemo } from 'react';
import { AdminLayout } from '../../components/AdminLayout';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import {
  Building2, Search, Plus, Eye, Pencil, Trash2, Power, X,
  MapPin, Phone, Users, CreditCard, Calendar, ExternalLink,
  Copy, CheckCircle, Loader2, AlertTriangle, XCircle,
} from 'lucide-react';

interface Clinic {
  id: string;
  name: string;
  type: string;
  address: string;
  phone: string;
  email: string;
  slug: string;
  description: string;
  logo: string;
  subscription_plan: string;
  subscription_end_date: string;
  wallet_balance: number;
  is_active: boolean;
  created_at: string;
}

type FormData = {
  name: string;
  type: string;
  address: string;
  phone: string;
  email: string;
  description: string;
  logo: string;
  subscription_plan: string;
  subscription_end_date: string;
};

const EMPTY_FORM: FormData = {
  name: '',
  type: 'private_clinic',
  address: '',
  phone: '',
  email: '',
  description: '',
  logo: '',
  subscription_plan: 'basic',
  subscription_end_date: '',
};

const inputCls =
  'w-full border border-gray-300 rounded-lg px-4 py-3 text-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder:text-gray-400 bg-white';

const generateSlug = (name: string) =>
  name.trim().toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, '') || `clinic-${Date.now()}`;

const getTypeLabel = (type: string) => {
  const map: Record<string, string> = {
    private_clinic: 'عيادة خاصة',
    private_hospital: 'مستشفى خاص',
    public_hospital: 'مستشفى عام',
  };
  return map[type] || type;
};

const getPlanLabel = (plan: string) => {
  const map: Record<string, string> = { basic: 'أساسية', professional: 'احترافية', hospital: 'مستشفى' };
  return map[plan] || plan;
};

const getPlanColor = (plan: string) => {
  const map: Record<string, string> = {
    basic: 'bg-gray-100 text-gray-700',
    professional: 'bg-blue-100 text-blue-700',
    hospital: 'bg-cyan-100 text-cyan-700',
  };
  return map[plan] || 'bg-gray-100 text-gray-700';
};

type ModalType = 'add' | 'edit' | 'view' | 'delete' | null;

export const ClinicsManagement: React.FC = () => {
  const navigate = useNavigate();
  const [clinics, setClinics] = useState<Clinic[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [modal, setModal] = useState<ModalType>(null);
  const [selected, setSelected] = useState<Clinic | null>(null);
  const [form, setForm] = useState<FormData>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState<{ slug: string; name: string } | null>(null);
  const [copied, setCopied] = useState(false);

  const fetchClinics = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('clinics')
      .select('*')
      .order('created_at', { ascending: false });
    setClinics(data || []);
    setLoading(false);
  };

  useEffect(() => { fetchClinics(); }, []);

  const filtered = useMemo(() => {
    const q = searchTerm.toLowerCase();
    if (!q) return clinics;
    return clinics.filter(
      (c) => c.name.toLowerCase().includes(q) || c.address.toLowerCase().includes(q) || c.email.toLowerCase().includes(q)
    );
  }, [clinics, searchTerm]);

  const openAdd = () => { setForm(EMPTY_FORM); setModal('add'); };
  const openEdit = (c: Clinic) => { setSelected(c); setForm({ name: c.name, type: c.type, address: c.address, phone: c.phone, email: c.email, description: c.description, logo: c.logo, subscription_plan: c.subscription_plan, subscription_end_date: c.subscription_end_date }); setModal('edit'); };
  const openView = (c: Clinic) => { setSelected(c); setModal('view'); };
  const openDelete = (c: Clinic) => { setSelected(c); setModal('delete'); };
  const closeModal = () => { setModal(null); setSelected(null); };

  const handleSave = async () => {
    if (!form.name.trim()) return;
    setSaving(true);

    const slug = generateSlug(form.name);
    const payload = {
      name: form.name.trim(),
      type: form.type,
      slug: modal === 'add' ? slug : selected?.slug,
      address: form.address.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      description: form.description.trim(),
      logo: form.logo.trim(),
      subscription_plan: form.subscription_plan,
      subscription_end_date: form.subscription_end_date,
    };

    if (modal === 'add') {
      const { data, error } = await supabase.from('clinics').insert([payload]).select().single();
      setSaving(false);
      if (!error && data) {
        closeModal();
        await fetchClinics();
        setSuccessMessage({ slug: data.slug, name: data.name });
      }
    } else if (modal === 'edit' && selected) {
      await supabase.from('clinics').update(payload).eq('id', selected.id);
      setSaving(false);
      closeModal();
      await fetchClinics();
    }
  };

  const handleDelete = async () => {
    if (!selected) return;
    setSaving(true);
    await supabase.from('clinics').delete().eq('id', selected.id);
    setSaving(false);
    closeModal();
    await fetchClinics();
  };

  const toggleActive = async (c: Clinic) => {
    await supabase.from('clinics').update({ is_active: !c.is_active }).eq('id', c.id);
    await fetchClinics();
  };

  const copyLink = (slug: string) => {
    navigator.clipboard.writeText(`${window.location.origin}/clinic/${slug}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <AdminLayout>
      <div className="space-y-6" dir="rtl">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-1">إدارة العيادات</h2>
            <p className="text-gray-500 text-sm">إدارة ومراقبة جميع العيادات والمستشفيات المسجلة</p>
          </div>
          <button
            onClick={openAdd}
            className="flex items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-xl hover:bg-blue-700 transition font-semibold text-sm shadow-sm"
          >
            <Plus size={18} />
            إضافة عيادة جديدة
          </button>
        </div>

        {successMessage && (
          <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-start gap-3">
            <CheckCircle size={20} className="text-green-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-semibold text-green-800 text-sm">تم إضافة العيادة بنجاح!</p>
              <p className="text-green-700 text-sm mt-1">
                رابط الصفحة العامة لـ <span className="font-bold">{successMessage.name}</span>:
                <span className="mx-2 font-mono bg-green-100 px-2 py-0.5 rounded text-green-900 text-xs">/clinic/{successMessage.slug}</span>
              </p>
              <div className="flex items-center gap-2 mt-2">
                <button onClick={() => navigate(`/clinic/${successMessage.slug}`)} className="flex items-center gap-1.5 text-xs bg-green-600 text-white px-3 py-1.5 rounded-lg hover:bg-green-700 transition">
                  <ExternalLink size={12} />فتح الصفحة
                </button>
                <button onClick={() => copyLink(successMessage.slug)} className="flex items-center gap-1.5 text-xs bg-white border border-green-300 text-green-700 px-3 py-1.5 rounded-lg hover:bg-green-50 transition">
                  <Copy size={12} />{copied ? 'تم النسخ!' : 'نسخ الرابط'}
                </button>
                <button onClick={() => setSuccessMessage(null)} className="text-xs text-green-600 hover:text-green-800 underline mr-auto">إغلاق</button>
              </div>
            </div>
          </div>
        )}

        {loading && (
          <div className="flex items-center justify-center py-10">
            <Loader2 size={32} className="animate-spin text-blue-400" />
          </div>
        )}

        <div className="bg-white rounded-xl shadow-sm p-4 border border-gray-100">
          <div className="relative">
            <Search className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="البحث عن عيادة (باسم العيادة أو العنوان)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pr-11 pl-4 py-3 border border-gray-200 rounded-xl text-sm text-gray-700 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-400 bg-white"
            />
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-right py-3 px-4 text-gray-500 font-medium">اسم العيادة</th>
                  <th className="text-right py-3 px-4 text-gray-500 font-medium">النوع</th>
                  <th className="text-right py-3 px-4 text-gray-500 font-medium">العنوان</th>
                  <th className="text-right py-3 px-4 text-gray-500 font-medium">الهاتف</th>
                  <th className="text-center py-3 px-4 text-gray-500 font-medium">الباقة</th>
                  <th className="text-right py-3 px-4 text-gray-500 font-medium">المحفظة</th>
                  <th className="text-center py-3 px-4 text-gray-500 font-medium">الحالة</th>
                  <th className="text-center py-3 px-4 text-gray-500 font-medium">إجراءات</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 && !loading ? (
                  <tr>
                    <td colSpan={8} className="py-16 text-center text-gray-400">
                      <Building2 size={40} className="mx-auto mb-3 text-gray-200" />
                      لم يتم العثور على عيادات
                    </td>
                  </tr>
                ) : (
                  filtered.map((clinic, idx) => (
                    <tr key={clinic.id} className={`border-b border-gray-50 last:border-0 hover:bg-gray-50/60 transition-colors ${idx % 2 === 1 ? 'bg-gray-50/30' : 'bg-white'}`}>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0 overflow-hidden">
                            {clinic.logo ? (
                              <img src={clinic.logo} alt={clinic.name} className="w-full h-full object-cover" />
                            ) : (
                              <Building2 size={18} className="text-blue-600" />
                            )}
                          </div>
                          <div>
                            <div className="font-semibold text-gray-800">{clinic.name}</div>
                            <div className="text-xs text-gray-400">{clinic.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-gray-600 text-xs">{getTypeLabel(clinic.type)}</td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1.5 text-xs text-gray-600">
                          <MapPin size={12} className="text-gray-400 flex-shrink-0" />
                          <span className="truncate max-w-[160px]">{clinic.address}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1.5 text-xs text-gray-600" style={{ direction: 'ltr' }}>
                          <Phone size={12} className="text-gray-400" />
                          {clinic.phone || '—'}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${getPlanColor(clinic.subscription_plan)}`}>
                          {getPlanLabel(clinic.subscription_plan)}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-green-600">
                          <CreditCard size={12} />
                          {(clinic.wallet_balance || 0).toLocaleString()} ج.م
                        </div>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold ${clinic.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                          {clinic.is_active ? 'نشط' : 'معطل'}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-center gap-1">
                          <button onClick={() => openView(clinic)} title="عرض" className="p-1.5 text-blue-500 hover:bg-blue-50 rounded-lg transition"><Eye size={15} /></button>
                          <button onClick={() => navigate(`/clinic/${clinic.slug}`)} title="الصفحة العامة" className="p-1.5 text-gray-500 hover:bg-gray-100 rounded-lg transition"><ExternalLink size={15} /></button>
                          <button onClick={() => openEdit(clinic)} title="تعديل" className="p-1.5 text-gray-500 hover:bg-gray-100 rounded-lg transition"><Pencil size={15} /></button>
                          <button
                            onClick={() => toggleActive(clinic)}
                            title={clinic.is_active ? 'تعطيل' : 'تفعيل'}
                            className={`p-1.5 rounded-lg transition ${clinic.is_active ? 'text-orange-500 hover:bg-orange-50' : 'text-green-500 hover:bg-green-50'}`}
                          >
                            <Power size={15} />
                          </button>
                          <button onClick={() => openDelete(clinic)} title="حذف" className="p-1.5 text-red-400 hover:bg-red-50 rounded-lg transition"><Trash2 size={15} /></button>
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
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={(e) => e.target === e.currentTarget && closeModal()}>
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto" dir="rtl">
            <div className="sticky top-0 bg-white border-b border-gray-200 p-5 flex items-center justify-between z-10">
              <h3 className="text-xl font-bold text-gray-800">
                {modal === 'add' ? 'إضافة عيادة جديدة' : 'تعديل بيانات العيادة'}
              </h3>
              <button onClick={closeModal} className="p-2 hover:bg-gray-100 rounded-lg transition text-gray-500"><X size={20} /></button>
            </div>

            <div className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">اسم العيادة *</label>
                  <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputCls} placeholder="أدخل اسم العيادة" />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">نوع العيادة</label>
                  <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className={inputCls}>
                    <option value="private_clinic">عيادة خاصة</option>
                    <option value="private_hospital">مستشفى خاص</option>
                    <option value="public_hospital">مستشفى عام</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">الباقة</label>
                  <select value={form.subscription_plan} onChange={(e) => setForm({ ...form, subscription_plan: e.target.value })} className={inputCls}>
                    <option value="basic">أساسية</option>
                    <option value="professional">احترافية</option>
                    <option value="hospital">مستشفى</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">رقم الهاتف</label>
                  <input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={inputCls} placeholder="05xxxxxxxx" />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">البريد الإلكتروني</label>
                  <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={inputCls} placeholder="info@clinic.com" />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">تاريخ انتهاء الاشتراك</label>
                  <input type="date" value={form.subscription_end_date} onChange={(e) => setForm({ ...form, subscription_end_date: e.target.value })} className={inputCls} />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">شعار العيادة (رابط الصورة)</label>
                  <input type="url" value={form.logo} onChange={(e) => setForm({ ...form, logo: e.target.value })} className={inputCls} placeholder="https://..." />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">العنوان</label>
                  <input type="text" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className={inputCls} placeholder="أدخل العنوان الكامل" />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">وصف العيادة</label>
                  <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={`${inputCls} resize-none`} placeholder="نبذة عن العيادة وخدماتها..." />
                </div>
              </div>

              {modal === 'add' && form.name.trim() && (
                <div className="p-3 bg-blue-50 border border-blue-100 rounded-xl text-sm text-blue-700">
                  رابط الصفحة العامة سيكون: <span className="font-mono font-bold">/clinic/{generateSlug(form.name)}</span>
                </div>
              )}

              <div className="flex items-center gap-3 pt-4 border-t border-gray-200">
                <button
                  onClick={handleSave}
                  disabled={!form.name.trim() || saving}
                  className="flex-1 bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700 transition font-semibold text-sm disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {saving && <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />}
                  {saving ? 'جاري الحفظ...' : modal === 'add' ? 'إضافة العيادة' : 'حفظ التغييرات'}
                </button>
                <button onClick={closeModal} className="flex-1 bg-gray-100 text-gray-700 px-6 py-3 rounded-xl hover:bg-gray-200 transition font-semibold text-sm">
                  إلغاء
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {modal === 'view' && selected && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={(e) => e.target === e.currentTarget && closeModal()}>
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto" dir="rtl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h3 className="font-bold text-gray-900">تفاصيل العيادة</h3>
              <button onClick={closeModal} className="text-gray-400 hover:text-gray-600 transition"><X size={20} /></button>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-xl bg-blue-50 flex items-center justify-center overflow-hidden">
                  {selected.logo ? <img src={selected.logo} alt={selected.name} className="w-full h-full object-cover" /> : <Building2 size={28} className="text-blue-500" />}
                </div>
                <div>
                  <h4 className="text-xl font-bold text-gray-900">{selected.name}</h4>
                  <p className="text-gray-500 text-sm">{getTypeLabel(selected.type)}</p>
                  <span className={`inline-block mt-1 text-xs font-medium px-2.5 py-0.5 rounded-full ${selected.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-500'}`}>
                    {selected.is_active ? 'نشط' : 'معطل'}
                  </span>
                </div>
              </div>
              {selected.description && <p className="text-gray-600 text-sm leading-relaxed bg-gray-50 rounded-xl px-4 py-3">{selected.description}</p>}
              <div className="space-y-2.5">
                {selected.email && <div className="flex items-center gap-3 text-sm"><span className="text-gray-400 w-28">البريد الإلكتروني:</span><span className="text-gray-800 font-medium">{selected.email}</span></div>}
                {selected.phone && <div className="flex items-center gap-3 text-sm"><span className="text-gray-400 w-28">الهاتف:</span><span className="text-gray-800 font-medium">{selected.phone}</span></div>}
                {selected.address && <div className="flex items-start gap-3 text-sm"><span className="text-gray-400 w-28 flex-shrink-0">العنوان:</span><span className="text-gray-800 font-medium">{selected.address}</span></div>}
                <div className="flex items-center gap-3 text-sm"><span className="text-gray-400 w-28">الباقة:</span><span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${getPlanColor(selected.subscription_plan)}`}>{getPlanLabel(selected.subscription_plan)}</span></div>
                <div className="flex items-center gap-3 text-sm"><span className="text-gray-400 w-28">المحفظة:</span><span className="text-gray-800 font-medium">{(selected.wallet_balance || 0).toLocaleString()} ج.م</span></div>
                {selected.slug && <div className="flex items-center gap-3 text-sm"><span className="text-gray-400 w-28">الرابط العام:</span><button onClick={() => navigate(`/clinic/${selected.slug}`)} className="text-blue-500 hover:underline flex items-center gap-1 text-xs font-mono">/clinic/{selected.slug} <ExternalLink size={11} /></button></div>}
              </div>
            </div>
            <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex justify-end">
              <button onClick={closeModal} className="px-5 py-2 rounded-xl border border-gray-200 text-gray-600 text-sm font-medium hover:bg-gray-100 transition">إغلاق</button>
            </div>
          </div>
        </div>
      )}

      {modal === 'delete' && selected && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6" dir="rtl">
            <div className="text-center mb-6">
              <div className="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertTriangle size={28} className="text-red-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">تأكيد الحذف</h3>
              <p className="text-gray-600 text-sm">هل أنت متأكد من حذف عيادة <span className="font-bold">{selected.name}</span>؟</p>
            </div>
            <div className="flex items-center gap-3">
              <button onClick={handleDelete} disabled={saving} className="flex-1 bg-red-600 text-white px-6 py-3 rounded-xl hover:bg-red-700 transition font-semibold text-sm disabled:opacity-50 flex items-center justify-center gap-2">
                {saving ? <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> : <XCircle size={16} />}
                {saving ? 'جاري الحذف...' : 'نعم، حذف'}
              </button>
              <button onClick={closeModal} className="flex-1 bg-gray-100 text-gray-700 px-6 py-3 rounded-xl hover:bg-gray-200 transition font-semibold text-sm">إلغاء</button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};
