import React, { useState, useEffect, useCallback, useRef } from 'react';
import { ClinicLayout } from '../../components/ClinicLayout';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { Stethoscope, Plus, Pencil, Trash2, X, CheckCircle, Users, Mail, Phone, Search, Star, MessageCircle, Send, Upload, AlertCircle, ChevronDown, CircleUser as UserCircle } from 'lucide-react';

const SPECIALTIES = [
  'قلب',
  'أسنان',
  'أطفال',
  'عظام',
  'جلدية',
  'نفسية',
  'أنف وأذن وحنجرة',
];

interface DoctorRow {
  id: string;
  name: string;
  email: string;
  phone: string;
  specialty: string;
  consultation_fee: number;
  patients_count: number;
  rating: number;
  status: 'active' | 'inactive';
  profile_photo: string | null;
  doctor_profile_id: string | null;
  user_id: string | null;
}

interface ChatMessage {
  id: string;
  sender_id: string;
  receiver_id: string;
  message_text: string;
  created_at: string;
}

interface InviteForm {
  name: string;
  email: string;
  phone: string;
  specialty: string;
  consultation_fee: string;
  photoFile: File | null;
}

const EMPTY_INVITE: InviteForm = {
  name: '',
  email: '',
  phone: '',
  specialty: SPECIALTIES[0],
  consultation_fee: '',
  photoFile: null,
};

const MOCK_DOCTORS: DoctorRow[] = [
  {
    id: '1', name: 'د. أحمد علي', email: 'ahmed.ali@example.com', phone: '01001234567',
    specialty: 'قلب', consultation_fee: 200, patients_count: 150, rating: 4.8,
    status: 'active', profile_photo: 'https://images.pexels.com/photos/5215024/pexels-photo-5215024.jpeg?auto=compress&cs=tinysrgb&w=80',
    doctor_profile_id: null, user_id: null,
  },
  {
    id: '2', name: 'د. سارة محمد', email: 'sara.m@example.com', phone: '01007654321',
    specialty: 'أطفال', consultation_fee: 150, patients_count: 200, rating: 4.9,
    status: 'active', profile_photo: 'https://images.pexels.com/photos/5214958/pexels-photo-5214958.jpeg?auto=compress&cs=tinysrgb&w=80',
    doctor_profile_id: null, user_id: null,
  },
  {
    id: '3', name: 'د. محمود حسن', email: 'mahmoud.h@example.com', phone: '01009876543',
    specialty: 'عظام', consultation_fee: 250, patients_count: 100, rating: 4.7,
    status: 'inactive', profile_photo: 'https://images.pexels.com/photos/5452293/pexels-photo-5452293.jpeg?auto=compress&cs=tinysrgb&w=80',
    doctor_profile_id: null, user_id: null,
  },
];

const StarRating: React.FC<{ rating: number }> = ({ rating }) => {
  const full = Math.floor(rating);
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          size={13}
          className={i <= full ? 'text-yellow-400 fill-yellow-400' : 'text-white/20 fill-white/5'}
        />
      ))}
      <span className="text-xs text-white/50 mr-1">{rating.toFixed(1)}</span>
    </div>
  );
};

export const ClinicDoctors: React.FC = () => {
  const { user } = useAuth();

  const [doctors, setDoctors] = useState<DoctorRow[]>(MOCK_DOCTORS);
  const [search, setSearch] = useState('');
  const [clinicId, setClinicId] = useState<string | null>(null);

  const [showInvite, setShowInvite] = useState(false);
  const [inviteForm, setInviteForm] = useState<InviteForm>(EMPTY_INVITE);
  const [inviteLoading, setInviteLoading] = useState(false);
  const [inviteSuccess, setInviteSuccess] = useState(false);
  const [inviteError, setInviteError] = useState('');

  const [showEdit, setShowEdit] = useState(false);
  const [editDoctor, setEditDoctor] = useState<DoctorRow | null>(null);
  const [editForm, setEditForm] = useState<Partial<DoctorRow>>({});
  const [editLoading, setEditLoading] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<DoctorRow | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const [chatDoctor, setChatDoctor] = useState<DoctorRow | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatText, setChatText] = useState('');
  const [chatSending, setChatSending] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const [toast, setToast] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

  const showToast = (type: 'success' | 'error', msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchDoctors = useCallback(async () => {
    if (!user) return;
    try {
      const { data: clinic } = await supabase
        .from('clinic_profiles')
        .select('id')
        .eq('user_id', user.id)
        .maybeSingle();

      if (!clinic) return;
      setClinicId(clinic.id);

      const { data: links } = await supabase
        .from('doctor_clinic')
        .select('id, status, doctor_id, doctor_profiles(id, user_id, specialty, consultation_fee, profile_photo, users(name, email, phone, is_active))')
        .eq('clinic_id', clinic.id);

      if (links && links.length > 0) {
        const rows: DoctorRow[] = links.map((l: any) => {
          const dp = l.doctor_profiles;
          const u = dp?.users;
          return {
            id: l.id,
            name: u?.name || 'دكتور',
            email: u?.email || '',
            phone: u?.phone || '',
            specialty: dp?.specialty || '',
            consultation_fee: Number(dp?.consultation_fee || 0),
            patients_count: 0,
            rating: 0,
            status: (l.status === 'active' || u?.is_active) ? 'active' : 'inactive',
            profile_photo: dp?.profile_photo || null,
            doctor_profile_id: dp?.id || null,
            user_id: dp?.user_id || null,
          };
        });
        setDoctors(rows);
      }
    } catch (err) {
      console.error(err);
    }
  }, [user]);

  useEffect(() => {
    fetchDoctors();
  }, [fetchDoctors]);

  useEffect(() => {
    if (chatDoctor && chatDoctor.user_id && user) {
      loadMessages(chatDoctor.user_id);
    }
  }, [chatDoctor]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  const loadMessages = async (doctorUserId: string) => {
    if (!user) return;
    const { data } = await supabase
      .from('messages')
      .select('*')
      .or(`and(sender_id.eq.${user.id},receiver_id.eq.${doctorUserId}),and(sender_id.eq.${doctorUserId},receiver_id.eq.${user.id})`)
      .order('created_at', { ascending: true })
      .limit(50);
    setChatMessages(data || []);
  };

  const handleInvite = async () => {
    if (!inviteForm.email.trim()) { setInviteError('البريد الإلكتروني مطلوب'); return; }
    if (!inviteForm.name.trim()) { setInviteError('الاسم مطلوب'); return; }
    setInviteError('');
    setInviteLoading(true);
    try {
      let photoUrl = '';
      if (inviteForm.photoFile) {
        const ext = inviteForm.photoFile.name.split('.').pop();
        const path = `doctor-photos/${Date.now()}.${ext}`;
        const { error: upErr } = await supabase.storage.from('appointments').upload(path, inviteForm.photoFile);
        if (!upErr) {
          const { data: urlData } = supabase.storage.from('appointments').getPublicUrl(path);
          photoUrl = urlData.publicUrl;
        }
      }

      await supabase.from('doctor_invitations').insert({
        clinic_id: clinicId,
        invited_by: user!.id,
        name: inviteForm.name.trim(),
        email: inviteForm.email.trim(),
        phone: inviteForm.phone.trim() || null,
        specialty: inviteForm.specialty,
        consultation_fee: Number(inviteForm.consultation_fee) || 0,
        profile_photo: photoUrl || null,
        status: 'pending',
      });

      setInviteSuccess(true);
      setTimeout(() => {
        setShowInvite(false);
        setInviteSuccess(false);
        setInviteForm(EMPTY_INVITE);
      }, 2500);
    } catch (err) {
      console.error(err);
      setInviteError('حدث خطأ أثناء إرسال الدعوة');
    } finally {
      setInviteLoading(false);
    }
  };

  const openEdit = (doc: DoctorRow) => {
    setEditDoctor(doc);
    setEditForm({
      name: doc.name,
      specialty: doc.specialty,
      consultation_fee: doc.consultation_fee,
      phone: doc.phone,
      status: doc.status,
    });
    setShowEdit(true);
  };

  const handleEdit = async () => {
    if (!editDoctor) return;
    setEditLoading(true);
    try {
      if (editDoctor.doctor_profile_id) {
        await supabase.from('doctor_profiles').update({
          specialty: editForm.specialty,
          consultation_fee: editForm.consultation_fee,
        }).eq('id', editDoctor.doctor_profile_id);

        if (editDoctor.user_id) {
          await supabase.from('users').update({
            name: editForm.name,
            phone: editForm.phone,
            is_active: editForm.status === 'active',
          }).eq('id', editDoctor.user_id);
        }
        fetchDoctors();
      } else {
        setDoctors((prev) =>
          prev.map((d) => d.id === editDoctor.id ? { ...d, ...editForm } as DoctorRow : d)
        );
      }
      setShowEdit(false);
      showToast('success', 'تم تحديث بيانات الدكتور بنجاح');
    } catch (err) {
      console.error(err);
      showToast('error', 'حدث خطأ أثناء التحديث');
    } finally {
      setEditLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    try {
      if (deleteTarget.doctor_profile_id && clinicId) {
        await supabase.from('doctor_clinic').delete()
          .eq('clinic_id', clinicId)
          .eq('doctor_id', deleteTarget.doctor_profile_id);
        fetchDoctors();
      } else {
        setDoctors((prev) => prev.filter((d) => d.id !== deleteTarget.id));
      }
      showToast('success', `تم إزالة ${deleteTarget.name} من العيادة`);
    } catch (err) {
      console.error(err);
      showToast('error', 'حدث خطأ أثناء الحذف');
    } finally {
      setDeleteLoading(false);
      setDeleteTarget(null);
    }
  };

  const sendMessage = async () => {
    if (!chatText.trim() || !chatDoctor || !user) return;
    if (!chatDoctor.user_id) {
      setChatMessages((prev) => [
        ...prev,
        { id: Date.now().toString(), sender_id: user.id, receiver_id: 'mock', message_text: chatText.trim(), created_at: new Date().toISOString() },
      ]);
      setChatText('');
      return;
    }
    setChatSending(true);
    const { data } = await supabase.from('messages').insert({
      sender_id: user.id,
      receiver_id: chatDoctor.user_id,
      message_text: chatText.trim(),
      status: 'sent',
    }).select().maybeSingle();

    if (data) setChatMessages((prev) => [...prev, data]);
    setChatText('');
    setChatSending(false);
  };

  const filtered = doctors.filter((d) =>
    d.name.toLowerCase().includes(search.toLowerCase()) ||
    d.specialty.toLowerCase().includes(search.toLowerCase())
  );

  const totalPatients = doctors.reduce((s, d) => s + d.patients_count, 0);
  const activeCount = doctors.filter((d) => d.status === 'active').length;

  return (
    <ClinicLayout>
      {toast && (
        <div className={`fixed top-6 left-1/2 -translate-x-1/2 z-[100] flex items-center gap-3 px-5 py-3 rounded-xl shadow-2xl text-white text-sm font-medium ${toast.type === 'success' ? 'bg-green-600' : 'bg-red-600'}`}>
          {toast.type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
          {toast.msg}
        </div>
      )}

      <div className="space-y-6" dir="rtl">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h2 className="text-2xl font-bold text-white">الأطباء التابعين للعيادة</h2>
            <p className="text-white/50 text-sm mt-0.5">إدارة قائمة الأطباء ودعوة أطباء جدد</p>
          </div>
          <button
            onClick={() => { setInviteForm(EMPTY_INVITE); setInviteError(''); setInviteSuccess(false); setShowInvite(true); }}
            className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition shadow-lg shadow-blue-600/20"
          >
            <Plus size={18} />
            إضافة دكتور جديد
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { icon: Stethoscope, color: 'blue', label: 'إجمالي الأطباء', value: doctors.length },
            { icon: CheckCircle, color: 'green', label: 'الأطباء النشطون', value: activeCount },
            { icon: Users, color: 'yellow', label: 'إجمالي المرضى المحولين', value: totalPatients },
          ].map(({ icon: Icon, color, label, value }) => (
            <div key={label} className="bg-white/5 border border-white/10 rounded-2xl p-5 flex items-center gap-4">
              <div className={`w-12 h-12 bg-${color}-500/20 rounded-xl flex items-center justify-center flex-shrink-0`}>
                <Icon size={22} className={`text-${color}-400`} />
              </div>
              <div>
                <div className="text-2xl font-black text-white">{value}</div>
                <div className="text-xs text-white/50">{label}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="relative">
          <Search size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="البحث بالاسم أو التخصص..."
            className="w-full pr-11 pl-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
          />
        </div>

        <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
          {filtered.length === 0 ? (
            <div className="py-16 text-center">
              <Stethoscope size={40} className="text-white/10 mx-auto mb-3" />
              <p className="text-white/30 text-sm">لا يوجد أطباء مطابقون للبحث</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-white/40 text-xs border-b border-white/5">
                    <th className="px-5 py-3 text-right font-medium">الدكتور</th>
                    <th className="px-5 py-3 text-right font-medium">التخصص</th>
                    <th className="px-5 py-3 text-right font-medium">سعر الكشف</th>
                    <th className="px-5 py-3 text-right font-medium hidden lg:table-cell">المرضى</th>
                    <th className="px-5 py-3 text-right font-medium hidden lg:table-cell">التقييم</th>
                    <th className="px-5 py-3 text-right font-medium">الحالة</th>
                    <th className="px-5 py-3 text-center font-medium">الإجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((doc) => (
                    <tr key={doc.id} className="border-b border-white/5 hover:bg-white/5 transition">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          {doc.profile_photo ? (
                            <img src={doc.profile_photo} alt={doc.name} className="w-10 h-10 rounded-full object-cover flex-shrink-0 border border-white/10" />
                          ) : (
                            <div className="w-10 h-10 rounded-full bg-blue-600/30 flex items-center justify-center text-blue-300 font-bold text-sm flex-shrink-0">
                              {doc.name.replace('د. ', '').charAt(0)}
                            </div>
                          )}
                          <div>
                            <div className="font-bold text-white">{doc.name}</div>
                            <div className="text-xs text-white/40 flex items-center gap-1 mt-0.5">
                              <Mail size={10} />{doc.email}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span className="inline-flex items-center gap-1 bg-blue-500/15 text-blue-300 text-xs font-semibold px-2.5 py-1 rounded-full">
                          <Stethoscope size={11} />{doc.specialty}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <span className="text-green-400 font-bold">{doc.consultation_fee.toLocaleString('ar-EG')} ج.م</span>
                      </td>
                      <td className="px-5 py-4 hidden lg:table-cell">
                        <div className="flex items-center gap-1.5 text-white/70">
                          <Users size={13} className="text-white/30" />
                          {doc.patients_count}
                        </div>
                      </td>
                      <td className="px-5 py-4 hidden lg:table-cell">
                        {doc.rating > 0 ? <StarRating rating={doc.rating} /> : <span className="text-white/30 text-xs">—</span>}
                      </td>
                      <td className="px-5 py-4">
                        <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold ${doc.status === 'active' ? 'bg-green-500/15 text-green-400' : 'bg-red-500/15 text-red-400'}`}>
                          {doc.status === 'active' ? 'نشط' : 'غير نشط'}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => openEdit(doc)}
                            title="تعديل"
                            className="p-2 bg-yellow-500/10 text-yellow-400 rounded-lg hover:bg-yellow-500/20 transition"
                          >
                            <Pencil size={15} />
                          </button>
                          <button
                            onClick={() => setDeleteTarget(doc)}
                            title="حذف"
                            className="p-2 bg-red-500/10 text-red-400 rounded-lg hover:bg-red-500/20 transition"
                          >
                            <Trash2 size={15} />
                          </button>
                          <button
                            onClick={() => { setChatDoctor(doc); setChatMessages([]); setChatText(''); }}
                            title="مراسلة"
                            className="p-2 bg-blue-500/10 text-blue-400 rounded-lg hover:bg-blue-500/20 transition"
                          >
                            <MessageCircle size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {showInvite && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setShowInvite(false)}>
          <div className="bg-[#0f1629] border border-white/10 rounded-2xl w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()} dir="rtl">
            <div className="flex items-center justify-between p-6 border-b border-white/10 sticky top-0 bg-[#0f1629] z-10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-500/20 rounded-xl flex items-center justify-center">
                  <Plus size={20} className="text-blue-400" />
                </div>
                <div>
                  <h3 className="text-white font-bold text-lg">إرسال دعوة إلى دكتور</h3>
                  <p className="text-white/40 text-xs">سيتم إرسال بريد إلكتروني للدكتور لإكمال التسجيل</p>
                </div>
              </div>
              <button onClick={() => setShowInvite(false)} className="text-white/40 hover:text-white transition">
                <X size={22} />
              </button>
            </div>

            {inviteSuccess ? (
              <div className="p-12 text-center">
                <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle size={36} className="text-green-400" />
                </div>
                <h4 className="text-xl font-bold text-white mb-2">تم إرسال الدعوة!</h4>
                <p className="text-white/50 text-sm">تم إرسال دعوة الانضمام إلى <span className="text-blue-400 font-semibold">{inviteForm.name}</span> بنجاح</p>
              </div>
            ) : (
              <div className="p-6 space-y-4">
                {inviteError && (
                  <div className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">
                    <AlertCircle size={16} />{inviteError}
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="block text-white/70 text-sm font-medium mb-1.5">الاسم الكامل <span className="text-red-400">*</span></label>
                    <input type="text" value={inviteForm.name} onChange={(e) => setInviteForm((f) => ({ ...f, name: e.target.value }))}
                      placeholder="د. الاسم الكامل"
                      className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-white/70 text-sm font-medium mb-1.5">البريد الإلكتروني <span className="text-red-400">*</span></label>
                    <div className="relative">
                      <Mail size={15} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/30" />
                      <input type="email" value={inviteForm.email} onChange={(e) => setInviteForm((f) => ({ ...f, email: e.target.value }))}
                        placeholder="doctor@example.com"
                        className="w-full pr-10 pl-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-white/70 text-sm font-medium mb-1.5">رقم الهاتف</label>
                    <div className="relative">
                      <Phone size={15} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/30" />
                      <input type="tel" value={inviteForm.phone} onChange={(e) => setInviteForm((f) => ({ ...f, phone: e.target.value }))}
                        placeholder="01XXXXXXXXX"
                        className="w-full pr-10 pl-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-white/70 text-sm font-medium mb-1.5">سعر الكشف (ج.م)</label>
                    <input type="number" min="0" value={inviteForm.consultation_fee} onChange={(e) => setInviteForm((f) => ({ ...f, consultation_fee: e.target.value }))}
                      placeholder="0"
                      className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-white/70 text-sm font-medium mb-1.5">التخصص</label>
                    <div className="relative">
                      <select value={inviteForm.specialty} onChange={(e) => setInviteForm((f) => ({ ...f, specialty: e.target.value }))}
                        className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none cursor-pointer">
                        {SPECIALTIES.map((s) => <option key={s} value={s} className="bg-[#0f1629]">{s}</option>)}
                      </select>
                      <ChevronDown size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30 pointer-events-none" />
                    </div>
                  </div>
                  <div className="col-span-2">
                    <label className="block text-white/70 text-sm font-medium mb-1.5">
                      <span className="flex items-center gap-1.5"><Upload size={14} /> صورة شخصية (اختياري)</span>
                    </label>
                    <label className="flex items-center gap-3 w-full px-4 py-3 bg-white/5 border border-dashed border-white/15 rounded-xl cursor-pointer hover:border-blue-500/50 hover:bg-blue-500/5 transition">
                      <input type="file" accept="image/*" className="hidden" onChange={(e) => setInviteForm((f) => ({ ...f, photoFile: e.target.files?.[0] || null }))} />
                      {inviteForm.photoFile ? (
                        <><CheckCircle size={18} className="text-green-400 flex-shrink-0" /><span className="text-green-400 text-sm truncate">{inviteForm.photoFile.name}</span></>
                      ) : (
                        <><UserCircle size={18} className="text-white/30 flex-shrink-0" /><span className="text-white/30 text-sm">انقر لرفع صورة الدكتور</span></>
                      )}
                    </label>
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <button onClick={handleInvite} disabled={inviteLoading}
                    className="flex-1 flex items-center justify-center gap-2 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition disabled:opacity-50">
                    {inviteLoading ? <div className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" /> : <Mail size={18} />}
                    {inviteLoading ? 'جاري الإرسال...' : 'إرسال دعوة'}
                  </button>
                  <button onClick={() => setShowInvite(false)}
                    className="flex-1 py-3 bg-white/10 hover:bg-white/15 text-white/70 font-bold rounded-xl transition">
                    إلغاء
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {showEdit && editDoctor && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setShowEdit(false)}>
          <div className="bg-[#0f1629] border border-white/10 rounded-2xl w-full max-w-lg shadow-2xl" onClick={(e) => e.stopPropagation()} dir="rtl">
            <div className="flex items-center justify-between p-6 border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-yellow-500/20 rounded-xl flex items-center justify-center">
                  <Pencil size={18} className="text-yellow-400" />
                </div>
                <h3 className="text-white font-bold text-lg">تعديل بيانات الدكتور</h3>
              </div>
              <button onClick={() => setShowEdit(false)} className="text-white/40 hover:text-white transition"><X size={22} /></button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-white/70 text-sm font-medium mb-1.5">الاسم الكامل</label>
                <input type="text" value={editForm.name || ''} onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))}
                  className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-yellow-500" />
              </div>
              <div>
                <label className="block text-white/70 text-sm font-medium mb-1.5">رقم الهاتف</label>
                <input type="tel" value={editForm.phone || ''} onChange={(e) => setEditForm((f) => ({ ...f, phone: e.target.value }))}
                  className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-yellow-500" />
              </div>
              <div>
                <label className="block text-white/70 text-sm font-medium mb-1.5">التخصص</label>
                <div className="relative">
                  <select value={editForm.specialty || ''} onChange={(e) => setEditForm((f) => ({ ...f, specialty: e.target.value }))}
                    className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-yellow-500 appearance-none cursor-pointer">
                    {SPECIALTIES.map((s) => <option key={s} value={s} className="bg-[#0f1629]">{s}</option>)}
                  </select>
                  <ChevronDown size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30 pointer-events-none" />
                </div>
              </div>
              <div>
                <label className="block text-white/70 text-sm font-medium mb-1.5">سعر الكشف (ج.م)</label>
                <input type="number" min="0" value={editForm.consultation_fee || ''} onChange={(e) => setEditForm((f) => ({ ...f, consultation_fee: Number(e.target.value) }))}
                  className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-yellow-500" />
              </div>
              <div>
                <label className="block text-white/70 text-sm font-medium mb-1.5">الحالة</label>
                <div className="flex gap-3">
                  {(['active', 'inactive'] as const).map((s) => (
                    <button key={s} onClick={() => setEditForm((f) => ({ ...f, status: s }))}
                      className={`flex-1 py-2.5 rounded-xl text-sm font-bold border transition ${editForm.status === s ? (s === 'active' ? 'bg-green-500/20 border-green-500 text-green-400' : 'bg-red-500/20 border-red-500 text-red-400') : 'bg-white/5 border-white/10 text-white/40 hover:bg-white/10'}`}>
                      {s === 'active' ? 'نشط' : 'غير نشط'}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button onClick={handleEdit} disabled={editLoading}
                  className="flex-1 flex items-center justify-center gap-2 py-3 bg-yellow-500 hover:bg-yellow-600 text-white font-bold rounded-xl transition disabled:opacity-50">
                  {editLoading ? <div className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" /> : <CheckCircle size={18} />}
                  حفظ التغييرات
                </button>
                <button onClick={() => setShowEdit(false)}
                  className="flex-1 py-3 bg-white/10 hover:bg-white/15 text-white/70 font-bold rounded-xl transition">
                  إلغاء
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setDeleteTarget(null)}>
          <div className="bg-[#0f1629] border border-white/10 rounded-2xl w-full max-w-sm shadow-2xl p-6 text-center" onClick={(e) => e.stopPropagation()} dir="rtl">
            <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Trash2 size={28} className="text-red-400" />
            </div>
            <h3 className="text-white font-bold text-lg mb-2">تأكيد الحذف</h3>
            <p className="text-white/50 text-sm mb-6">
              هل أنت متأكد من حذف <span className="text-white font-semibold">{deleteTarget.name}</span>؟ لا يمكن التراجع عن هذا الإجراء.
            </p>
            <div className="flex gap-3">
              <button onClick={handleDelete} disabled={deleteLoading}
                className="flex-1 flex items-center justify-center gap-2 py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl transition disabled:opacity-50">
                {deleteLoading ? <div className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" /> : <Trash2 size={16} />}
                نعم، حذف
              </button>
              <button onClick={() => setDeleteTarget(null)}
                className="flex-1 py-3 bg-white/10 hover:bg-white/15 text-white/70 font-bold rounded-xl transition">
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}

      {chatDoctor && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setChatDoctor(null)}>
          <div className="bg-[#0f1629] border border-white/10 rounded-2xl w-full max-w-lg shadow-2xl flex flex-col" style={{ height: '520px' }} onClick={(e) => e.stopPropagation()} dir="rtl">
            <div className="flex items-center justify-between p-4 border-b border-white/10 flex-shrink-0">
              <div className="flex items-center gap-3">
                {chatDoctor.profile_photo ? (
                  <img src={chatDoctor.profile_photo} alt={chatDoctor.name} className="w-9 h-9 rounded-full object-cover border border-white/10" />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-blue-600/30 flex items-center justify-center text-blue-300 font-bold text-sm">
                    {chatDoctor.name.replace('د. ', '').charAt(0)}
                  </div>
                )}
                <div>
                  <div className="text-white font-bold text-sm">{chatDoctor.name}</div>
                  <div className="text-white/40 text-xs">{chatDoctor.specialty}</div>
                </div>
              </div>
              <button onClick={() => setChatDoctor(null)} className="text-white/40 hover:text-white transition"><X size={20} /></button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {chatMessages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center">
                  <MessageCircle size={36} className="text-white/10 mb-3" />
                  <p className="text-white/30 text-sm">لا توجد رسائل سابقة</p>
                  <p className="text-white/20 text-xs mt-1">ابدأ محادثة مع {chatDoctor.name}</p>
                </div>
              ) : (
                chatMessages.map((msg) => {
                  const isMine = msg.sender_id === user?.id;
                  return (
                    <div key={msg.id} className={`flex ${isMine ? 'justify-start' : 'justify-end'}`}>
                      <div className={`max-w-[75%] px-4 py-2.5 rounded-2xl text-sm ${isMine ? 'bg-blue-600 text-white rounded-tr-sm' : 'bg-white/10 text-white/80 rounded-tl-sm'}`}>
                        <p>{msg.message_text}</p>
                        <p className={`text-xs mt-1 ${isMine ? 'text-white/60' : 'text-white/40'}`}>
                          {new Date(msg.created_at).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={chatEndRef} />
            </div>

            <div className="p-4 border-t border-white/10 flex-shrink-0">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={chatText}
                  onChange={(e) => setChatText(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && sendMessage()}
                  placeholder="اكتب رسالة..."
                  className="flex-1 px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                />
                <button
                  onClick={sendMessage}
                  disabled={chatSending || !chatText.trim()}
                  className="p-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition disabled:opacity-40"
                >
                  <Send size={18} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </ClinicLayout>
  );
};
