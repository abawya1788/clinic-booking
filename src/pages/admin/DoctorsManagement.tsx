import React, { useState, useEffect, useMemo } from 'react';
import { AdminLayout } from '../../components/AdminLayout';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import {
  Stethoscope, Search, Plus, Eye, Pencil, Trash2, Power, X,
  Star, Users, Building2, DollarSign, ExternalLink, Copy,
  CheckCircle, Loader2, AlertTriangle, XCircle, Phone, Mail,
} from 'lucide-react';

interface Doctor {
  id: string;
  name: string;
  specialty: string;
  clinic_name: string;
  consultation_fee: number;
  patients_count: number;
  rating: number;
  bio: string;
  phone: string;
  email: string;
  avatar: string;
  is_active: boolean;
  created_at: string;
}

type FormData = {
  name: string;
  specialty: string;
  clinic_name: string;
  consultation_fee: string;
  bio: string;
  phone: string;
  email: string;
  avatar: string;
};

const EMPTY_FORM: FormData = {
  name: '',
  specialty: 'قلب وأوعية دموية',
  clinic_name: '',
  consultation_fee: '',
  bio: '',
  phone: '',
  email: '',
  avatar: '',
};

const SPECIALTIES = [
  'قلب وأوعية دموية',
  'أطفال',
  'عظام ومفاصل',
  'جلدية وتجميل',
  'نساء وتوليد',
  'باطنة وجهاز هضمي',
  'مسالك بولية',
  'عيون',
  'أنف وأذن وحنجرة',
  'أسنان',
  'نفسية وعصبية',
  'جراحة عامة',
];

const inputCls =
  'w-full border border-gray-300 rounded-lg px-4 py-3 text-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder:text-gray-400 bg-white';

const StarRating: React.FC<{ rating: number }> = ({ rating }) => (
  <div className="flex items-center gap-1">
    {[1, 2, 3, 4, 5].map((star) => (
      <Star key={star} size={13} className={star <= Math.round(rating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'} />
    ))}
    <span className="text-sm font-semibold text-gray-700 mr-1">{rating > 0 ? rating.toFixed(1) : '—'}</span>
  </div>
);

const getInitials = (name: string) => name.replace('د. ', '').charAt(0);

type ModalType = 'add' | 'edit' | 'view' | 'delete' | null;

export const DoctorsManagement: React.FC = () => {
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [modal, setModal] = useState<ModalType>(null);
  const [selected, setSelected] = useState<Doctor | null>(null);
  const [form, setForm] = useState<FormData>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState<{ id: string; name: string } | null>(null);
  const [copied, setCopied] = useState(false);

  const fetchDoctors = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('doctors')
      .select('*')
      .order('created_at', { ascending: false });
    setDoctors(data || []);
    setLoading(false);
  };

  useEffect(() => { fetchDoctors(); }, []);

  const filtered = useMemo(() => {
    const q = searchTerm.toLowerCase();
    if (!q) return doctors;
    return doctors.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.specialty.toLowerCase().includes(q) ||
        d.clinic_name.toLowerCase().includes(q)
    );
  }, [doctors, searchTerm]);

  const stats = useMemo(() => ({
    total: doctors.length,
    active: doctors.filter((d) => d.is_active).length,
    avgRating: doctors.length > 0
      ? (doctors.reduce((s, d) => s + (d.rating || 0), 0) / doctors.length).toFixed(1)
      : '0.0',
  }), [doctors]);

  const openAdd = () => { setForm(EMPTY_FORM); setModal('add'); };
  const openEdit = (d: Doctor) => {
    setSelected(d);
    setForm({ name: d.name, specialty: d.specialty, clinic_name: d.clinic_name, consultation_fee: String(d.consultation_fee), bio: d.bio, phone: d.phone, email: d.email, avatar: d.avatar });
    setModal('edit');
  };
  const openView = (d: Doctor) => { setSelected(d); setModal('view'); };
  const openDelete = (d: Doctor) => { setSelected(d); setModal('delete'); };
  const closeModal = () => { setModal(null); setSelected(null); };

  const handleSave = async () => {
    if (!form.name.trim() || !form.consultation_fee) return;
    setSaving(true);

    const payload = {
      name: form.name.trim(),
      specialty: form.specialty,
      clinic_name: form.clinic_name.trim(),
      consultation_fee: Number(form.consultation_fee),
      bio: form.bio.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      avatar: form.avatar.trim(),
    };

    if (modal === 'add') {
      const { data, error } = await supabase.from('doctors').insert([payload]).select().single();
      setSaving(false);
      if (!error && data) {
        closeModal();
        await fetchDoctors();
        setSuccessMessage({ id: data.id, name: data.name });
      }
    } else if (modal === 'edit' && selected) {
      await supabase.from('doctors').update(payload).eq('id', selected.id);
      setSaving(false);
      closeModal();
      await fetchDoctors();
    }
  };

  const handleDelete = async () => {
    if (!selected) return;
    setSaving(true);
    await supabase.from('doctors').delete().eq('id', selected.id);
    setSaving(false);
    closeModal();
    await fetchDoctors();
  };

  const toggleActive = async (d: Doctor) => {
    await supabase.from('doctors').update({ is_active: !d.is_active }).eq('id', d.id);
    await fetchDoctors();
  };

  const copyLink = (id: string) => {
    navigator.clipboard.writeText(`${window.location.origin}/dr/${id}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <AdminLayout>
      <div className="space-y-6" dir="rtl">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-1">إدارة الأطباء</h2>
            <p className="text-gray-500 text-sm">إدارة ومراقبة جميع الأطباء المسجلين في المنصة</p>
          </div>
          <button
            onClick={openAdd}
            className="flex items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-xl hover:bg-blue-700 transition font-semibold text-sm shadow-sm"
          >
            <Plus size={18} />
            إضافة دكتور جديد
          </button>
        </div>

        {successMessage && (
          <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-start gap-3">
            <CheckCircle size={20} className="text-green-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-semibold text-green-800 text-sm">تم إضافة الدكتور بنجاح!</p>
              <p className="text-green-700 text-sm mt-1">
                رابط الصفحة العامة لـ <span className="font-bold">{successMessage.name}</span>:
                <span className="mx-2 font-mono bg-green-100 px-2 py-0.5 rounded text-green-900 text-xs">/dr/{successMessage.id}</span>
              </p>
              <div className="flex items-center gap-2 mt-2">
                <button onClick={() => navigate(`/dr/${successMessage.id}`)} className="flex items-center gap-1.5 text-xs bg-green-600 text-white px-3 py-1.5 rounded-lg hover:bg-green-700 transition">
                  <ExternalLink size={12} />فتح الصفحة
                </button>
                <button onClick={() => copyLink(successMessage.id)} className="flex items-center gap-1.5 text-xs bg-white border border-green-300 text-green-700 px-3 py-1.5 rounded-lg hover:bg-green-50 transition">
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

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm flex items-center gap-4">
            <div className="w-11 h-11 bg-blue-50 rounded-xl flex items-center justify-center">
              <Stethoscope size={22} className="text-blue-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-800">{stats.total}</div>
              <div className="text-sm text-gray-500">إجمالي الأطباء</div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm flex items-center gap-4">
            <div className="w-11 h-11 bg-green-50 rounded-xl flex items-center justify-center">
              <Power size={22} className="text-green-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-800">{stats.active}</div>
              <div className="text-sm text-gray-500">أطباء نشطون</div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm flex items-center gap-4">
            <div className="w-11 h-11 bg-yellow-50 rounded-xl flex items-center justify-center">
              <Star size={22} className="text-yellow-500" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-800">{stats.avgRating}</div>
              <div className="text-sm text-gray-500">متوسط التقييم</div>
            </div>
          </div>
        </div>

        <div className="relative">
          <Search className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="البحث عن دكتور (بالاسم أو التخصص أو العيادة)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pr-11 pl-4 py-3 border border-gray-200 rounded-xl text-sm text-gray-700 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-400 bg-white"
          />
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-right py-3 px-4 text-gray-500 font-medium">الدكتور</th>
                  <th className="text-right py-3 px-4 text-gray-500 font-medium">التخصص</th>
                  <th className="text-right py-3 px-4 text-gray-500 font-medium">العيادة</th>
                  <th className="text-right py-3 px-4 text-gray-500 font-medium">سعر الكشف</th>
                  <th className="text-center py-3 px-4 text-gray-500 font-medium">المرضى</th>
                  <th className="text-right py-3 px-4 text-gray-500 font-medium">التقييم</th>
                  <th className="text-center py-3 px-4 text-gray-500 font-medium">الحالة</th>
                  <th className="text-center py-3 px-4 text-gray-500 font-medium">إجراءات</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 && !loading ? (
                  <tr>
                    <td colSpan={8} className="py-16 text-center text-gray-400">
                      <Stethoscope size={40} className="mx-auto mb-3 text-gray-200" />
                      لم يتم العثور على أطباء
                    </td>
                  </tr>
                ) : (
                  filtered.map((doctor, idx) => (
                    <tr key={doctor.id} className={`border-b border-gray-50 last:border-0 hover:bg-gray-50/60 transition-colors ${idx % 2 === 1 ? 'bg-gray-50/30' : 'bg-white'}`}>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full overflow-hidden bg-blue-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                            {doctor.avatar ? (
                              <img src={doctor.avatar} alt={doctor.name} className="w-full h-full object-cover" />
                            ) : (
                              getInitials(doctor.name)
                            )}
                          </div>
                          <div>
                            <div className="font-semibold text-gray-800">{doctor.name}</div>
                            <div className="text-xs text-gray-400">{doctor.email || `#${doctor.id.slice(0, 8)}`}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center gap-1 bg-blue-50 text-blue-700 text-xs font-semibold px-2.5 py-1 rounded-full">
                          <Stethoscope size={11} />
                          {doctor.specialty}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1.5 text-xs text-gray-700">
                          <Building2 size={12} className="text-gray-400" />
                          {doctor.clinic_name || '—'}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1 text-xs font-bold text-green-600">
                          <DollarSign size={12} />
                          {doctor.consultation_fee} ج.م
                        </div>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <div className="flex items-center justify-center gap-1 text-sm font-semibold text-gray-800">
                          <Users size={13} className="text-gray-400" />
                          {doctor.patients_count}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        {doctor.rating > 0 ? <StarRating rating={doctor.rating} /> : <span className="text-xs text-gray-400">لا يوجد</span>}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold ${doctor.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                          {doctor.is_active ? 'نشط' : 'معطل'}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-center gap-1">
                          <button onClick={() => openView(doctor)} title="عرض" className="p-1.5 text-blue-500 hover:bg-blue-50 rounded-lg transition"><Eye size={15} /></button>
                          <button onClick={() => navigate(`/dr/${doctor.id}`)} title="الصفحة العامة" className="p-1.5 text-gray-500 hover:bg-gray-100 rounded-lg transition"><ExternalLink size={15} /></button>
                          <button onClick={() => openEdit(doctor)} title="تعديل" className="p-1.5 text-gray-500 hover:bg-gray-100 rounded-lg transition"><Pencil size={15} /></button>
                          <button
                            onClick={() => toggleActive(doctor)}
                            title={doctor.is_active ? 'تعطيل' : 'تفعيل'}
                            className={`p-1.5 rounded-lg transition ${doctor.is_active ? 'text-orange-500 hover:bg-orange-50' : 'text-green-500 hover:bg-green-50'}`}
                          >
                            <Power size={15} />
                          </button>
                          <button onClick={() => openDelete(doctor)} title="حذف" className="p-1.5 text-red-400 hover:bg-red-50 rounded-lg transition"><Trash2 size={15} /></button>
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
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto" dir="rtl">
            <div className="sticky top-0 bg-white border-b border-gray-200 p-5 flex items-center justify-between z-10">
              <h3 className="text-xl font-bold text-gray-800">
                {modal === 'add' ? 'إضافة دكتور جديد' : 'تعديل بيانات الدكتور'}
              </h3>
              <button onClick={closeModal} className="p-2 hover:bg-gray-100 rounded-lg transition text-gray-500"><X size={20} /></button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">اسم الدكتور *</label>
                <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputCls} placeholder="د. الاسم الكامل" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">التخصص</label>
                  <select value={form.specialty} onChange={(e) => setForm({ ...form, specialty: e.target.value })} className={inputCls}>
                    {SPECIALTIES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">سعر الكشف (ج.م) *</label>
                  <input type="number" min="0" value={form.consultation_fee} onChange={(e) => setForm({ ...form, consultation_fee: e.target.value })} className={inputCls} placeholder="0" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">العيادة التابع لها</label>
                <input type="text" value={form.clinic_name} onChange={(e) => setForm({ ...form, clinic_name: e.target.value })} className={inputCls} placeholder="اسم العيادة" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">رقم الهاتف</label>
                  <input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={inputCls} placeholder="05xxxxxxxx" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">البريد الإلكتروني</label>
                  <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={inputCls} placeholder="doctor@email.com" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">نبذة عن الدكتور</label>
                <textarea rows={3} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} className={`${inputCls} resize-none`} placeholder="خبرة الدكتور وتخصصاته..." />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">صورة الدكتور (رابط)</label>
                <input type="url" value={form.avatar} onChange={(e) => setForm({ ...form, avatar: e.target.value })} className={inputCls} placeholder="https://..." />
              </div>

              <div className="flex items-center gap-3 pt-4 border-t border-gray-200">
                <button
                  onClick={handleSave}
                  disabled={!form.name.trim() || !form.consultation_fee || saving}
                  className="flex-1 bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700 transition font-semibold text-sm disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {saving && <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />}
                  {saving ? 'جاري الحفظ...' : modal === 'add' ? 'إضافة الدكتور' : 'حفظ التغييرات'}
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
              <h3 className="font-bold text-gray-900">تفاصيل الدكتور</h3>
              <button onClick={closeModal} className="text-gray-400 hover:text-gray-600 transition"><X size={20} /></button>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-2xl overflow-hidden">
                  {selected.avatar ? <img src={selected.avatar} alt={selected.name} className="w-full h-full object-cover" /> : getInitials(selected.name)}
                </div>
                <div>
                  <h4 className="text-xl font-bold text-gray-900">{selected.name}</h4>
                  <p className="text-gray-500 text-sm">{selected.specialty}</p>
                  <span className={`inline-block mt-1 text-xs font-medium px-2.5 py-0.5 rounded-full ${selected.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-500'}`}>
                    {selected.is_active ? 'نشط' : 'معطل'}
                  </span>
                </div>
              </div>
              {selected.bio && <p className="text-gray-600 text-sm leading-relaxed bg-gray-50 rounded-xl px-4 py-3">{selected.bio}</p>}
              <div className="space-y-2.5">
                {selected.clinic_name && <div className="flex items-center gap-3 text-sm"><span className="text-gray-400 w-28">العيادة:</span><span className="text-gray-800 font-medium flex items-center gap-1"><Building2 size={13} className="text-gray-400" />{selected.clinic_name}</span></div>}
                <div className="flex items-center gap-3 text-sm"><span className="text-gray-400 w-28">سعر الكشف:</span><span className="text-gray-800 font-medium flex items-center gap-1"><DollarSign size={13} className="text-green-500" />{selected.consultation_fee} ج.م</span></div>
                {selected.phone && <div className="flex items-center gap-3 text-sm"><span className="text-gray-400 w-28">الهاتف:</span><span className="text-gray-800 font-medium flex items-center gap-1"><Phone size={13} className="text-gray-400" />{selected.phone}</span></div>}
                {selected.email && <div className="flex items-center gap-3 text-sm"><span className="text-gray-400 w-28">البريد:</span><span className="text-gray-800 font-medium flex items-center gap-1"><Mail size={13} className="text-gray-400" />{selected.email}</span></div>}
                <div className="flex items-center gap-3 text-sm"><span className="text-gray-400 w-28">عدد المرضى:</span><span className="text-gray-800 font-medium flex items-center gap-1"><Users size={13} className="text-gray-400" />{selected.patients_count}</span></div>
                <div className="flex items-center gap-3 text-sm"><span className="text-gray-400 w-28">التقييم:</span>{selected.rating > 0 ? <StarRating rating={selected.rating} /> : <span className="text-gray-400 text-xs">لا يوجد</span>}</div>
                <div className="flex items-center gap-3 text-sm"><span className="text-gray-400 w-28">الرابط العام:</span><button onClick={() => navigate(`/dr/${selected.id}`)} className="text-blue-500 hover:underline flex items-center gap-1 text-xs font-mono">/dr/{selected.id.slice(0, 8)}... <ExternalLink size={11} /></button></div>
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
              <p className="text-gray-600 text-sm">هل أنت متأكد من حذف الدكتور <span className="font-bold">{selected.name}</span>؟</p>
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
