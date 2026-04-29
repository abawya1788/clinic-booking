import React, { useState, useEffect, useRef, useCallback } from 'react';
import { DoctorLayout } from '../../components/DoctorLayout';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { VideoCall } from '../../components/VideoCall';
import { MessageCircle, Send, Search, Paperclip, Bot, CheckCheck, Check, X, Image as ImageIcon, User, Video } from 'lucide-react';

interface Conversation {
  id: string;
  patientId: string;
  patientName: string;
  patientImage: string | null;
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
    id: 'dconv_1',
    patientId: 'p1',
    patientName: 'أحمد علي',
    patientImage: 'https://randomuser.me/api/portraits/men/3.jpg',
    lastMessage: 'شكراً دكتور',
    lastMessageTime: '2026-04-08T10:32:00Z',
    unread: 0,
  },
  {
    id: 'dconv_2',
    patientId: 'p2',
    patientName: 'سارة محمود',
    patientImage: 'https://randomuser.me/api/portraits/women/2.jpg',
    lastMessage: 'سأحضر الموعد',
    lastMessageTime: '2026-04-07T14:00:00Z',
    unread: 1,
  },
];

const MOCK_MESSAGES: Record<string, Message[]> = {
  dconv_1: [
    {
      id: 'dm1',
      conversationId: 'dconv_1',
      senderId: 'p1',
      message: 'بخير الحمد لله دكتور، أريد الاستفسار عن الجرعة',
      time: '2026-04-08T10:15:00Z',
      isRead: true,
      isBotReply: false,
    },
    {
      id: 'dm2',
      conversationId: 'dconv_1',
      senderId: 'bot',
      message: 'الجرعة المعتادة هي قرص واحد صباحاً وقرص مساءً بعد الأكل.',
      time: '2026-04-08T10:16:00Z',
      isRead: true,
      isBotReply: true,
    },
    {
      id: 'dm3',
      conversationId: 'dconv_1',
      senderId: 'doctor',
      message: 'تم استلام روشتتك، يمكنك صرفها من الصيدلية',
      time: '2026-04-08T10:30:00Z',
      isRead: true,
      isBotReply: false,
    },
    {
      id: 'dm4',
      conversationId: 'dconv_1',
      senderId: 'p1',
      message: 'شكراً دكتور',
      time: '2026-04-08T10:32:00Z',
      isRead: true,
      isBotReply: false,
    },
  ],
  dconv_2: [
    {
      id: 'dm5',
      conversationId: 'dconv_2',
      senderId: 'doctor',
      message: 'يرجى تأكيد حضور موعدك يوم الأحد الساعة 10 صباحاً',
      time: '2026-04-07T13:50:00Z',
      isRead: true,
      isBotReply: false,
    },
    {
      id: 'dm6',
      conversationId: 'dconv_2',
      senderId: 'p2',
      message: 'سأحضر الموعد',
      time: '2026-04-07T14:00:00Z',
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

export const DoctorMessages: React.FC = () => {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConvId, setSelectedConvId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showVideoCall, setShowVideoCall] = useState(false);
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
    (row: Record<string, unknown>, doctorUserId: string): Message => ({
      id: String(row.id),
      conversationId: String(row.conversation_id),
      senderId: row.sender_id === doctorUserId ? 'doctor' : row.is_bot_reply ? 'bot' : String(row.sender_id),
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
      const { data: doctorProfile } = await supabase
        .from('doctor_profiles')
        .select('id')
        .eq('user_id', user.id)
        .maybeSingle();

      if (!doctorProfile) {
        setConversations(MOCK_CONVERSATIONS);
        setLoading(false);
        return;
      }

      const { data } = await supabase
        .from('conversations')
        .select('id, updated_at, last_message, patient_id, patient:users!conversations_patient_id_fkey(name, profile_photo)')
        .eq('doctor_id', doctorProfile.id)
        .order('updated_at', { ascending: false });

      if (data && data.length > 0) {
        const mapped: Conversation[] = await Promise.all(
          (data as Record<string, unknown>[]).map(async (row) => {
            const patient = row.patient as Record<string, unknown> | null;
            const { count } = await supabase
              .from('messages')
              .select('id', { count: 'exact', head: true })
              .eq('conversation_id', row.id)
              .eq('receiver_id', user.id)
              .neq('status', 'read');

            return {
              id: String(row.id),
              patientId: String(row.patient_id ?? ''),
              patientName: patient ? String(patient.name ?? 'مريض') : 'مريض',
              patientImage: patient ? (patient.profile_photo as string | null) : null,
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
      const isMock = convId.startsWith('dconv_');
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
      if (convId.startsWith('dconv_')) return;
      if (channelRef.current) supabase.removeChannel(channelRef.current);
      channelRef.current = supabase
        .channel(`doctor-messages-${convId}`)
        .on(
          'postgres_changes',
          { event: 'INSERT', schema: 'public', table: 'messages', filter: `conversation_id=eq.${convId}` },
          (payload) => {
            if (!user) return;
            const msg = mapDbMessage(payload.new as Record<string, unknown>, user.id);
            setMessages((prev) => [...prev, msg]);
            if (msg.senderId !== 'doctor') {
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

    const isMock = selectedConv.id.startsWith('dconv_');
    if (isMock) {
      const mockMsg: Message = {
        id: `dm_${Date.now()}`,
        conversationId: selectedConv.id,
        senderId: 'doctor',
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
        .select('patient_id')
        .eq('id', selectedConv.id)
        .maybeSingle();

      await supabase.from('messages').insert({
        conversation_id: selectedConv.id,
        sender_id: user.id,
        receiver_id: (conv as Record<string, unknown> | null)?.patient_id ?? null,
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
    c.patientName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalUnread = conversations.reduce((s, c) => s + c.unread, 0);

  return (
    <>
    <DoctorLayout>
      <div className="h-[calc(100vh-80px)] flex gap-4" dir="rtl">
        <div className="w-80 flex-shrink-0 bg-white rounded-2xl shadow-sm border border-gray-100 flex flex-col overflow-hidden">
          <div className="p-4 border-b border-gray-100">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-bold text-gray-900">المراسلات</h2>
              {totalUnread > 0 && (
                <span className="bg-blue-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                  {totalUnread}
                </span>
              )}
            </div>
            <div className="relative">
              <Search size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="بحث عن مريض..."
                className="w-full pr-9 pl-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-gray-700 placeholder:text-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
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
                <MessageCircle size={40} className="text-gray-200 mx-auto mb-3" />
                <p className="text-gray-400 text-sm">لا توجد محادثات</p>
              </div>
            ) : (
              filteredConversations.map((conv) => (
                <button
                  key={conv.id}
                  onClick={() => setSelectedConvId(conv.id)}
                  className={`w-full text-right p-4 border-b border-gray-50 transition-colors ${
                    selectedConvId === conv.id
                      ? 'bg-blue-50 border-r-2 border-r-blue-500'
                      : 'hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="relative flex-shrink-0">
                      {conv.patientImage ? (
                        <img
                          src={conv.patientImage}
                          alt={conv.patientName}
                          className="w-11 h-11 rounded-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display = 'none';
                          }}
                        />
                      ) : (
                        <div className="w-11 h-11 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white">
                          <User size={20} />
                        </div>
                      )}
                      <span className="absolute bottom-0 left-0 w-3 h-3 bg-green-400 border-2 border-white rounded-full" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-0.5">
                        <span className={`font-semibold text-sm truncate ${conv.unread > 0 ? 'text-gray-900' : 'text-gray-700'}`}>
                          {conv.patientName}
                        </span>
                        <span className="text-gray-400 text-xs flex-shrink-0 mr-2">
                          {formatTime(conv.lastMessageTime)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <p className={`text-xs truncate ${conv.unread > 0 ? 'text-blue-600 font-medium' : 'text-gray-400'}`}>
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

        <div className="flex-1 bg-white rounded-2xl shadow-sm border border-gray-100 flex flex-col overflow-hidden">
          {!selectedConv ? (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                  <MessageCircle size={36} className="text-gray-200" />
                </div>
                <p className="text-gray-400 font-medium">اختر محادثة للرد على المريض</p>
                <p className="text-gray-300 text-sm mt-1">ستظهر الرسائل هنا</p>
              </div>
            </div>
          ) : (
            <>
              <div className="p-4 border-b border-gray-100 flex items-center gap-3 bg-gray-50/50">
                <div className="relative">
                  {selectedConv.patientImage ? (
                    <img
                      src={selectedConv.patientImage}
                      alt={selectedConv.patientName}
                      className="w-10 h-10 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white">
                      <User size={18} />
                    </div>
                  )}
                  <span className="absolute bottom-0 left-0 w-2.5 h-2.5 bg-green-400 border-2 border-white rounded-full" />
                </div>
                <div className="flex-1">
                  <h3 className="text-gray-900 font-bold text-sm">{selectedConv.patientName}</h3>
                  <p className="text-green-500 text-xs">متصل الآن</p>
                </div>
                <button
                  onClick={() => setShowVideoCall(true)}
                  className="flex items-center gap-1.5 bg-blue-50 hover:bg-blue-100 text-blue-600 text-xs font-medium px-3 py-1.5 rounded-lg transition"
                >
                  <Video size={14} />
                  مكالمة فيديو
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50/30">
                {messages.map((msg) => {
                  const isDoctor = msg.senderId === 'doctor';
                  const isBot = msg.isBotReply || msg.senderId === 'bot';

                  if (isBot) {
                    return (
                      <div key={msg.id} className="flex justify-start">
                        <div className="max-w-[75%]">
                          <div className="flex items-center gap-1.5 mb-1">
                            <Bot size={12} className="text-emerald-500" />
                            <span className="text-emerald-600 text-xs font-medium">رد آلي</span>
                          </div>
                          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl rounded-tl-sm px-4 py-2.5">
                            <p className="text-emerald-800 text-sm whitespace-pre-wrap leading-relaxed">{msg.message}</p>
                            <p className="text-emerald-400 text-xs mt-1.5">{formatTime(msg.time)}</p>
                          </div>
                        </div>
                      </div>
                    );
                  }

                  if (isDoctor) {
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
                        <div className="bg-white border border-gray-200 rounded-2xl rounded-tr-sm px-4 py-2.5 shadow-sm">
                          <p className="text-gray-800 text-sm whitespace-pre-wrap leading-relaxed">{msg.message}</p>
                          {msg.attachmentUrl && (
                            <a href={msg.attachmentUrl} target="_blank" rel="noopener noreferrer"
                              className="flex items-center gap-1.5 mt-2 text-gray-500 text-xs underline">
                              <ImageIcon size={12} />
                              عرض المرفق
                            </a>
                          )}
                          <p className="text-gray-400 text-xs mt-1">{formatTime(msg.time)}</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              <div className="p-4 border-t border-gray-100 bg-white">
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
                    className="w-10 h-10 flex-shrink-0 flex items-center justify-center bg-gray-100 hover:bg-gray-200 border border-gray-200 rounded-xl text-gray-400 hover:text-gray-600 transition-colors"
                    title="إرفاق ملف"
                  >
                    <Paperclip size={18} />
                  </button>
                  <div className="flex-1 relative">
                    <textarea
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder="اكتب ردك على المريض..."
                      rows={1}
                      className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-gray-800 placeholder:text-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 resize-none leading-relaxed"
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
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-300 hover:text-gray-500 transition-colors"
                      >
                        <X size={14} />
                      </button>
                    )}
                  </div>
                  <button
                    onClick={sendMessage}
                    disabled={!newMessage.trim() || sending}
                    className="w-10 h-10 flex-shrink-0 flex items-center justify-center bg-blue-600 hover:bg-blue-500 rounded-xl text-white transition-colors disabled:opacity-40 disabled:cursor-not-allowed shadow-sm"
                  >
                    {sending ? (
                      <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                    ) : (
                      <Send size={18} />
                    )}
                  </button>
                </div>
                <p className="text-gray-300 text-xs mt-2 text-center">Enter للإرسال، Shift+Enter للسطر الجديد</p>
              </div>
            </>
          )}
        </div>
      </div>
    </DoctorLayout>

      {showVideoCall && selectedConv && (
        <VideoCall
          participantName={selectedConv.patientName}
          participantRole="مريض"
          onClose={() => setShowVideoCall(false)}
        />
      )}
    </>
  );
};
