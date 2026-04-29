import React, { useState, useEffect, useRef, useCallback } from 'react';
import { PatientLayout } from '../../components/PatientLayout';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { MessageCircle, Send, Search, Paperclip, Bot, CheckCheck, Check, X, Image as ImageIcon } from 'lucide-react';

interface Conversation {
  id: string;
  doctorId: string;
  doctorName: string;
  doctorImage: string | null;
  lastMessage: string;
  lastMessageTime: string;
  unread: number;
}

interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  message: string;
  time: string;
  isRead: boolean;
  isBotReply: boolean;
  attachmentUrl?: string | null;
}

const MOCK_CONVERSATIONS: Conversation[] = [
  {
    id: 'conv_1',
    doctorId: 'doc_1',
    doctorName: 'د. أحمد علي',
    doctorImage: 'https://randomuser.me/api/portraits/men/1.jpg',
    lastMessage: 'تم استلام روشتتك',
    lastMessageTime: '2026-04-08T10:30:00Z',
    unread: 0,
  },
  {
    id: 'conv_2',
    doctorId: 'doc_2',
    doctorName: 'د. سارة محمد',
    doctorImage: 'https://randomuser.me/api/portraits/women/1.jpg',
    lastMessage: 'موعدك يوم الأحد',
    lastMessageTime: '2026-04-07T15:20:00Z',
    unread: 2,
  },
];

const MOCK_MESSAGES: Record<string, Message[]> = {
  conv_1: [
    {
      id: 'm1',
      conversationId: 'conv_1',
      senderId: 'doc_1',
      message: 'مرحباً، كيف حالك اليوم؟',
      time: '2026-04-08T10:00:00Z',
      isRead: true,
      isBotReply: false,
    },
    {
      id: 'm2',
      conversationId: 'conv_1',
      senderId: 'patient',
      message: 'بخير الحمد لله دكتور، أريد الاستفسار عن الجرعة',
      time: '2026-04-08T10:15:00Z',
      isRead: true,
      isBotReply: false,
    },
    {
      id: 'm3',
      conversationId: 'conv_1',
      senderId: 'bot',
      message: 'الجرعة المعتادة هي قرص واحد صباحاً وقرص مساءً بعد الأكل. إذا كان لديك أي استفسار إضافي سيرد عليك الدكتور قريباً.',
      time: '2026-04-08T10:16:00Z',
      isRead: true,
      isBotReply: true,
    },
    {
      id: 'm4',
      conversationId: 'conv_1',
      senderId: 'doc_1',
      message: 'تم استلام روشتتك، يمكنك صرفها من الصيدلية',
      time: '2026-04-08T10:30:00Z',
      isRead: true,
      isBotReply: false,
    },
    {
      id: 'm5',
      conversationId: 'conv_1',
      senderId: 'patient',
      message: 'شكراً دكتور',
      time: '2026-04-08T10:32:00Z',
      isRead: true,
      isBotReply: false,
    },
  ],
  conv_2: [
    {
      id: 'm6',
      conversationId: 'conv_2',
      senderId: 'doc_2',
      message: 'يرجى تأكيد حضور موعدك يوم الأحد الساعة 10 صباحاً',
      time: '2026-04-07T15:20:00Z',
      isRead: false,
      isBotReply: false,
    },
    {
      id: 'm7',
      conversationId: 'conv_2',
      senderId: 'doc_2',
      message: 'موعدك يوم الأحد',
      time: '2026-04-07T15:22:00Z',
      isRead: false,
      isBotReply: false,
    },
  ],
};

function formatTime(iso: string) {
  const d = new Date(iso);
  const now = new Date();
  const isToday = d.toDateString() === now.toDateString();
  if (isToday) {
    return d.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
  }
  return d.toLocaleDateString('ar-EG', { month: 'short', day: 'numeric' });
}

export const PatientMessages: React.FC = () => {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConvId, setSelectedConvId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

  const selectedConv = conversations.find((c) => c.id === selectedConvId) ?? null;

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  const mapDbMessage = useCallback(
    (row: Record<string, unknown>, patientUserId: string): Message => ({
      id: String(row.id),
      conversationId: String(row.conversation_id),
      senderId: row.sender_id === patientUserId ? 'patient' : row.is_bot_reply ? 'bot' : String(row.sender_id),
      message: String(row.message_text ?? ''),
      time: String(row.created_at),
      isRead: row.status === 'read',
      isBotReply: Boolean(row.is_bot_reply),
      attachmentUrl: row.attachment_url ? String(row.attachment_url) : null,
    }),
    []
  );

  const fetchConversations = useCallback(async () => {
    if (!user) return;
    try {
      const { data } = await supabase
        .from('conversations')
        .select('id, updated_at, last_message, doctor:doctor_profiles!conversations_doctor_id_fkey(id, user_id, users(name, profile_photo))')
        .eq('patient_id', user.id)
        .order('updated_at', { ascending: false });

      if (data && data.length > 0) {
        const mapped: Conversation[] = await Promise.all(
          (data as Record<string, unknown>[]).map(async (row) => {
            const doctor = row.doctor as Record<string, unknown> | null;
            const doctorUsers = doctor ? (doctor.users as Record<string, unknown> | null) : null;
            const doctorUserId = doctor ? String(doctor.user_id ?? '') : '';
            const { count } = await supabase
              .from('messages')
              .select('id', { count: 'exact', head: true })
              .eq('conversation_id', row.id)
              .eq('receiver_id', user.id)
              .neq('status', 'read');

            return {
              id: String(row.id),
              doctorId: doctorUserId,
              doctorName: doctorUsers ? String(doctorUsers.name ?? 'دكتور') : 'دكتور',
              doctorImage: doctorUsers ? (doctorUsers.profile_photo as string | null) : null,
              lastMessage: row.last_message ? String(row.last_message) : 'لا توجد رسائل',
              lastMessageTime: String(row.updated_at),
              unread: count ?? 0,
            };
          })
        );
        setConversations(mapped);
      } else {
        setConversations(MOCK_CONVERSATIONS);
      }
    } catch {
      setConversations(MOCK_CONVERSATIONS);
    } finally {
      setLoading(false);
    }
  }, [user]);

  const fetchMessages = useCallback(
    async (convId: string) => {
      if (!user) return;
      const isMock = convId.startsWith('conv_');
      if (isMock) {
        setMessages(MOCK_MESSAGES[convId] ?? []);
        setConversations((prev) =>
          prev.map((c) => (c.id === convId ? { ...c, unread: 0 } : c))
        );
        return;
      }

      const { data } = await supabase
        .from('messages')
        .select('*')
        .eq('conversation_id', convId)
        .order('created_at', { ascending: true });

      setMessages((data ?? []).map((r) => mapDbMessage(r as Record<string, unknown>, user.id)));

      await supabase
        .from('messages')
        .update({ status: 'read' })
        .eq('conversation_id', convId)
        .eq('receiver_id', user.id);

      setConversations((prev) =>
        prev.map((c) => (c.id === convId ? { ...c, unread: 0 } : c))
      );
    },
    [user, mapDbMessage]
  );

  const subscribeToMessages = useCallback(
    (convId: string) => {
      if (convId.startsWith('conv_')) return;
      if (channelRef.current) supabase.removeChannel(channelRef.current);
      channelRef.current = supabase
        .channel(`patient-messages-${convId}`)
        .on(
          'postgres_changes',
          { event: 'INSERT', schema: 'public', table: 'messages', filter: `conversation_id=eq.${convId}` },
          (payload) => {
            if (!user) return;
            const msg = mapDbMessage(payload.new as Record<string, unknown>, user.id);
            setMessages((prev) => [...prev, msg]);
            if (msg.senderId !== 'patient') {
              supabase.from('messages').update({ status: 'read' }).eq('id', payload.new.id);
            }
          }
        )
        .subscribe();
    },
    [user, mapDbMessage]
  );

  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  useEffect(() => {
    if (selectedConvId) {
      fetchMessages(selectedConvId);
      subscribeToMessages(selectedConvId);
    }
    return () => {
      if (channelRef.current) supabase.removeChannel(channelRef.current);
    };
  }, [selectedConvId, fetchMessages, subscribeToMessages]);

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedConv || !user || sending) return;

    const isMock = selectedConv.id.startsWith('conv_');
    if (isMock) {
      const mockMsg: Message = {
        id: `m_${Date.now()}`,
        conversationId: selectedConv.id,
        senderId: 'patient',
        message: newMessage.trim(),
        time: new Date().toISOString(),
        isRead: false,
        isBotReply: false,
      };
      setMessages((prev) => [...prev, mockMsg]);
      setConversations((prev) =>
        prev.map((c) =>
          c.id === selectedConv.id ? { ...c, lastMessage: newMessage.trim(), lastMessageTime: mockMsg.time } : c
        )
      );
      setNewMessage('');
      return;
    }

    setSending(true);
    try {
      const { data: conv } = await supabase
        .from('conversations')
        .select('doctor_id, doctor:doctor_profiles!conversations_doctor_id_fkey(user_id)')
        .eq('id', selectedConv.id)
        .maybeSingle();

      const receiverId = (conv?.doctor as Record<string, unknown> | null)?.user_id;

      await supabase.from('messages').insert({
        conversation_id: selectedConv.id,
        sender_id: user.id,
        receiver_id: receiverId ?? null,
        message_text: newMessage.trim(),
        is_bot_reply: false,
      });

      await supabase
        .from('conversations')
        .update({ last_message: newMessage.trim(), updated_at: new Date().toISOString() })
        .eq('id', selectedConv.id);

      setNewMessage('');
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

  const filteredConversations = conversations.filter((c) =>
    c.doctorName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <PatientLayout>
      <div className="h-[calc(100vh-80px)] flex gap-4" dir="rtl">
        <div className="w-80 flex-shrink-0 bg-white/5 border border-white/10 rounded-2xl flex flex-col overflow-hidden">
          <div className="p-4 border-b border-white/10">
            <h2 className="text-xl font-bold text-white mb-3">مراسلاتي</h2>
            <div className="relative">
              <Search size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="بحث في المحادثات..."
                className="w-full pr-9 pl-4 py-2 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-white/30 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <div className="flex items-center justify-center py-16">
                <div className="w-6 h-6 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
              </div>
            ) : filteredConversations.length === 0 ? (
              <div className="py-12 text-center">
                <MessageCircle size={40} className="text-white/10 mx-auto mb-3" />
                <p className="text-white/30 text-sm">لا توجد محادثات</p>
              </div>
            ) : (
              filteredConversations.map((conv) => (
                <button
                  key={conv.id}
                  onClick={() => setSelectedConvId(conv.id)}
                  className={`w-full text-right p-4 border-b border-white/5 transition-colors ${
                    selectedConvId === conv.id
                      ? 'bg-blue-600/20 border-r-2 border-r-blue-500'
                      : 'hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="relative flex-shrink-0">
                      {conv.doctorImage ? (
                        <img
                          src={conv.doctorImage}
                          alt={conv.doctorName}
                          className="w-11 h-11 rounded-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display = 'none';
                          }}
                        />
                      ) : (
                        <div className="w-11 h-11 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white font-bold text-sm">
                          {conv.doctorName.charAt(0)}
                        </div>
                      )}
                      <span className="absolute bottom-0 left-0 w-3 h-3 bg-green-400 border-2 border-[#0a0e27] rounded-full" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-0.5">
                        <span className={`font-semibold text-sm truncate ${conv.unread > 0 ? 'text-white' : 'text-white/80'}`}>
                          {conv.doctorName}
                        </span>
                        <span className="text-white/30 text-xs flex-shrink-0 mr-2">
                          {formatTime(conv.lastMessageTime)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <p className={`text-xs truncate ${conv.unread > 0 ? 'text-blue-300 font-medium' : 'text-white/40'}`}>
                          {conv.lastMessage}
                        </p>
                        {conv.unread > 0 && (
                          <span className="flex-shrink-0 mr-2 w-5 h-5 bg-blue-500 rounded-full text-white text-xs flex items-center justify-center font-bold">
                            {conv.unread}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        <div className="flex-1 bg-white/5 border border-white/10 rounded-2xl flex flex-col overflow-hidden">
          {!selectedConv ? (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4">
                  <MessageCircle size={36} className="text-white/20" />
                </div>
                <p className="text-white/40 font-medium">اختر محادثة لبدء المراسلة</p>
                <p className="text-white/20 text-sm mt-1">ستظهر رسائلك هنا</p>
              </div>
            </div>
          ) : (
            <>
              <div className="p-4 border-b border-white/10 flex items-center gap-3">
                <div className="relative">
                  {selectedConv.doctorImage ? (
                    <img
                      src={selectedConv.doctorImage}
                      alt={selectedConv.doctorName}
                      className="w-10 h-10 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white font-bold text-sm">
                      {selectedConv.doctorName.charAt(0)}
                    </div>
                  )}
                  <span className="absolute bottom-0 left-0 w-2.5 h-2.5 bg-green-400 border-2 border-[#0a0e27] rounded-full" />
                </div>
                <div>
                  <h3 className="text-white font-bold text-sm">{selectedConv.doctorName}</h3>
                  <p className="text-green-400 text-xs">متصل الآن</p>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {messages.map((msg) => {
                  const isPatient = msg.senderId === 'patient';
                  const isBot = msg.isBotReply || msg.senderId === 'bot';

                  if (isBot) {
                    return (
                      <div key={msg.id} className="flex justify-start">
                        <div className="max-w-[75%]">
                          <div className="flex items-center gap-1.5 mb-1">
                            <Bot size={12} className="text-emerald-400" />
                            <span className="text-emerald-400 text-xs font-medium">رد آلي</span>
                          </div>
                          <div className="bg-emerald-500/15 border border-emerald-500/25 rounded-2xl rounded-tl-sm px-4 py-2.5">
                            <p className="text-emerald-100 text-sm whitespace-pre-wrap leading-relaxed">{msg.message}</p>
                            <p className="text-emerald-400/50 text-xs mt-1.5">{formatTime(msg.time)}</p>
                          </div>
                        </div>
                      </div>
                    );
                  }

                  if (isPatient) {
                    return (
                      <div key={msg.id} className="flex justify-start">
                        <div className="max-w-[75%]">
                          <div className="bg-blue-600 rounded-2xl rounded-tl-sm px-4 py-2.5">
                            <p className="text-white text-sm whitespace-pre-wrap leading-relaxed">{msg.message}</p>
                            {msg.attachmentUrl && (
                              <a href={msg.attachmentUrl} target="_blank" rel="noopener noreferrer"
                                className="flex items-center gap-1.5 mt-2 text-blue-200 text-xs underline">
                                <ImageIcon size={12} />
                                عرض المرفق
                              </a>
                            )}
                            <div className="flex items-center justify-end gap-1 mt-1">
                              <p className="text-blue-200/60 text-xs">{formatTime(msg.time)}</p>
                              {msg.isRead ? (
                                <CheckCheck size={12} className="text-blue-200/60" />
                              ) : (
                                <Check size={12} className="text-blue-200/40" />
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div key={msg.id} className="flex justify-end">
                      <div className="max-w-[75%]">
                        <div className="bg-white/10 border border-white/10 rounded-2xl rounded-tr-sm px-4 py-2.5">
                          <p className="text-white text-sm whitespace-pre-wrap leading-relaxed">{msg.message}</p>
                          {msg.attachmentUrl && (
                            <a href={msg.attachmentUrl} target="_blank" rel="noopener noreferrer"
                              className="flex items-center gap-1.5 mt-2 text-white/60 text-xs underline">
                              <ImageIcon size={12} />
                              عرض المرفق
                            </a>
                          )}
                          <p className="text-white/30 text-xs mt-1">{formatTime(msg.time)}</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              <div className="p-4 border-t border-white/10">
                <div className="flex items-end gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*,application/pdf"
                    className="hidden"
                    onChange={() => {}}
                  />
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="w-10 h-10 flex-shrink-0 flex items-center justify-center bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-white/50 hover:text-white/80 transition-colors"
                    title="إرفاق ملف"
                  >
                    <Paperclip size={18} />
                  </button>
                  <div className="flex-1 relative">
                    <textarea
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder="اكتب رسالتك..."
                      rows={1}
                      className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-white/30 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none leading-relaxed"
                      style={{ minHeight: '42px', maxHeight: '120px' }}
                      onInput={(e) => {
                        const t = e.target as HTMLTextAreaElement;
                        t.style.height = 'auto';
                        t.style.height = Math.min(t.scrollHeight, 120) + 'px';
                      }}
                    />
                    {newMessage && (
                      <button
                        onClick={() => setNewMessage('')}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors"
                      >
                        <X size={14} />
                      </button>
                    )}
                  </div>
                  <button
                    onClick={sendMessage}
                    disabled={!newMessage.trim() || sending}
                    className="w-10 h-10 flex-shrink-0 flex items-center justify-center bg-blue-600 hover:bg-blue-500 rounded-xl text-white transition-colors disabled:opacity-40 disabled:cursor-not-allowed shadow-lg shadow-blue-900/30"
                  >
                    {sending ? (
                      <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                    ) : (
                      <Send size={18} />
                    )}
                  </button>
                </div>
                <p className="text-white/20 text-xs mt-2 text-center">اضغط Enter للإرسال، Shift+Enter للسطر الجديد</p>
              </div>
            </>
          )}
        </div>
      </div>
    </PatientLayout>
  );
};
