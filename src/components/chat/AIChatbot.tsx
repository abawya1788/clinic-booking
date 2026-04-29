import React, { useState, useEffect, useRef, useCallback } from 'react';
import { MessageCircle, X, Send, Bot, Paperclip, CheckCheck } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { getMedicalBotResponse, type AIMessage } from '../../services/aiService';

interface AIChatbotProps {
  doctorProfileId: string;
  doctorName: string;
  doctorImage?: string | null;
}

interface ChatMessage {
  id: string;
  senderId: string;
  text: string;
  time: string;
  isBotReply: boolean;
  isRead: boolean;
}

interface BotSettings {
  is_enabled: boolean;
  reply_mode: 'always' | 'outside_hours' | 'after_delay';
  delay_minutes: number;
  working_hours_start: string;
  working_hours_end: string;
  work_days: string[];
  welcome_message: string;
  offline_message: string;
}

interface FAQ {
  id: string;
  question: string;
  answer: string;
  keywords: string[];
  usage_count: number;
}

const WEEKDAY_MAP: Record<number, string> = {
  0: 'sun', 1: 'mon', 2: 'tue', 3: 'wed', 4: 'thu', 5: 'fri', 6: 'sat',
};

function isWithinWorkingHours(settings: BotSettings): boolean {
  const now = new Date();
  const dayKey = WEEKDAY_MAP[now.getDay()];
  const workDays = settings.work_days ?? ['sat', 'sun', 'mon', 'tue', 'wed', 'thu'];
  if (!workDays.includes(dayKey)) return false;

  const [sh, sm] = (settings.working_hours_start ?? '09:00').split(':').map(Number);
  const [eh, em] = (settings.working_hours_end ?? '17:00').split(':').map(Number);
  const totalNow = now.getHours() * 60 + now.getMinutes();
  const totalStart = sh * 60 + sm;
  const totalEnd = eh * 60 + em;
  return totalNow >= totalStart && totalNow <= totalEnd;
}

function getAIResponse(question: string, faqList: FAQ[]): string | null {
  const lowerQ = question.toLowerCase();
  const found = faqList.find(
    (f) =>
      lowerQ.includes(f.question.toLowerCase()) ||
      f.question.toLowerCase().includes(lowerQ) ||
      (f.keywords ?? []).some((k: string) => lowerQ.includes(k.toLowerCase()))
  );
  return found ? found.answer : null;
}

function shouldBotReply(settings: BotSettings): boolean {
  if (!settings.is_enabled) return false;
  if (settings.reply_mode === 'always') return true;
  if (settings.reply_mode === 'outside_hours') return !isWithinWorkingHours(settings);
  return true;
}

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
}

export const AIChatbot: React.FC<AIChatbotProps> = ({ doctorProfileId, doctorName, doctorImage }) => {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [botSettings, setBotSettings] = useState<BotSettings | null>(null);
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [sending, setSending] = useState(false);
  const [initialized, setInitialized] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const delayTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  const initChat = useCallback(async () => {
    if (!user || initialized) return;
    setInitialized(true);

    const { data: settings } = await supabase
      .from('doctor_bot_settings')
      .select('*')
      .eq('doctor_id', doctorProfileId)
      .maybeSingle();

    if (settings) setBotSettings(settings as BotSettings);

    const { data: faqData } = await supabase
      .from('bot_faq')
      .select('*')
      .eq('doctor_id', doctorProfileId)
      .eq('is_active', true);

    if (faqData) setFaqs(faqData as FAQ[]);

    const { data: existingConv } = await supabase
      .from('conversations')
      .select('id')
      .eq('patient_id', user.id)
      .eq('doctor_id', doctorProfileId)
      .maybeSingle();

    let convId = existingConv?.id ?? null;

    if (!convId) {
      const { data: newConv } = await supabase
        .from('conversations')
        .insert({ patient_id: user.id, doctor_id: doctorProfileId })
        .select('id')
        .single();
      convId = newConv?.id ?? null;
    }

    if (!convId) return;
    setConversationId(convId);

    const { data: msgs } = await supabase
      .from('messages')
      .select('*')
      .eq('conversation_id', convId)
      .order('created_at', { ascending: true });

    const mapped: ChatMessage[] = (msgs ?? []).map((m: Record<string, unknown>) => ({
      id: String(m.id),
      senderId: String(m.sender_id),
      text: String(m.message_text ?? ''),
      time: String(m.created_at),
      isBotReply: Boolean(m.is_bot_reply),
      isRead: m.status === 'read',
    }));

    if (mapped.length === 0 && settings?.welcome_message) {
      setMessages([
        {
          id: 'welcome',
          senderId: 'bot',
          text: settings.welcome_message,
          time: new Date().toISOString(),
          isBotReply: true,
          isRead: true,
        },
      ]);
    } else {
      setMessages(mapped);
    }

    channelRef.current = supabase
      .channel(`chatbot-${convId}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages', filter: `conversation_id=eq.${convId}` },
        (payload) => {
          const m = payload.new as Record<string, unknown>;
          if (!user || m.sender_id === user.id) return;
          const newMsg: ChatMessage = {
            id: String(m.id),
            senderId: String(m.sender_id),
            text: String(m.message_text ?? ''),
            time: String(m.created_at),
            isBotReply: Boolean(m.is_bot_reply),
            isRead: false,
          };
          setMessages((prev) => [...prev, newMsg]);
        }
      )
      .subscribe();
  }, [user, doctorProfileId, initialized]);

  useEffect(() => {
    if (isOpen && user) {
      initChat();
    }
    return () => {
      if (channelRef.current) supabase.removeChannel(channelRef.current);
      if (delayTimerRef.current) clearTimeout(delayTimerRef.current);
    };
  }, [isOpen, user, initChat]);

  const triggerBotReply = useCallback(
    async (userText: string, convId: string) => {
      if (!botSettings || !user) return;
      if (!shouldBotReply(botSettings)) return;

      const doReply = async () => {
        const matchedAnswer = getAIResponse(userText, faqs);

        let replyText: string;
        if (matchedAnswer) {
          replyText = matchedAnswer;
        } else {
          const conversationHistory: AIMessage[] = messages.slice(-8).map(m => ({
            role: m.senderId === user.id ? 'user' : 'assistant',
            content: m.text,
          }));

          const aiRes = await getMedicalBotResponse(
            userText,
            `الطبيب: ${doctorName}`,
            conversationHistory
          );

          replyText = aiRes.success && aiRes.message
            ? aiRes.message
            : (botSettings.offline_message || 'الدكتور غير متاح حالياً. سيرد عليك قريباً.');
        }

        const { data: doctorUser } = await supabase
          .from('doctor_profiles')
          .select('user_id')
          .eq('id', doctorProfileId)
          .maybeSingle();

        const botMsg = {
          conversation_id: convId,
          sender_id: doctorUser?.user_id ?? doctorProfileId,
          receiver_id: user.id,
          message_text: replyText,
          is_bot_reply: true,
        };

        await supabase.from('messages').insert(botMsg);
      };

      if (botSettings.reply_mode === 'after_delay') {
        const ms = (botSettings.delay_minutes ?? 10) * 60 * 1000;
        delayTimerRef.current = setTimeout(doReply, ms);
      } else {
        setTimeout(doReply, 1200);
      }
    },
    [botSettings, faqs, user, doctorProfileId]
  );

  const sendMessage = async () => {
    if (!newMessage.trim() || !user || !conversationId || sending) return;
    setSending(true);
    const text = newMessage.trim();
    setNewMessage('');

    try {
      const { data: doctorUser } = await supabase
        .from('doctor_profiles')
        .select('user_id')
        .eq('id', doctorProfileId)
        .maybeSingle();

      const msgPayload = {
        conversation_id: conversationId,
        sender_id: user.id,
        receiver_id: doctorUser?.user_id ?? null,
        message_text: text,
        is_bot_reply: false,
      };

      const { data: insertedMsg } = await supabase
        .from('messages')
        .insert(msgPayload)
        .select('id, created_at')
        .single();

      setMessages((prev) => [
        ...prev,
        {
          id: insertedMsg?.id ?? `tmp_${Date.now()}`,
          senderId: user.id,
          text,
          time: insertedMsg?.created_at ?? new Date().toISOString(),
          isBotReply: false,
          isRead: false,
        },
      ]);

      await supabase
        .from('conversations')
        .update({ last_message: text, updated_at: new Date().toISOString() })
        .eq('id', conversationId);

      triggerBotReply(text, conversationId);
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  if (!user) return null;

  return (
    <>
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 left-6 w-14 h-14 bg-blue-600 hover:bg-blue-500 shadow-xl shadow-blue-900/30 rounded-full flex items-center justify-center text-white transition-all hover:scale-110 z-50"
          title={`تواصل مع ${doctorName}`}
        >
          <MessageCircle size={26} />
        </button>
      )}

      {isOpen && (
        <div
          className="fixed bottom-6 left-6 w-[360px] h-[520px] bg-white rounded-2xl shadow-2xl border border-gray-100 flex flex-col z-50 overflow-hidden"
          dir="rtl"
        >
          <div className="bg-blue-600 p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative">
                {doctorImage ? (
                  <img src={doctorImage} alt={doctorName} className="w-10 h-10 rounded-full object-cover" />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-white font-bold">
                    {doctorName.charAt(0)}
                  </div>
                )}
                <span className="absolute bottom-0 left-0 w-2.5 h-2.5 bg-green-400 border-2 border-blue-600 rounded-full" />
              </div>
              <div>
                <h3 className="text-white font-bold text-sm">{doctorName}</h3>
                <p className="text-blue-200 text-xs flex items-center gap-1">
                  <Bot size={11} />
                  {botSettings?.is_enabled ? 'بوت ذكي متاح' : 'متصل'}
                </p>
              </div>
            </div>
            <button onClick={() => setIsOpen(false)} className="text-white/70 hover:text-white transition-colors">
              <X size={20} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50">
            {messages.length === 0 && (
              <div className="text-center py-12">
                <div className="w-14 h-14 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <MessageCircle size={28} className="text-blue-500" />
                </div>
                <p className="text-gray-500 text-sm">ابدأ محادثتك مع {doctorName}</p>
              </div>
            )}

            {messages.map((msg) => {
              const isPatient = msg.senderId === user?.id;
              const isBot = msg.isBotReply;

              if (isBot) {
                return (
                  <div key={msg.id} className="flex justify-end">
                    <div className="max-w-[80%]">
                      <div className="flex items-center gap-1 mb-1 justify-end">
                        <span className="text-emerald-600 text-xs font-medium">رد آلي</span>
                        <Bot size={11} className="text-emerald-500" />
                      </div>
                      <div className="bg-emerald-50 border border-emerald-200 rounded-2xl rounded-tr-sm px-3.5 py-2.5">
                        <p className="text-emerald-800 text-sm whitespace-pre-wrap leading-relaxed">{msg.text}</p>
                        <p className="text-emerald-400 text-xs mt-1 text-left">{formatTime(msg.time)}</p>
                      </div>
                    </div>
                  </div>
                );
              }

              if (isPatient) {
                return (
                  <div key={msg.id} className="flex justify-start">
                    <div className="max-w-[80%]">
                      <div className="bg-blue-600 rounded-2xl rounded-tl-sm px-3.5 py-2.5">
                        <p className="text-white text-sm whitespace-pre-wrap leading-relaxed">{msg.text}</p>
                        <div className="flex items-center gap-1 mt-1 justify-end">
                          <p className="text-blue-200/60 text-xs">{formatTime(msg.time)}</p>
                          <CheckCheck size={11} className="text-blue-200/60" />
                        </div>
                      </div>
                    </div>
                  </div>
                );
              }

              return (
                <div key={msg.id} className="flex justify-end">
                  <div className="max-w-[80%]">
                    <div className="bg-white border border-gray-200 rounded-2xl rounded-tr-sm px-3.5 py-2.5 shadow-sm">
                      <p className="text-gray-800 text-sm whitespace-pre-wrap leading-relaxed">{msg.text}</p>
                      <p className="text-gray-400 text-xs mt-1 text-left">{formatTime(msg.time)}</p>
                    </div>
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          <div className="p-3 border-t border-gray-100 bg-white">
            <div className="flex items-end gap-2">
              <button
                className="w-9 h-9 flex-shrink-0 flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                title="إرفاق ملف"
              >
                <Paperclip size={18} />
              </button>
              <textarea
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="اكتب رسالتك..."
                rows={1}
                className="flex-1 px-3.5 py-2 bg-gray-50 border border-gray-200 rounded-xl text-gray-800 placeholder:text-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 resize-none leading-relaxed"
                style={{ minHeight: '38px', maxHeight: '100px' }}
                onInput={(e) => {
                  const t = e.target as HTMLTextAreaElement;
                  t.style.height = 'auto';
                  t.style.height = Math.min(t.scrollHeight, 100) + 'px';
                }}
              />
              <button
                onClick={sendMessage}
                disabled={!newMessage.trim() || sending}
                className="w-9 h-9 flex-shrink-0 bg-blue-600 hover:bg-blue-500 rounded-xl text-white flex items-center justify-center transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {sending ? (
                  <div className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                ) : (
                  <Send size={16} />
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
