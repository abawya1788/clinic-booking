import React, { useState, useEffect } from 'react';
import { DoctorLayout } from '../../components/DoctorLayout';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { Bot, Plus, Trash2, Save, MessageSquare, Clock } from 'lucide-react';

export const BotSettings: React.FC = () => {
  const { user } = useAuth();
  const [botEnabled, setBotEnabled] = useState(false);
  const [welcomeMessage, setWelcomeMessage] = useState('مرحباً! كيف يمكنني مساعدتك؟');
  const [offlineMessage, setOfflineMessage] = useState('الدكتور غير متصل حالياً. سيرد عليك قريباً');
  const [workingHoursStart, setWorkingHoursStart] = useState('09:00');
  const [workingHoursEnd, setWorkingHoursEnd] = useState('17:00');
  const [autoReplyOutsideHours, setAutoReplyOutsideHours] = useState(true);
  const [faqs, setFaqs] = useState<any[]>([]);
  const [newQuestion, setNewQuestion] = useState('');
  const [newAnswer, setNewAnswer] = useState('');
  const [newKeywords, setNewKeywords] = useState('');
  const [doctorProfileId, setDoctorProfileId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadBotSettings();
  }, [user]);

  const loadBotSettings = async () => {
    if (!user) return;

    const { data: doctorData } = await supabase
      .from('doctor_profiles')
      .select('id')
      .eq('user_id', user.id)
      .maybeSingle();

    if (!doctorData) return;
    setDoctorProfileId(doctorData.id);

    const { data: settingsData } = await supabase
      .from('doctor_bot_settings')
      .select('*')
      .eq('doctor_id', doctorData.id)
      .maybeSingle();

    if (settingsData) {
      setBotEnabled(settingsData.is_enabled);
      setWelcomeMessage(settingsData.welcome_message);
      setOfflineMessage(settingsData.offline_message);
      setWorkingHoursStart(settingsData.working_hours_start || '09:00');
      setWorkingHoursEnd(settingsData.working_hours_end || '17:00');
      setAutoReplyOutsideHours(settingsData.auto_reply_outside_hours);
    }

    const { data: faqData } = await supabase
      .from('bot_faq')
      .select('*')
      .eq('doctor_id', doctorData.id)
      .order('created_at', { ascending: false });

    setFaqs(faqData || []);
  };

  const saveBotSettings = async () => {
    if (!doctorProfileId) return;

    setLoading(true);
    try {
      const { data: existing } = await supabase
        .from('doctor_bot_settings')
        .select('id')
        .eq('doctor_id', doctorProfileId)
        .maybeSingle();

      const settingsData = {
        doctor_id: doctorProfileId,
        is_enabled: botEnabled,
        welcome_message: welcomeMessage,
        offline_message: offlineMessage,
        working_hours_start: workingHoursStart,
        working_hours_end: workingHoursEnd,
        auto_reply_outside_hours: autoReplyOutsideHours,
      };

      if (existing) {
        await supabase
          .from('doctor_bot_settings')
          .update(settingsData)
          .eq('id', existing.id);
      } else {
        await supabase
          .from('doctor_bot_settings')
          .insert(settingsData);
      }

      alert('تم حفظ الإعدادات بنجاح');
    } catch (error) {
      console.error('Error saving bot settings:', error);
      alert('حدث خطأ أثناء الحفظ');
    } finally {
      setLoading(false);
    }
  };

  const addFAQ = async () => {
    if (!newQuestion.trim() || !newAnswer.trim() || !doctorProfileId) return;

    const keywords = newKeywords.split(',').map((k) => k.trim()).filter(Boolean);

    await supabase.from('bot_faq').insert({
      doctor_id: doctorProfileId,
      question: newQuestion,
      answer: newAnswer,
      keywords: keywords,
    });

    setNewQuestion('');
    setNewAnswer('');
    setNewKeywords('');
    loadBotSettings();
  };

  const deleteFAQ = async (id: string) => {
    if (!confirm('هل أنت متأكد من حذف هذا السؤال؟')) return;

    await supabase.from('bot_faq').delete().eq('id', id);
    loadBotSettings();
  };

  const toggleFAQStatus = async (id: string, currentStatus: boolean) => {
    await supabase
      .from('bot_faq')
      .update({ is_active: !currentStatus })
      .eq('id', id);
    loadBotSettings();
  };

  return (
    <DoctorLayout>
      <div className="space-y-6">
        <div>
          <h2 className="text-3xl font-bold text-white mb-2">إعدادات البوت الذكي</h2>
          <p className="text-white/60">قم بتخصيص البوت الذكي للرد على المرضى</p>
        </div>

        <div className="card p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <Bot size={32} className="text-[#00d2ff]" />
              <div>
                <h3 className="text-xl font-bold text-white">تفعيل البوت الذكي</h3>
                <p className="text-sm text-white/60">البوت سيرد تلقائياً عند عدم اتصالك</p>
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={botEnabled}
                onChange={(e) => setBotEnabled(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-14 h-7 bg-white/20 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-[#00d2ff]/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-[#00d2ff]"></div>
            </label>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-white mb-2 flex items-center gap-2">
                <MessageSquare size={18} />
                رسالة الترحيب
              </label>
              <textarea
                value={welcomeMessage}
                onChange={(e) => setWelcomeMessage(e.target.value)}
                rows={2}
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder:text-white/40 focus:ring-2 focus:ring-[#00d2ff]"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-white mb-2">
                رسالة عدم الاتصال
              </label>
              <textarea
                value={offlineMessage}
                onChange={(e) => setOfflineMessage(e.target.value)}
                rows={2}
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder:text-white/40 focus:ring-2 focus:ring-[#00d2ff]"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-white mb-2 flex items-center gap-2">
                  <Clock size={18} />
                  بداية ساعات العمل
                </label>
                <input
                  type="time"
                  value={workingHoursStart}
                  onChange={(e) => setWorkingHoursStart(e.target.value)}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:ring-2 focus:ring-[#00d2ff]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-white mb-2">
                  نهاية ساعات العمل
                </label>
                <input
                  type="time"
                  value={workingHoursEnd}
                  onChange={(e) => setWorkingHoursEnd(e.target.value)}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:ring-2 focus:ring-[#00d2ff]"
                />
              </div>
            </div>

            <label className="flex items-center gap-3 text-white cursor-pointer">
              <input
                type="checkbox"
                checked={autoReplyOutsideHours}
                onChange={(e) => setAutoReplyOutsideHours(e.target.checked)}
                className="w-5 h-5 text-[#00d2ff] bg-white/5 border-white/10 rounded focus:ring-[#00d2ff]"
              />
              <span className="text-sm">تفعيل الرد التلقائي خارج ساعات العمل</span>
            </label>

            <button
              onClick={saveBotSettings}
              disabled={loading}
              className="btn-primary flex items-center gap-2 disabled:opacity-50"
            >
              <Save size={20} />
              {loading ? 'جاري الحفظ...' : 'حفظ الإعدادات'}
            </button>
          </div>
        </div>

        <div className="card p-6">
          <h3 className="text-xl font-bold text-white mb-6">قاعدة الأسئلة الشائعة (FAQ)</h3>

          <div className="space-y-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-white mb-2">السؤال</label>
              <input
                type="text"
                value={newQuestion}
                onChange={(e) => setNewQuestion(e.target.value)}
                placeholder="مثال: ما هي ساعات العمل؟"
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder:text-white/40 focus:ring-2 focus:ring-[#00d2ff]"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-white mb-2">الإجابة</label>
              <textarea
                value={newAnswer}
                onChange={(e) => setNewAnswer(e.target.value)}
                placeholder="مثال: ساعات العمل من 9 صباحاً إلى 5 مساءً"
                rows={3}
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder:text-white/40 focus:ring-2 focus:ring-[#00d2ff]"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-white mb-2">
                الكلمات المفتاحية (مفصولة بفواصل)
              </label>
              <input
                type="text"
                value={newKeywords}
                onChange={(e) => setNewKeywords(e.target.value)}
                placeholder="مثال: ساعات, العمل, مواعيد"
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder:text-white/40 focus:ring-2 focus:ring-[#00d2ff]"
              />
            </div>

            <button
              onClick={addFAQ}
              className="btn-primary flex items-center gap-2"
            >
              <Plus size={20} />
              إضافة سؤال
            </button>
          </div>

          <div className="space-y-3">
            {faqs.length === 0 ? (
              <div className="text-center py-8 text-white/40">لا توجد أسئلة شائعة بعد</div>
            ) : (
              faqs.map((faq) => (
                <div
                  key={faq.id}
                  className={`p-4 bg-white/5 rounded-lg ${!faq.is_active ? 'opacity-50' : ''}`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <h4 className="text-white font-bold mb-1">{faq.question}</h4>
                      <p className="text-white/70 text-sm mb-2">{faq.answer}</p>
                      {faq.keywords && faq.keywords.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {faq.keywords.map((keyword: string, idx: number) => (
                            <span
                              key={idx}
                              className="px-2 py-1 bg-[#00d2ff]/20 text-[#00d2ff] text-xs rounded-full"
                            >
                              {keyword}
                            </span>
                          ))}
                        </div>
                      )}
                      <p className="text-xs text-white/40 mt-2">
                        استخدم {faq.usage_count} مرة
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => toggleFAQStatus(faq.id, faq.is_active)}
                        className={`px-3 py-1 rounded text-xs ${
                          faq.is_active
                            ? 'bg-green-500/20 text-green-400'
                            : 'bg-red-500/20 text-red-400'
                        }`}
                      >
                        {faq.is_active ? 'مفعل' : 'معطل'}
                      </button>
                      <button
                        onClick={() => deleteFAQ(faq.id)}
                        className="p-2 bg-red-500/20 text-red-400 rounded hover:bg-red-500/30"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </DoctorLayout>
  );
};
