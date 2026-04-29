import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { MessageCircle, Send, Search } from 'lucide-react';

export const Messages: React.FC = () => {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<any[]>([]);
  const [selectedConv, setSelectedConv] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (user) {
      fetchConversations();
    }
  }, [user]);

  useEffect(() => {
    if (selectedConv) {
      fetchMessages(selectedConv.id);
      subscribeToMessages(selectedConv.id);
    }
  }, [selectedConv]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const fetchConversations = async () => {
    if (!user) return;

    const { data: doctorProfile } = await supabase
      .from('doctor_profiles')
      .select('id')
      .eq('user_id', user.id)
      .maybeSingle();

    let query;
    if (doctorProfile) {
      query = supabase
        .from('conversations')
        .select('*, patient:users!conversations_patient_id_fkey(name, email)')
        .eq('doctor_id', doctorProfile.id);
    } else {
      query = supabase
        .from('conversations')
        .select('*, doctor:doctor_profiles!conversations_doctor_id_fkey(id, user_id, users(name))')
        .eq('patient_id', user.id);
    }

    const { data } = await query.order('updated_at', { ascending: false });
    setConversations(data || []);
  };

  const fetchMessages = async (convId: string) => {
    const { data } = await supabase
      .from('messages')
      .select('*')
      .eq('conversation_id', convId)
      .order('created_at', { ascending: true });

    setMessages(data || []);

    await supabase
      .from('messages')
      .update({ status: 'read' })
      .eq('conversation_id', convId)
      .eq('receiver_id', user?.id);
  };

  const subscribeToMessages = (convId: string) => {
    const channel = supabase
      .channel(`messages:${convId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${convId}`,
        },
        (payload) => {
          setMessages((prev) => [...prev, payload.new]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedConv || !user) return;

    const receiverId = selectedConv.patient_id === user.id
      ? selectedConv.doctor?.user_id
      : selectedConv.patient_id;

    await supabase.from('messages').insert({
      conversation_id: selectedConv.id,
      sender_id: user.id,
      receiver_id: receiverId,
      message_text: newMessage,
      is_bot_reply: false,
    });

    setNewMessage('');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0e27] via-[#1a1f3a] to-[#0a0e27]">
      <div className="max-w-7xl mx-auto p-4 h-screen flex gap-4">
        <div className="w-80 card flex flex-col">
          <div className="p-4 border-b border-white/10">
            <h2 className="text-xl font-bold text-white mb-4">المحادثات</h2>
            <div className="relative">
              <Search className="absolute left-3 top-3 text-white/40" size={20} />
              <input
                type="text"
                placeholder="بحث..."
                className="w-full pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder:text-white/40 focus:ring-2 focus:ring-[#00d2ff]"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {conversations.length === 0 ? (
              <div className="p-8 text-center text-white/40">
                <MessageCircle size={48} className="mx-auto mb-3 opacity-30" />
                <p>لا توجد محادثات</p>
              </div>
            ) : (
              conversations.map((conv) => (
                <div
                  key={conv.id}
                  onClick={() => setSelectedConv(conv)}
                  className={`p-4 border-b border-white/5 cursor-pointer hover:bg-white/5 ${
                    selectedConv?.id === conv.id ? 'bg-white/10' : ''
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="w-12 h-12 bg-gradient-to-r from-[#00d2ff] to-[#3a7bd5] rounded-full flex items-center justify-center text-white font-bold">
                      {conv.patient?.name?.[0] || conv.doctor?.users?.name?.[0] || '?'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-white font-semibold truncate">
                        {conv.patient?.name || conv.doctor?.users?.name || 'محادثة'}
                      </h3>
                      <p className="text-white/60 text-sm truncate">{conv.last_message || 'لا توجد رسائل'}</p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="flex-1 card flex flex-col">
          {!selectedConv ? (
            <div className="flex-1 flex items-center justify-center text-white/40">
              <div className="text-center">
                <MessageCircle size={64} className="mx-auto mb-4 opacity-30" />
                <p>اختر محادثة لبدء المراسلة</p>
              </div>
            </div>
          ) : (
            <>
              <div className="p-4 border-b border-white/10">
                <h3 className="text-xl font-bold text-white">
                  {selectedConv.patient?.name || selectedConv.doctor?.users?.name}
                </h3>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {messages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`flex ${msg.sender_id === user?.id ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[70%] rounded-2xl px-4 py-2 ${
                        msg.sender_id === user?.id
                          ? 'bg-gradient-to-r from-[#00d2ff] to-[#3a7bd5] text-white'
                          : 'bg-white/10 text-white'
                      }`}
                    >
                      <p className="whitespace-pre-wrap">{msg.message_text}</p>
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
                    className="flex-1 px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-white/40 focus:ring-2 focus:ring-[#00d2ff]"
                  />
                  <button
                    onClick={sendMessage}
                    disabled={!newMessage.trim()}
                    className="px-6 py-3 bg-gradient-to-r from-[#00d2ff] to-[#3a7bd5] rounded-xl text-white disabled:opacity-50"
                  >
                    <Send size={20} />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
