import React, { useState, useEffect, useRef } from 'react';
import { MessageCircle, X, Send, Bot } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

interface ChatWidgetProps {
  doctorId: string;
  doctorName: string;
}

export const ChatWidget: React.FC<ChatWidgetProps> = ({ doctorId, doctorName }) => {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState(false);
  const [botEnabled, setBotEnabled] = useState(false);
  const [botSettings, setBotSettings] = useState<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && user) {
      initializeChat();
      checkDoctorStatus();
    }
  }, [isOpen, user]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const checkDoctorStatus = async () => {
    const { data: statusData } = await supabase
      .from('doctor_online_status')
      .select('is_online')
      .eq('doctor_id', doctorId)
      .maybeSingle();

    setIsOnline(statusData?.is_online || false);

    const { data: settingsData } = await supabase
      .from('doctor_bot_settings')
      .select('*')
      .eq('doctor_id', doctorId)
      .maybeSingle();

    if (settingsData) {
      setBotEnabled(settingsData.is_enabled);
      setBotSettings(settingsData);
    }
  };

  const initializeChat = async () => {
    if (!user) return;

    const { data: existingConv } = await supabase
      .from('conversations')
      .select('id')
      .eq('patient_id', user.id)
      .eq('doctor_id', doctorId)
      .maybeSingle();

    if (existingConv) {
      setConversationId(existingConv.id);
      loadMessages(existingConv.id);
    } else {
      const { data: newConv } = await supabase
        .from('conversations')
        .insert({
          patient_id: user.id,
          doctor_id: doctorId,
        })
        .select('id')
        .single();

      if (newConv) {
        setConversationId(newConv.id);
      }
    }
  };

  const loadMessages = async (convId: string) => {
    const { data } = await supabase
      .from('messages')
      .select('*')
      .eq('conversation_id', convId)
      .order('created_at', { ascending: true });

    setMessages(data || []);
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !user || !conversationId) return;

    const { data: doctorUser } = await supabase
      .from('doctor_profiles')
      .select('user_id')
      .eq('id', doctorId)
      .maybeSingle();

    if (!doctorUser) return;

    const messageData = {
      conversation_id: conversationId,
      sender_id: user.id,
      receiver_id: doctorUser.user_id,
      message_text: newMessage,
      is_bot_reply: false,
    };

    await supabase.from('messages').insert(messageData);

    setMessages([...messages, { ...messageData, created_at: new Date() }]);
    setNewMessage('');

    if (!isOnline && botEnabled) {
      setTimeout(() => sendBotReply(newMessage), 1000);
    }
  };

  const sendBotReply = async (userMessage: string) => {
    const { data: faqData } = await supabase
      .from('bot_faq')
      .select('*')
      .eq('doctor_id', doctorId)
      .eq('is_active', true);

    let botResponse = botSettings?.offline_message || 'الدكتور غير متصل حالياً. سيرد عليك قريباً';

    if (faqData && faqData.length > 0) {
      const matchedFaq = faqData.find((faq) => {
        const keywords = faq.keywords || [];
        return keywords.some((keyword: string) =>
          userMessage.toLowerCase().includes(keyword.toLowerCase())
        ) || userMessage.toLowerCase().includes(faq.question.toLowerCase());
      });

      if (matchedFaq) {
        botResponse = `${matchedFaq.answer}\n\nهذا رد تلقائي من البوت الذكي. سيرد عليك الدكتور شخصياً عند اتصاله`;

        await supabase
          .from('bot_faq')
          .update({ usage_count: matchedFaq.usage_count + 1 })
          .eq('id', matchedFaq.id);
      }
    }

    const { data: doctorUser } = await supabase
      .from('doctor_profiles')
      .select('user_id')
      .eq('id', doctorId)
      .maybeSingle();

    if (!doctorUser) return;

    const botMessageData = {
      conversation_id: conversationId,
      sender_id: doctorUser.user_id,
      receiver_id: user?.id,
      message_text: botResponse,
      is_bot_reply: true,
    };

    await supabase.from('messages').insert(botMessageData);
    setMessages((prev) => [...prev, { ...botMessageData, created_at: new Date() }]);
  };

  if (!user) return null;

  return (
    <>
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 w-16 h-16 bg-gradient-to-r from-[#00d2ff] to-[#3a7bd5] rounded-full shadow-lg flex items-center justify-center text-white hover:scale-110 transition-transform z-50"
        >
          <MessageCircle size={28} />
        </button>
      )}

      {isOpen && (
        <div className="fixed bottom-6 right-6 w-96 h-[600px] bg-[#0a0e27] border border-white/10 rounded-2xl shadow-2xl flex flex-col z-50">
          <div className="gradient-primary p-4 flex items-center justify-between rounded-t-2xl">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center text-white font-bold">
                  {doctorName[0]}
                </div>
                {isOnline && (
                  <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-400 rounded-full border-2 border-[#0a0e27]"></div>
                )}
              </div>
              <div>
                <h3 className="text-white font-bold">{doctorName}</h3>
                <p className="text-xs text-white/70">
                  {isOnline ? 'متصل الآن' : 'غير متصل'}
                  {!isOnline && botEnabled && ' • بوت ذكي متاح'}
                </p>
              </div>
            </div>
            <button onClick={() => setIsOpen(false)} className="text-white/80 hover:text-white">
              <X size={24} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.length === 0 && (
              <div className="text-center text-white/40 mt-8">
                <MessageCircle size={48} className="mx-auto mb-3 opacity-30" />
                <p>ابدأ محادثة مع {doctorName}</p>
              </div>
            )}
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${msg.sender_id === user.id ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[75%] rounded-2xl px-4 py-2 ${
                    msg.sender_id === user.id
                      ? 'bg-gradient-to-r from-[#00d2ff] to-[#3a7bd5] text-white'
                      : msg.is_bot_reply
                      ? 'bg-purple-500/20 text-purple-200 border border-purple-500/30'
                      : 'bg-white/10 text-white'
                  }`}
                >
                  {msg.is_bot_reply && (
                    <div className="flex items-center gap-1 text-xs mb-1 opacity-80">
                      <Bot size={12} />
                      <span>رد تلقائي</span>
                    </div>
                  )}
                  <p className="text-sm whitespace-pre-wrap">{msg.message_text}</p>
                  <p className="text-xs opacity-60 mt-1">
                    {new Date(msg.created_at).toLocaleTimeString('ar-EG', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          <div className="p-4 border-t border-white/10">
            <div className="flex gap-2">
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                placeholder="اكتب رسالتك..."
                className="flex-1 px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-white/40 focus:ring-2 focus:ring-[#00d2ff] focus:outline-none"
              />
              <button
                onClick={sendMessage}
                disabled={!newMessage.trim()}
                className="px-4 py-3 bg-gradient-to-r from-[#00d2ff] to-[#3a7bd5] rounded-xl text-white disabled:opacity-50 disabled:cursor-not-allowed hover:scale-105 transition-transform"
              >
                <Send size={20} />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
