import React, { useState, useEffect } from 'react';
import { AdminLayout } from '../../components/AdminLayout';
import { useNavigate } from 'react-router-dom';
import {
  Search, Plus, Eye, Pencil, Trash2, Power, X,
  MapPin, Phone, Mail, Clock, Home, FlaskConical,
  AlertTriangle, CheckCircle, XCircle, Wallet,
  ExternalLink, Copy, Loader2,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface Laboratory {
  id: string;
  name: string;
  license_number: string;
  email: string;
  address: string;
  phone: string;
  home_sample_collection: boolean;
  sample_collection_fee: number;
  wallet_balance: number;
  is_active: boolean;
  logo: string;
  working_hours_start: string;
  working_hours_end: string;
  tests_offered: string[];
  description: string;
}

const inputCls = 'w-full border border-gray-300 rounded-lg px-4 py-3 text-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder:text-gray-400 bg-white';

const EMPTY_FORM = {
  name: '',
  license_number: '',
  email: '',
  address: '',
  phone: '',
  home_sample_collection: false,
  sample_collection_fee: 0,
  is_active: true,
  logo: '',
  working_hours_start: '09:00',
  working_hours_end: '18:00',
  tests_offered_raw: '',
  description: '',
};

export const LaboratoriesManagement: React.FC = () => {
  const navigate = useNavigate();
  const [labs, setLabs] = useState<Laboratory[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [modal, setModal] = useState<'add' | 'edit' | 'view' | 'delete' | null>(null);
  const [selected, setSelected] = useState<Laboratory | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState<{ id: string; name: string } | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetchLabs();
  }, []);

  const fetchLabs = async () => {
    setLoading(true);
    const { data } = await supabase.from('laboratories').select('*').order('created_at', { ascending: false });
    setLabs(data || []);
    setLoading(false);
  };

  const filtered = labs.filter(
    (l) =>
      l.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      l.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
      l.phone.includes(searchTerm)
  );

  const stats = {
    total: labs.length,
    active: labs.filter((l) => l.is_active).length,
    homeService: labs.filter((l) => l.home_sample_collection).length,
  };

  const parseTests = (raw: string) =>
    raw.split(/[\n,]/).map((t) => t.trim()).filter(Boolean);

  const handleSave = async () => {
    if (!form.name.trim() || !form.license_number.trim()) return;
    setSaving(true);

    const payload = {
      name: form.name,
      license_number: form.license_number,
      email: form.email,
      address: form.address,
      phone: form.phone,
      home_sample_collection: form.home_sample_collection,
      sample_collection_fee: form.sample_collection_fee,
      is_active: form.is_active,
      logo: form.logo,
      working_hours_start: form.working_hours_start,
      working_hours_end: form.working_hours_end,
      tests_offered: parseTests(form.tests_offered_raw),
      description: form.description,
    };

    if (modal === 'add') {
      const { data, error } = await supabase.from('laboratories').insert([payload]).select().single();
      if (!error && data) {
        setLabs((prev) => [data, ...prev]);
        setModal(null);
        setForm(EMPTY_FORM);
        setSuccessMsg({ id: data.id, name: data.name });
      }
    } else if (modal === 'edit' && selected) {
      const { data, error } = await supabase.from('laboratories').update(payload).eq('id', selected.id).select().single();
      if (!error && data) {
        setLabs((prev) => prev.map((l) => (l.id === selected.id ? data : l)));
        setModal(null);
        setSelected(null);
      }
    }
    setSaving(false);
  };

  const handleDelete = async () => {
    if (!selected) return;
    setSaving(true);
    await supabase.from('laboratories').delete().eq('id', selected.id);
    setLabs((prev) => prev.filter((l) => l.id !== selected.id));
    setSaving(false);
    setModal(null);
    setSelected(null);
  };

  const toggleActive = async (l: Laboratory) => {
    const { data } = await supabase.from('laboratories').update({ is_active: !l.is_active }).eq('id', l.id).select().single();
    if (data) setLabs((prev) => prev.map((lab) => (lab.id === l.id ? data : lab)));
  };

  const openEdit = (l: Laboratory) => {
    setSelected(l);
    setForm({
      name: l.name, license_number: l.license_number, email: l.email,
      address: l.address, phone: l.phone,
      home_sample_collection: l.home_sample_collection,
      sample_collection_fee: l.sample_collection_fee,
      is_active: l.is_active, logo: l.logo,
      working_hours_start: l.working_hours_start,
      working_hours_end: l.working_hours_end,
      tests_offered_raw: (l.tests_offered || []).join('\n'),
      description: l.description || '',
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
            <h2 className="text-2xl font-bold text-gray-900">إدارة المختبرات</h2>
            <p className="text-gray-500 text-sm mt-0.5">إدارة وإشراف على المختبرات الطبية المشتركة في المنصة</p>
          </div>
          <button onClick={openAdd} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium px-5 py-2.5 rounded-xl transition-colors shadow-sm">
            <Plus size={18} />
            إضافة مختبر جديد
          </button>
        </div>

        {successMsg && (
          <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-start gap-3">
            <CheckCircle size={20} className="text-green-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-semibold text-green-800 text-sm">تم إضافة المختبر بنجاح!</p>
              <p className="text-green-700 text-sm mt-1">
                رابط الصفحة العامة لـ <span className="font-bold">{successMsg.name}</span>:
                <span className="mx-2 font-mono bg-green-100 px-2 py-0.5 rounded text-green-900 text-xs">/laboratory/{successMsg.id}</span>
              </p>
              <div className="flex items-center gap-2 mt-2">
                <button onClick={() => navigate(`/laboratory/${successMsg.id}`)} className="flex items-center gap-1.5 text-xs bg-green-600 text-white px-3 py-1.5 rounded-lg hover:bg-green-700 transition">
                  <ExternalLink size={12} />فتح الصفحة
                </button>
                <button onClick={() => { navigator.clipboard.writeText(`${window.location.origin}/laboratory/${successMsg.id}`); setCopied(true); setTimeout(() => setCopied(false), 2000); }} className="flex items-center gap-1.5 text-xs bg-white border border-green-300 text-green-700 px-3 py-1.5 rounded-lg hover:bg-green-50 transition">
                  <Copy size={12} />{copied ? 'تم النسخ!' : 'نسخ الرابط'}
                </button>
                <button onClick={() => setSuccessMsg(null)} className="text-xs text-green-600 hover:text-green-800 underline mr-auto">إغلاق</button>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-3 gap-4">
          {[{ icon: <FlaskConical size={20} className="text-blue-500" />, label: 'إجمالي المختبرات', value: stats.total, cls: 'bg-blue-50 border-blue-100' },
            { icon: <CheckCircle size={20} className="text-green-500" />, label: 'المختبرات النشطة', value: stats.active, cls: 'bg-green-50 border-green-100' },
            { icon: <Home size={20} className="text-teal-500" />, label: 'خدمة منزلية', value: stats.homeService, cls: 'bg-teal-50 border-teal-100' }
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
                    <th className="text-right px-4 py-3 text-gray-500 font-medium">المختبر</th>
                    <th className="text-right px-4 py-3 text-gray-500 font-medium">العنوان</th>
                    <th className="text-right px-4 py-3 text-gray-500 font-medium">الهاتف</th>
                    <th className="text-center px-4 py-3 text-gray-500 font-medium">عينات منزلية</th>
                    <th className="text-center px-4 py-3 text-gray-500 font-medium">الحالة</th>
                    <th className="text-center px-4 py-3 text-gray-500 font-medium">الإجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr><td colSpan={6} className="py-16 text-center text-gray-400">
                      <FlaskConical size={40} className="mx-auto mb-3 text-gray-200" />لا توجد مختبرات مطابقة
                    </td></tr>
                  ) : (
                    filtered.map((lab, idx) => (
                      <tr key={lab.id} className={`border-b border-gray-50 last:border-0 hover:bg-gray-50/60 transition-colors ${idx % 2 === 1 ? 'bg-gray-50/30' : 'bg-white'}`}>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-100 flex items-center justify-center flex-shrink-0">
                              {lab.logo ? <img src={lab.logo} alt={lab.name} className="w-full h-full object-cover" /> : <FlaskConical size={18} className="text-gray-400" />}
                            </div>
                            <div>
                              <p className="font-semibold text-gray-800">{lab.name}</p>
                              <p className="text-gray-400 text-xs mt-0.5">{lab.license_number}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-gray-600 max-w-[160px] truncate">{lab.address}</td>
                        <td className="px-4 py-3 text-gray-600" style={{ direction: 'ltr' }}>{lab.phone}</td>
                        <td className="px-4 py-3 text-center">
                          {lab.home_sample_collection ? (
                            <span className="inline-flex items-center gap-1 bg-teal-100 text-teal-700 text-xs font-medium px-2.5 py-1 rounded-full"><Home size={12} />نعم</span>
                          ) : (
                            <span className="inline-block bg-gray-100 text-gray-500 text-xs font-medium px-2.5 py-1 rounded-full">لا</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-center">
                          {lab.is_active ? (
                            <span className="inline-block bg-green-100 text-green-700 text-xs font-medium px-2.5 py-1 rounded-full">نشط</span>
                          ) : (
                            <span className="inline-block bg-red-100 text-red-500 text-xs font-medium px-2.5 py-1 rounded-full">معطل</span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-center gap-1">
                            <button onClick={() => { setSelected(lab); setModal('view'); }} title="عرض" className="p-1.5 rounded-lg text-blue-500 hover:bg-blue-50 transition"><Eye size={15} /></button>
                            <button onClick={() => navigate(`/laboratory/${lab.id}`)} title="الصفحة العامة" className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 transition"><ExternalLink size={15} /></button>
                            <button onClick={() => openEdit(lab)} title="تعديل" className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 transition"><Pencil size={15} /></button>
                            <button onClick={() => toggleActive(lab)} title={lab.is_active ? 'تعطيل' : 'تفعيل'} className={`p-1.5 rounded-lg transition ${lab.is_active ? 'text-orange-500 hover:bg-orange-50' : 'text-green-500 hover:bg-green-50'}`}><Power size={15} /></button>
                            <button onClick={() => { setSelected(lab); setModal('delete'); }} title="حذف" className="p-1.5 rounded-lg text-red-400 hover:bg-red-50 transition"><Trash2 size={15} /></button>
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
              <h3 className="text-xl font-bold text-gray-800">{modal === 'add' ? 'إضافة مختبر جديد' : 'تعديل بيانات المختبر'}</h3>
              <button onClick={closeModal} className="p-2 hover:bg-gray-100 rounded-lg transition text-gray-500"><X size={20} /></button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">اسم المختبر *</label>
                  <input type="text" value={form.name} onChange={(e) => updateForm('name', e.target.value)} placeholder="اسم المختبر" className={inputCls} />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">رقم الترخيص *</label>
                  <input type="text" value={form.license_number} onChange={(e) => updateForm('license_number', e.target.value)} placeholder="LAB-2024-XXX" className={inputCls} />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">البريد الإلكتروني</label>
                  <input type="email" value={form.email} onChange={(e) => updateForm('email', e.target.value)} placeholder="example@lab.com" className={inputCls} />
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
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">وصف المختبر</label>
                <textarea value={form.description} onChange={(e) => updateForm('description', e.target.value)} placeholder="وصف مختصر عن المختبر وخدماته" rows={3} className={`${inputCls} resize-none`} />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">التحليلات المتاحة (كل تحليل في سطر أو مفصولة بفاصلة)</label>
                <textarea value={form.tests_offered_raw} onChange={(e) => updateForm('tests_offered_raw', e.target.value)} placeholder={"تحليل دم شامل\nالسكر التراكمي\nوظائف الكلى"} rows={4} className={`${inputCls} resize-none`} />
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
                  <p className="font-medium text-gray-800 text-sm">خدمة العينات المنزلية</p>
                  <p className="text-gray-400 text-xs mt-0.5">هل يوفر المختبر خدمة أخذ العينات في المنزل؟</p>
                </div>
                <button onClick={() => updateForm('home_sample_collection', !form.home_sample_collection)} className={`relative w-12 h-6 rounded-full transition-colors ${form.home_sample_collection ? 'bg-teal-500' : 'bg-gray-300'}`}>
                  <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all ${form.home_sample_collection ? 'right-0.5' : 'left-0.5'}`} />
                </button>
              </div>

              {form.home_sample_collection && (
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">رسوم الزيارة المنزلية (جنيه)</label>
                  <input type="number" value={form.sample_collection_fee} onChange={(e) => updateForm('sample_collection_fee', Number(e.target.value))} min={0} placeholder="0" className={inputCls} />
                </div>
              )}

              <div className="flex items-center gap-3 pt-4 border-t border-gray-200">
                <button onClick={handleSave} disabled={!form.name.trim() || !form.license_number.trim() || saving} className="flex-1 bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700 transition font-semibold text-sm disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                  {saving && <Loader2 size={16} className="animate-spin" />}
                  {saving ? 'جاري الحفظ...' : modal === 'add' ? 'إضافة المختبر' : 'حفظ التغييرات'}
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
              <h3 className="font-bold text-gray-900">تفاصيل المختبر</h3>
              <button onClick={closeModal} className="text-gray-400 hover:text-gray-600 transition"><X size={20} /></button>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl overflow-hidden bg-gray-100 flex-shrink-0 flex items-center justify-center">
                  {selected.logo ? <img src={selected.logo} alt={selected.name} className="w-full h-full object-cover" /> : <FlaskConical size={24} className="text-gray-400" />}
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
                { icon: <Mail size={15} />, label: 'البريد', val: selected.email },
                { icon: <Phone size={15} />, label: 'الهاتف', val: selected.phone },
                { icon: <MapPin size={15} />, label: 'العنوان', val: selected.address },
                { icon: <Clock size={15} />, label: 'ساعات العمل', val: `${selected.working_hours_start} - ${selected.working_hours_end}` },
                { icon: <Home size={15} />, label: 'عينات منزلية', val: selected.home_sample_collection ? `نعم • رسوم ${selected.sample_collection_fee} ج` : 'لا' },
              ].map((row, i) => row.val && (
                <div key={i} className="flex items-start gap-3 text-sm">
                  <div className="mt-0.5 text-gray-400">{row.icon}</div>
                  <div><span className="text-gray-400">{row.label}: </span><span className="text-gray-800 font-medium">{row.val}</span></div>
                </div>
              ))}
              {selected.tests_offered?.length > 0 && (
                <div className="mt-2">
                  <p className="text-sm text-gray-500 mb-2">التحليلات المتاحة:</p>
                  <div className="flex flex-wrap gap-1.5">
                    {selected.tests_offered.map((t, i) => (
                      <span key={i} className="bg-teal-50 text-teal-700 text-xs px-2.5 py-1 rounded-full border border-teal-100">{t}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex justify-between items-center">
              <button onClick={() => navigate(`/laboratory/${selected.id}`)} className="flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-700 font-medium">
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
              <p className="text-gray-600 text-sm">هل أنت متأكد من حذف مختبر <span className="font-semibold">{selected.name}</span>؟</p>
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
