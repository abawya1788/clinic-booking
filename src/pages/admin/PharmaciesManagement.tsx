import React, { useState, useEffect } from 'react';
import { AdminLayout } from '../../components/AdminLayout';
import { useNavigate } from 'react-router-dom';
import {
  Search, Plus, Eye, Pencil, Trash2, Power, X,
  MapPin, Phone, Mail, Clock, Truck, Wallet,
  AlertTriangle, CheckCircle, XCircle, Building2,
  CreditCard, ExternalLink, Copy, Loader2,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface Pharmacy {
  id: string;
  name: string;
  license_number: string;
  email: string;
  address: string;
  phone: string;
  delivery_available: boolean;
  delivery_fee: number;
  wallet_balance: number;
  is_active: boolean;
  logo: string;
  working_hours_start: string;
  working_hours_end: string;
  description: string;
}

const inputCls = 'w-full border border-gray-300 rounded-lg px-4 py-3 text-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder:text-gray-400 bg-white';

const EMPTY_FORM = {
  name: '',
  license_number: '',
  email: '',
  address: '',
  phone: '',
  delivery_available: false,
  delivery_fee: 0,
  is_active: true,
  logo: '',
  working_hours_start: '09:00',
  working_hours_end: '22:00',
  description: '',
};

export const PharmaciesManagement: React.FC = () => {
  const navigate = useNavigate();
  const [pharmacies, setPharmacies] = useState<Pharmacy[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [modal, setModal] = useState<'add' | 'edit' | 'view' | 'delete' | null>(null);
  const [selected, setSelected] = useState<Pharmacy | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState<{ id: string; name: string } | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetchPharmacies();
  }, []);

  const fetchPharmacies = async () => {
    setLoading(true);
    const { data } = await supabase.from('pharmacies').select('*').order('created_at', { ascending: false });
    setPharmacies(data || []);
    setLoading(false);
  };

  const filtered = pharmacies.filter(
    (p) =>
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.phone.includes(searchTerm) ||
      p.license_number.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const stats = {
    total: pharmacies.length,
    active: pharmacies.filter((p) => p.is_active).length,
    delivery: pharmacies.filter((p) => p.delivery_available).length,
  };

  const handleSave = async () => {
    if (!form.name.trim() || !form.license_number.trim()) return;
    setSaving(true);

    if (modal === 'add') {
      const { data, error } = await supabase
        .from('pharmacies')
        .insert([{ ...form }])
        .select()
        .single();

      if (!error && data) {
        setPharmacies((prev) => [data, ...prev]);
        setModal(null);
        setForm(EMPTY_FORM);
        setSuccessMsg({ id: data.id, name: data.name });
      }
    } else if (modal === 'edit' && selected) {
      const { data, error } = await supabase
        .from('pharmacies')
        .update({ ...form })
        .eq('id', selected.id)
        .select()
        .single();

      if (!error && data) {
        setPharmacies((prev) => prev.map((p) => (p.id === selected.id ? data : p)));
        setModal(null);
        setSelected(null);
      }
    }
    setSaving(false);
  };

  const handleDelete = async () => {
    if (!selected) return;
    setSaving(true);
    await supabase.from('pharmacies').delete().eq('id', selected.id);
    setPharmacies((prev) => prev.filter((p) => p.id !== selected.id));
    setSaving(false);
    setModal(null);
    setSelected(null);
  };

  const toggleActive = async (p: Pharmacy) => {
    const { data } = await supabase
      .from('pharmacies')
      .update({ is_active: !p.is_active })
      .eq('id', p.id)
      .select()
      .single();
    if (data) setPharmacies((prev) => prev.map((ph) => (ph.id === p.id ? data : ph)));
  };

  const openEdit = (p: Pharmacy) => {
    setSelected(p);
    setForm({
      name: p.name, license_number: p.license_number, email: p.email,
      address: p.address, phone: p.phone, delivery_available: p.delivery_available,
      delivery_fee: p.delivery_fee, is_active: p.is_active, logo: p.logo,
      working_hours_start: p.working_hours_start, working_hours_end: p.working_hours_end,
      description: p.description || '',
    });
    setModal('edit');
  };

  const openAdd = () => { setForm(EMPTY_FORM); setModal('add'); };
  const closeModal = () => { setModal(null); setSelected(null); };

  const updateForm = (field: string, value: unknown) => setForm((f) => ({ ...f, [field]: value }));

  return (
    <AdminLayout>
      <div className="space-y-6" dir="rtl">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">إدارة الصيدليات</h2>
            <p className="text-gray-500 text-sm mt-0.5">إدارة وإشراف على الصيدليات المشتركة في المنصة</p>
          </div>
          <button onClick={openAdd} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium px-5 py-2.5 rounded-xl transition-colors shadow-sm">
            <Plus size={18} />
            إضافة صيدلية جديدة
          </button>
        </div>

        {successMsg && (
          <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-start gap-3">
            <CheckCircle size={20} className="text-green-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-semibold text-green-800 text-sm">تم إضافة الصيدلية بنجاح!</p>
              <p className="text-green-700 text-sm mt-1">
                رابط الصفحة العامة لـ <span className="font-bold">{successMsg.name}</span>:
                <span className="mx-2 font-mono bg-green-100 px-2 py-0.5 rounded text-green-900 text-xs">/pharmacy/{successMsg.id}</span>
              </p>
              <div className="flex items-center gap-2 mt-2">
                <button onClick={() => navigate(`/pharmacy/${successMsg.id}`)} className="flex items-center gap-1.5 text-xs bg-green-600 text-white px-3 py-1.5 rounded-lg hover:bg-green-700 transition">
                  <ExternalLink size={12} />فتح الصفحة
                </button>
                <button onClick={() => { navigator.clipboard.writeText(`${window.location.origin}/pharmacy/${successMsg.id}`); setCopied(true); setTimeout(() => setCopied(false), 2000); }} className="flex items-center gap-1.5 text-xs bg-white border border-green-300 text-green-700 px-3 py-1.5 rounded-lg hover:bg-green-50 transition">
                  <Copy size={12} />{copied ? 'تم النسخ!' : 'نسخ الرابط'}
                </button>
                <button onClick={() => setSuccessMsg(null)} className="text-xs text-green-600 hover:text-green-800 underline mr-auto">إغلاق</button>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-3 gap-4">
          {[{ icon: <Building2 size={20} className="text-blue-500" />, label: 'إجمالي الصيدليات', value: stats.total, cls: 'bg-blue-50 border-blue-100' },
            { icon: <CheckCircle size={20} className="text-green-500" />, label: 'الصيدليات النشطة', value: stats.active, cls: 'bg-green-50 border-green-100' },
            { icon: <Truck size={20} className="text-orange-500" />, label: 'توفر توصيل', value: stats.delivery, cls: 'bg-orange-50 border-orange-100' }
          ].map((s, i) => (
            <div key={i} className={`rounded-2xl border p-5 flex items-center gap-4 ${s.cls}`}>
              <div className="w-11 h-11 bg-white rounded-xl flex items-center justify-center shadow-sm">{s.icon}</div>
              <div><p className="text-2xl font-bold text-gray-900">{s.value}</p><p className="text-gray-500 text-sm">{s.label}</p></div>
            </div>
          ))}
        </div>

        <div className="relative">
          <Search size={18} className="absolute top-1/2 right-4 -translate-y-1/2 text-gray-400" />
          <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="ابحث بالاسم، العنوان، الهاتف..." className="w-full pr-11 pl-4 py-3 border border-gray-200 rounded-xl text-sm text-gray-700 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-400 bg-white" />
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          {loading ? (
            <div className="py-16 text-center text-gray-400">
              <Loader2 size={32} className="mx-auto mb-3 animate-spin text-blue-400" />
              <p>جاري تحميل البيانات...</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    <th className="text-right px-4 py-3 text-gray-500 font-medium">الصيدلية</th>
                    <th className="text-right px-4 py-3 text-gray-500 font-medium">العنوان</th>
                    <th className="text-right px-4 py-3 text-gray-500 font-medium">الهاتف</th>
                    <th className="text-center px-4 py-3 text-gray-500 font-medium">توصيل</th>
                    <th className="text-right px-4 py-3 text-gray-500 font-medium">رصيد المحفظة</th>
                    <th className="text-center px-4 py-3 text-gray-500 font-medium">الحالة</th>
                    <th className="text-center px-4 py-3 text-gray-500 font-medium">الإجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-16 text-center text-gray-400">
                        <Building2 size={40} className="mx-auto mb-3 text-gray-200" />
                        لا توجد صيدليات مطابقة
                      </td>
                    </tr>
                  ) : (
                    filtered.map((ph, idx) => (
                      <tr key={ph.id} className={`border-b border-gray-50 last:border-0 hover:bg-gray-50/60 transition-colors ${idx % 2 === 1 ? 'bg-gray-50/30' : 'bg-white'}`}>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-100 flex items-center justify-center flex-shrink-0">
                              {ph.logo ? <img src={ph.logo} alt={ph.name} className="w-full h-full object-cover" /> : <Building2 size={18} className="text-gray-400" />}
                            </div>
                            <div>
                              <p className="font-semibold text-gray-800">{ph.name}</p>
                              <p className="text-gray-400 text-xs mt-0.5">{ph.license_number}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-gray-600 max-w-[160px] truncate">{ph.address}</td>
                        <td className="px-4 py-3 text-gray-600" style={{ direction: 'ltr' }}>{ph.phone}</td>
                        <td className="px-4 py-3 text-center">
                          {ph.delivery_available ? (
                            <span className="inline-flex items-center gap-1 bg-green-100 text-green-700 text-xs font-medium px-2.5 py-1 rounded-full"><Truck size={12} />نعم</span>
                          ) : (
                            <span className="inline-block bg-gray-100 text-gray-500 text-xs font-medium px-2.5 py-1 rounded-full">لا</span>
                          )}
                        </td>
                        <td className="px-4 py-3 font-semibold text-gray-800">{ph.wallet_balance.toLocaleString('ar-EG')} ج</td>
                        <td className="px-4 py-3 text-center">
                          {ph.is_active ? (
                            <span className="inline-block bg-green-100 text-green-700 text-xs font-medium px-2.5 py-1 rounded-full">نشط</span>
                          ) : (
                            <span className="inline-block bg-red-100 text-red-500 text-xs font-medium px-2.5 py-1 rounded-full">معطل</span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-center gap-1">
                            <button onClick={() => { setSelected(ph); setModal('view'); }} title="عرض" className="p-1.5 rounded-lg text-blue-500 hover:bg-blue-50 transition"><Eye size={15} /></button>
                            <button onClick={() => navigate(`/pharmacy/${ph.id}`)} title="الصفحة العامة" className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 transition"><ExternalLink size={15} /></button>
                            <button onClick={() => openEdit(ph)} title="تعديل" className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 transition"><Pencil size={15} /></button>
                            <button onClick={() => toggleActive(ph)} title={ph.is_active ? 'تعطيل' : 'تفعيل'} className={`p-1.5 rounded-lg transition ${ph.is_active ? 'text-orange-500 hover:bg-orange-50' : 'text-green-500 hover:bg-green-50'}`}><Power size={15} /></button>
                            <button onClick={() => { setSelected(ph); setModal('delete'); }} title="حذف" className="p-1.5 rounded-lg text-red-400 hover:bg-red-50 transition"><Trash2 size={15} /></button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {(modal === 'add' || modal === 'edit') && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={(e) => e.target === e.currentTarget && closeModal()}>
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto" dir="rtl">
            <div className="sticky top-0 bg-white border-b border-gray-200 p-5 flex items-center justify-between z-10">
              <h3 className="text-xl font-bold text-gray-800">{modal === 'add' ? 'إضافة صيدلية جديدة' : 'تعديل بيانات الصيدلية'}</h3>
              <button onClick={closeModal} className="p-2 hover:bg-gray-100 rounded-lg transition text-gray-500"><X size={20} /></button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">اسم الصيدلية *</label>
                  <input type="text" value={form.name} onChange={(e) => updateForm('name', e.target.value)} placeholder="اسم الصيدلية" className={inputCls} />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">رقم الترخيص *</label>
                  <input type="text" value={form.license_number} onChange={(e) => updateForm('license_number', e.target.value)} placeholder="PH-2024-XXX" className={inputCls} />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">البريد الإلكتروني</label>
                  <input type="email" value={form.email} onChange={(e) => updateForm('email', e.target.value)} placeholder="example@pharmacy.com" className={inputCls} />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">رقم الهاتف</label>
                  <input type="tel" value={form.phone} onChange={(e) => updateForm('phone', e.target.value)} placeholder="01XXXXXXXXX" className={inputCls} />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">العنوان</label>
                <input type="text" value={form.address} onChange={(e) => updateForm('address', e.target.value)} placeholder="الحي، المدينة، الشارع" className={inputCls} />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">وصف الصيدلية</label>
                <textarea value={form.description} onChange={(e) => updateForm('description', e.target.value)} placeholder="وصف مختصر عن الصيدلية وخدماتها" rows={3} className={`${inputCls} resize-none`} />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">ساعة الفتح</label>
                  <input type="time" value={form.working_hours_start} onChange={(e) => updateForm('working_hours_start', e.target.value)} className={inputCls} />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">ساعة الإغلاق</label>
                  <input type="time" value={form.working_hours_end} onChange={(e) => updateForm('working_hours_end', e.target.value)} className={inputCls} />
                </div>
              </div>

              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-100">
                <div>
                  <p className="font-medium text-gray-800 text-sm">خدمة التوصيل</p>
                  <p className="text-gray-400 text-xs mt-0.5">هل توفر الصيدلية خدمة التوصيل للمنازل؟</p>
                </div>
                <button onClick={() => updateForm('delivery_available', !form.delivery_available)} className={`relative w-12 h-6 rounded-full transition-colors ${form.delivery_available ? 'bg-green-500' : 'bg-gray-300'}`}>
                  <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all ${form.delivery_available ? 'right-0.5' : 'left-0.5'}`} />
                </button>
              </div>

              {form.delivery_available && (
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">رسوم التوصيل (جنيه)</label>
                  <input type="number" value={form.delivery_fee} onChange={(e) => updateForm('delivery_fee', Number(e.target.value))} min={0} placeholder="0" className={inputCls} />
                </div>
              )}

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">شعار الصيدلية (رابط الصورة)</label>
                <input type="url" value={form.logo} onChange={(e) => updateForm('logo', e.target.value)} placeholder="https://..." className={inputCls} />
                {form.logo && <img src={form.logo} alt="preview" className="mt-2 w-12 h-12 rounded-full object-cover border border-gray-200" />}
              </div>

              <div className="flex items-center gap-3 pt-4 border-t border-gray-200">
                <button onClick={handleSave} disabled={!form.name.trim() || !form.license_number.trim() || saving} className="flex-1 bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700 transition font-semibold text-sm disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                  {saving && <Loader2 size={16} className="animate-spin" />}
                  {saving ? 'جاري الحفظ...' : modal === 'add' ? 'إضافة الصيدلية' : 'حفظ التغييرات'}
                </button>
                <button onClick={closeModal} className="flex-1 bg-gray-100 text-gray-700 px-6 py-3 rounded-xl hover:bg-gray-200 transition font-semibold text-sm">إلغاء</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {modal === 'view' && selected && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={(e) => e.target === e.currentTarget && closeModal()}>
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto" dir="rtl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h3 className="font-bold text-gray-900">تفاصيل الصيدلية</h3>
              <button onClick={closeModal} className="text-gray-400 hover:text-gray-600 transition"><X size={20} /></button>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl overflow-hidden bg-gray-100 flex-shrink-0 flex items-center justify-center">
                  {selected.logo ? <img src={selected.logo} alt={selected.name} className="w-full h-full object-cover" /> : <Building2 size={24} className="text-gray-400" />}
                </div>
                <div>
                  <h4 className="text-xl font-bold text-gray-900">{selected.name}</h4>
                  <p className="text-gray-400 text-sm">{selected.license_number}</p>
                  <span className={`inline-block mt-1 text-xs font-medium px-2.5 py-0.5 rounded-full ${selected.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-500'}`}>
                    {selected.is_active ? 'نشط' : 'معطل'}
                  </span>
                </div>
              </div>
              {[
                { icon: <Mail size={15} />, label: 'البريد الإلكتروني', val: selected.email },
                { icon: <Phone size={15} />, label: 'الهاتف', val: selected.phone },
                { icon: <MapPin size={15} />, label: 'العنوان', val: selected.address },
                { icon: <Clock size={15} />, label: 'ساعات العمل', val: `${selected.working_hours_start} - ${selected.working_hours_end}` },
                { icon: <Truck size={15} />, label: 'خدمة التوصيل', val: selected.delivery_available ? `نعم • رسوم ${selected.delivery_fee} ج` : 'لا' },
                { icon: <Wallet size={15} />, label: 'رصيد المحفظة', val: `${selected.wallet_balance.toLocaleString('ar-EG')} جنيه` },
              ].map((row, i) => row.val && (
                <div key={i} className="flex items-start gap-3 text-sm">
                  <div className="mt-0.5 text-gray-400">{row.icon}</div>
                  <div><span className="text-gray-400">{row.label}: </span><span className="text-gray-800 font-medium">{row.val}</span></div>
                </div>
              ))}
            </div>
            <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex justify-between items-center">
              <button onClick={() => navigate(`/pharmacy/${selected.id}`)} className="flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-700 font-medium">
                <ExternalLink size={14} />فتح الصفحة العامة
              </button>
              <button onClick={closeModal} className="px-5 py-2 rounded-xl border border-gray-200 text-gray-600 text-sm font-medium hover:bg-gray-100 transition">إغلاق</button>
            </div>
          </div>
        </div>
      )}

      {modal === 'delete' && selected && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6" dir="rtl">
            <div className="text-center mb-6">
              <div className="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4"><AlertTriangle size={28} className="text-red-500" /></div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">تأكيد الحذف</h3>
              <p className="text-gray-600 text-sm">هل أنت متأكد من حذف صيدلية <span className="font-semibold">{selected.name}</span>؟</p>
              <div className="flex items-center gap-2 justify-center mt-3 bg-red-50 border border-red-100 rounded-xl px-4 py-2.5">
                <XCircle size={15} className="text-red-400 flex-shrink-0" />
                <p className="text-red-600 text-xs">سيتم حذف جميع بيانات الصيدلية بشكل نهائي</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button onClick={closeModal} className="flex-1 py-2 rounded-xl border border-gray-200 text-gray-600 text-sm font-medium hover:bg-gray-100 transition">إلغاء</button>
              <button onClick={handleDelete} disabled={saving} className="flex-1 py-2 bg-red-500 hover:bg-red-400 text-white text-sm font-medium rounded-xl transition disabled:opacity-50 flex items-center justify-center gap-2">
                {saving ? <Loader2 size={15} className="animate-spin" /> : <Trash2 size={15} />}
                {saving ? 'جاري الحذف...' : 'نعم، حذف'}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};
