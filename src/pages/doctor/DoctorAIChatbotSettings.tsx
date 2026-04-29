import React, { useState, useEffect } from 'react';
import { DoctorLayout } from '../../components/DoctorLayout';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import {
  Bot,
  Plus,
  Trash2,
  Save,
  Clock,
  Pencil,
  X,
  CheckCircle,
  HelpCircle,
} from 'lucide-react';

interface FAQ {
  id: string;
  question: string;
  answer: string;
  is_active: boolean;
  usage_count: number;
}

type ReplyMode = 'always' | 'outside_hours' | 'after_delay';

const DAYS = [
  { key: 'sat', label: 'السبت' },
  { key: 'sun', label: 'الأحد' },
  { key: 'mon', label: 'الاثنين' },
  { key: 'tue', label: 'الثلاثاء' },
  { key: 'wed', label: 'الأربعاء' },
  { key: 'thu', label: 'الخميس' },
  { key: 'fri', label: 'الجمعة' },
];

const MOCK_FAQ: FAQ[] = [
  { id: '1', question: 'كم سعر الكشف؟', answer: 'سعر الكشف 200 جنيه', is_active: true, usage_count: 12 },
  { id: '2', question: 'ما هي ساعات العمل؟', answer: 'من الساعة 4م إلى 8م، ما عدا الجمعة', is_active: true, usage_count: 8 },
  { id: '3', question: 'كيف أحجز موعداً؟', answer: 'يمكنك حجز موعد من خلال صفحتي أو الاتصال على العيادة', is_active: true, usage_count: 5 },
  { id: '4', question: 'هل تقبلون التأمين الصحي؟', answer: 'نعم، نقبل التأمين الصحي من شركات متعددة، تواصل معنا للتفاصيل', is_active: true, usage_count: 3 },
];

function getAIResponse(question: string, faqList: FAQ[]): string | null {
  const lowerQ = question.toLowerCase();
  const found = faqList.find(
    (f) =>
      f.is_active &&
      (lowerQ.includes(f.question.toLowerCase()) || f.question.toLowerCase().includes(lowerQ))
  );
  return found ? found.answer : null;
}

export const DoctorAIChatbotSettings: React.FC = () => {
  const { user } = useAuth();
  const [doctorProfileId, setDoctorProfileId] = useState<string | null>(null);
  const [botEnabled, setBotEnabled] = useState(false);
  const [replyMode, setReplyMode] = useState<ReplyMode>('outside_hours');
  const [delayMinutes, setDelayMinutes] = useState<number>(10);
  const [workStart, setWorkStart] = useState('09:00');
  const [workEnd, setWorkEnd] = useState('17:00');
  const [workDays, setWorkDays] = useState<string[]>(['sat', 'sun', 'mon', 'tue', 'wed', 'thu']);
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [editingFAQ, setEditingFAQ] = useState<FAQ | null>(null);
  const [modalQuestion, setModalQuestion] = useState('');
  const [modalAnswer, setModalAnswer] = useState('');
  const [modalSaving, setModalSaving] = useState(false);

  useEffect(() => {
    loadSettings();
  }, [user]);

  const loadSettings = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const { data: dp } = await supabase
        .from('doctor_profiles')
        .select('id')
        .eq('user_id', user.id)
        .maybeSingle();

      if (!dp) {
        setFaqs(MOCK_FAQ);
        setLoading(false);
        return;
      }

      setDoctorProfileId(dp.id);

      const { data: settings } = await supabase
        .from('doctor_bot_settings')
        .select('*')
        .eq('doctor_id', dp.id)
        .maybeSingle();

      if (settings) {
        setBotEnabled(settings.is_enabled ?? false);
        setWorkStart(settings.working_hours_start ?? '09:00');
        setWorkEnd(settings.working_hours_end ?? '17:00');
        if (settings.reply_mode) setReplyMode(settings.reply_mode as ReplyMode);
        if (settings.delay_minutes) setDelayMinutes(settings.delay_minutes);
        if (settings.work_days) setWorkDays(settings.work_days);
      }

      const { data: faqData } = await supabase
        .from('bot_faq')
        .select('*')
        .eq('doctor_id', dp.id)
        .order('created_at', { ascending: false });

      setFaqs(faqData && faqData.length > 0 ? (faqData as FAQ[]) : MOCK_FAQ);
    } catch {
      setFaqs(MOCK_FAQ);
    } finally {
      setLoading(false);
    }
  };

  const saveSettings = async () => {
    if (!doctorProfileId) {
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
      return;
    }
    setSaving(true);
    try {
      const payload = {
        doctor_id: doctorProfileId,
        is_enabled: botEnabled,
        reply_mode: replyMode,
        delay_minutes: delayMinutes,
        working_hours_start: workStart,
        working_hours_end: workEnd,
        work_days: workDays,
      };

      const { data: existing } = await supabase
        .from('doctor_bot_settings')
        .select('id')
        .eq('doctor_id', doctorProfileId)
        .maybeSingle();

      if (existing) {
        await supabase.from('doctor_bot_settings').update(payload).eq('id', existing.id);
      } else {
        await supabase.from('doctor_bot_settings').insert(payload);
      }

      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } finally {
      setSaving(false);
    }
  };

  const openAddModal = () => {
    setEditingFAQ(null);
    setModalQuestion('');
    setModalAnswer('');
    setShowModal(true);
  };

  const openEditModal = (faq: FAQ) => {
    setEditingFAQ(faq);
    setModalQuestion(faq.question);
    setModalAnswer(faq.answer);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingFAQ(null);
    setModalQuestion('');
    setModalAnswer('');
  };

  const saveModalFAQ = async () => {
    if (!modalQuestion.trim() || !modalAnswer.trim()) return;
    setModalSaving(true);
    try {
      if (!doctorProfileId) {
        if (editingFAQ) {
          setFaqs((prev) =>
            prev.map((f) =>
              f.id === editingFAQ.id ? { ...f, question: modalQuestion.trim(), answer: modalAnswer.trim() } : f
            )
          );
        } else {
          setFaqs((prev) => [
            { id: `mock_${Date.now()}`, question: modalQuestion.trim(), answer: modalAnswer.trim(), is_active: true, usage_count: 0 },
            ...prev,
          ]);
        }
        closeModal();
        return;
      }

      if (editingFAQ && !editingFAQ.id.startsWith('mock_')) {
        await supabase
          .from('bot_faq')
          .update({ question: modalQuestion.trim(), answer: modalAnswer.trim() })
          .eq('id', editingFAQ.id);
      } else {
        await supabase.from('bot_faq').insert({
          doctor_id: doctorProfileId,
          question: modalQuestion.trim(),
          answer: modalAnswer.trim(),
          keywords: [],
          is_active: true,
        });
      }

      await loadSettings();
      closeModal();
    } finally {
      setModalSaving(false);
    }
  };

  const deleteFAQ = async (faq: FAQ) => {
    if (!confirm('هل أنت متأكد من حذف هذا السؤال؟')) return;
    if (!doctorProfileId || faq.id.startsWith('mock_')) {
      setFaqs((prev) => prev.filter((f) => f.id !== faq.id));
      return;
    }
    await supabase.from('bot_faq').delete().eq('id', faq.id);
    setFaqs((prev) => prev.filter((f) => f.id !== faq.id));
  };

  const toggleDay = (day: string) => {
    setWorkDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  return (
    <DoctorLayout>
      <div className="max-w-3xl mx-auto space-y-6 pb-10" dir="rtl">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">إعدادات البوت الذكي</h2>
          <p className="text-gray-500 mt-1 text-sm">
            يمكن للبوت الرد على استفسارات المرضى تلقائياً عندما تكون مشغولاً
          </p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <>
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${botEnabled ? 'bg-green-100' : 'bg-gray-100'}`}>
                    <Bot size={24} className={botEnabled ? 'text-green-600' : 'text-gray-400'} />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900">تفعيل البوت الذكي</h3>
                    <p className="text-sm text-gray-400">البوت سيرد تلقائياً على رسائل المرضى</p>
                  </div>
                </div>
                <button
                  onClick={() => setBotEnabled((v) => !v)}
                  className={`relative w-14 h-7 rounded-full transition-colors duration-200 focus:outline-none ${botEnabled ? 'bg-green-500' : 'bg-gray-300'}`}
                >
                  <span
                    className={`absolute top-0.5 w-6 h-6 bg-white rounded-full shadow transition-all duration-200 ${botEnabled ? 'right-0.5' : 'left-0.5'}`}
                  />
                </button>
              </div>

              <div className="mt-4 flex items-center gap-2">
                <span className={`text-sm font-medium px-3 py-1 rounded-full ${botEnabled ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                  {botEnabled ? 'مفعل' : 'معطل'}
                </span>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
              <h3 className="font-bold text-gray-900 flex items-center gap-2">
                <Clock size={18} className="text-blue-500" />
                متى يعمل البوت؟
              </h3>

              <div className="space-y-3">
                {(
                  [
                    { value: 'always', label: 'دائماً', desc: 'يرد على جميع الرسائل' },
                    { value: 'outside_hours', label: 'خارج ساعات العمل فقط', desc: 'يرد فقط خارج المواعيد المحددة' },
                    { value: 'after_delay', label: 'بعد عدم الرد لمدة', desc: 'يرد إذا لم تتجاوب خلال الوقت المحدد' },
                  ] as { value: ReplyMode; label: string; desc: string }[]
                ).map((opt) => (
                  <label
                    key={opt.value}
                    className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${
                      replyMode === opt.value
                        ? 'border-blue-400 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    <input
                      type="radio"
                      name="replyMode"
                      value={opt.value}
                      checked={replyMode === opt.value}
                      onChange={() => setReplyMode(opt.value)}
                      className="accent-blue-500 w-4 h-4"
                    />
                    <div className="flex-1">
                      <span className="font-medium text-gray-800 text-sm">{opt.label}</span>
                      <p className="text-gray-400 text-xs">{opt.desc}</p>
                    </div>
                    {opt.value === 'after_delay' && replyMode === 'after_delay' && (
                      <select
                        value={delayMinutes}
                        onChange={(e) => setDelayMinutes(Number(e.target.value))}
                        onClick={(e) => e.stopPropagation()}
                        className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-400"
                      >
                        {[5, 10, 15, 30].map((m) => (
                          <option key={m} value={m}>{m} دقيقة</option>
                        ))}
                      </select>
                    )}
                  </label>
                ))}
              </div>

              {replyMode === 'outside_hours' && (
                <div className="mt-4 space-y-4 border-t border-gray-100 pt-4">
                  <h4 className="text-sm font-semibold text-gray-700">ساعات العمل</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">من الساعة</label>
                      <input
                        type="time"
                        value={workStart}
                        onChange={(e) => setWorkStart(e.target.value)}
                        className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">إلى الساعة</label>
                      <input
                        type="time"
                        value={workEnd}
                        onChange={(e) => setWorkEnd(e.target.value)}
                        className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs text-gray-500 mb-2">أيام العمل</label>
                    <div className="flex flex-wrap gap-2">
                      {DAYS.map((d) => (
                        <button
                          key={d.key}
                          onClick={() => toggleDay(d.key)}
                          className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors ${
                            workDays.includes(d.key)
                              ? 'bg-blue-500 border-blue-500 text-white'
                              : 'bg-white border-gray-200 text-gray-500 hover:border-blue-300'
                          }`}
                        >
                          {d.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <h3 className="font-bold text-gray-900 flex items-center gap-2">
                    <HelpCircle size={18} className="text-blue-500" />
                    الأسئلة الشائعة وإجاباتها
                  </h3>
                  <p className="text-gray-400 text-xs mt-0.5">سيستخدم البوت هذه الإجابات للرد على المرضى</p>
                </div>
                <button
                  onClick={openAddModal}
                  className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium px-4 py-2 rounded-xl transition-colors"
                >
                  <Plus size={16} />
                  إضافة سؤال
                </button>
              </div>

              <div className="mt-4 overflow-hidden rounded-xl border border-gray-100">
                {faqs.length === 0 ? (
                  <div className="py-12 text-center">
                    <HelpCircle size={36} className="text-gray-200 mx-auto mb-3" />
                    <p className="text-gray-400 text-sm">لا توجد أسئلة شائعة بعد</p>
                  </div>
                ) : (
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-gray-50 border-b border-gray-100">
                        <th className="text-right px-4 py-3 text-gray-500 font-medium w-5/12">السؤال</th>
                        <th className="text-right px-4 py-3 text-gray-500 font-medium">الإجابة</th>
                        <th className="text-center px-4 py-3 text-gray-500 font-medium w-24">الإجراءات</th>
                      </tr>
                    </thead>
                    <tbody>
                      {faqs.map((faq, idx) => (
                        <tr
                          key={faq.id}
                          className={`border-b border-gray-50 last:border-0 ${idx % 2 === 0 ? 'bg-white' : 'bg-gray-50/40'}`}
                        >
                          <td className="px-4 py-3 align-top">
                            <span className="font-medium text-gray-800">{faq.question}</span>
                            {faq.usage_count > 0 && (
                              <span className="mr-2 text-xs text-gray-400">({faq.usage_count} مرة)</span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-gray-600 align-top leading-relaxed">{faq.answer}</td>
                          <td className="px-4 py-3 align-top">
                            <div className="flex items-center justify-center gap-1.5">
                              <button
                                onClick={() => openEditModal(faq)}
                                className="p-1.5 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"
                                title="تعديل"
                              >
                                <Pencil size={15} />
                              </button>
                              <button
                                onClick={() => deleteFAQ(faq)}
                                className="p-1.5 text-red-400 hover:bg-red-50 rounded-lg transition-colors"
                                title="حذف"
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>

            <div className="flex justify-end">
              <button
                onClick={saveSettings}
                disabled={saving}
                className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-medium text-sm transition-all ${
                  saved
                    ? 'bg-green-500 text-white'
                    : 'bg-blue-600 hover:bg-blue-500 text-white disabled:opacity-50'
                }`}
              >
                {saving ? (
                  <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                ) : saved ? (
                  <CheckCircle size={18} />
                ) : (
                  <Save size={18} />
                )}
                {saving ? 'جاري الحفظ...' : saved ? 'تم الحفظ' : 'حفظ الإعدادات'}
              </button>
            </div>
          </>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" dir="rtl">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md mx-4 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h3 className="font-bold text-gray-900">{editingFAQ ? 'تعديل السؤال' : 'إضافة سؤال جديد'}</h3>
              <button onClick={closeModal} className="text-gray-400 hover:text-gray-600 transition-colors">
                <X size={20} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">السؤال</label>
                <input
                  type="text"
                  value={modalQuestion}
                  onChange={(e) => setModalQuestion(e.target.value)}
                  placeholder="مثال: كم سعر الكشف؟"
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 placeholder:text-gray-400"
                  autoFocus
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">الإجابة</label>
                <textarea
                  value={modalAnswer}
                  onChange={(e) => setModalAnswer(e.target.value)}
                  placeholder="اكتب الإجابة التي سيستخدمها البوت..."
                  rows={4}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 placeholder:text-gray-400 resize-none"
                />
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-100 bg-gray-50">
              <button
                onClick={closeModal}
                className="px-4 py-2 rounded-xl border border-gray-200 text-gray-600 text-sm font-medium hover:bg-gray-100 transition-colors"
              >
                إلغاء
              </button>
              <button
                onClick={saveModalFAQ}
                disabled={!modalQuestion.trim() || !modalAnswer.trim() || modalSaving}
                className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-xl transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {modalSaving ? (
                  <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                ) : (
                  <Save size={16} />
                )}
                حفظ
              </button>
            </div>
          </div>
        </div>
      )}
    </DoctorLayout>
  );
};

export { getAIResponse };
export type { FAQ };
