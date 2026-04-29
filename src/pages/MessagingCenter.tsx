import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { MessageCircle, Send, Search, Paperclip, CheckCheck, Check, X, Users, User, Building2, FlaskConical, Pill, Factory, Plus, MoreVertical, Phone, Video, Star, Archive, Bell, BellOff, Hash, Globe, Lock, ChevronDown, Filter, Trash2, CreditCard as Edit3, Image as ImageIcon, FileText, MapPin, Smile, Mic, ArrowRight } from 'lucide-react';

type EntityType = 'all' | 'doctor' | 'clinic' | 'lab' | 'pharmacy' | 'pharma_company' | 'patient' | 'admin';

interface Contact {
  id: string;
  name: string;
  entityType: EntityType;
  avatar?: string;
  lastSeen?: string;
  isOnline?: boolean;
  isVerified?: boolean;
  specialty?: string;
}

interface ConvParticipant {
  userId: string;
  name: string;
  entityType: EntityType;
  avatar?: string;
}

interface Conversation {
  id: string;
  type: 'direct' | 'group' | 'broadcast';
  title: string;
  lastMessage: string;
  lastMessageAt: string;
  participants: ConvParticipant[];
  unreadCount: number;
  isArchived: boolean;
  isMuted: boolean;
  isGroup: boolean;
}

interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  senderEntityType: EntityType;
  content: string;
  contentType: 'text' | 'image' | 'file' | 'prescription' | 'lab_result' | 'system';
  createdAt: string;
  isMe: boolean;
  isRead: boolean;
  replyTo?: { id: string; content: string; senderName: string } | null;
}

const ENTITY_LABELS: Record<EntityType, string> = {
  all: 'الكل',
  doctor: 'الأطباء',
  clinic: 'العيادات',
  lab: 'المختبرات',
  pharmacy: 'الصيدليات',
  pharma_company: 'شركات الأدوية',
  patient: 'المرضى',
  admin: 'الإدارة',
};

const ENTITY_COLORS: Record<EntityType, string> = {
  all: '#00d2ff',
  doctor: '#3b82f6',
  clinic: '#10b981',
  lab: '#f59e0b',
  pharmacy: '#ef4444',
  pharma_company: '#8b5cf6',
  patient: '#ec4899',
  admin: '#64748b',
};

const ENTITY_BG: Record<EntityType, string> = {
  all: 'rgba(0,210,255,0.15)',
  doctor: 'rgba(59,130,246,0.15)',
  clinic: 'rgba(16,185,129,0.15)',
  lab: 'rgba(245,158,11,0.15)',
  pharmacy: 'rgba(239,68,68,0.15)',
  pharma_company: 'rgba(139,92,246,0.15)',
  patient: 'rgba(236,72,153,0.15)',
  admin: 'rgba(100,116,139,0.15)',
};

const ENTITY_ICONS: Record<EntityType, React.FC<{ size?: number; className?: string }>> = {
  all: Globe,
  doctor: User,
  clinic: Building2,
  lab: FlaskConical,
  pharmacy: Pill,
  pharma_company: Factory,
  patient: User,
  admin: User,
};

const MOCK_CONTACTS: Contact[] = [
  { id: 'c1', name: 'مختبر الصحة المتكاملة', entityType: 'lab', isOnline: true, isVerified: true },
  { id: 'c2', name: 'صيدلية النور', entityType: 'pharmacy', isOnline: false, isVerified: true, lastSeen: '2026-04-09T09:00:00Z' },
  { id: 'c3', name: 'شركة دواء للأدوية', entityType: 'pharma_company', isOnline: true, isVerified: true },
  { id: 'c4', name: 'عيادة الشفاء', entityType: 'clinic', isOnline: true, isVerified: true },
  { id: 'c5', name: 'د. أحمد محمد', entityType: 'doctor', specialty: 'قلب وأوعية دموية', isOnline: false, isVerified: true, lastSeen: '2026-04-09T10:00:00Z' },
  { id: 'c6', name: 'مختبر الدم المركزي', entityType: 'lab', isOnline: true, isVerified: false },
  { id: 'c7', name: 'شركة فارما تك', entityType: 'pharma_company', isOnline: false, isVerified: true },
  { id: 'c8', name: 'صيدلية الحياة', entityType: 'pharmacy', isOnline: true, isVerified: true },
];

const MOCK_CONVERSATIONS: Conversation[] = [
  {
    id: 'conv_1', type: 'direct', title: 'مختبر الصحة المتكاملة',
    lastMessage: 'تم إرسال نتائج التحليل للمريض أحمد علي',
    lastMessageAt: '2026-04-09T11:30:00Z',
    participants: [
      { userId: 'c1', name: 'مختبر الصحة المتكاملة', entityType: 'lab' }
    ],
    unreadCount: 3, isArchived: false, isMuted: false, isGroup: false,
  },
  {
    id: 'conv_2', type: 'direct', title: 'شركة دواء للأدوية',
    lastMessage: 'الدفعة الجديدة من أموكسيسيلين جاهزة',
    lastMessageAt: '2026-04-09T10:00:00Z',
    participants: [
      { userId: 'c3', name: 'شركة دواء للأدوية', entityType: 'pharma_company' }
    ],
    unreadCount: 1, isArchived: false, isMuted: false, isGroup: false,
  },
  {
    id: 'conv_3', type: 'group', title: 'مجموعة أطباء القلب',
    lastMessage: 'د. خالد: تم تحديث بروتوكول العلاج',
    lastMessageAt: '2026-04-09T09:15:00Z',
    participants: [
      { userId: 'c4', name: 'عيادة الشفاء', entityType: 'clinic' },
      { userId: 'c5', name: 'د. أحمد محمد', entityType: 'doctor' },
    ],
    unreadCount: 0, isArchived: false, isMuted: false, isGroup: true,
  },
  {
    id: 'conv_4', type: 'direct', title: 'صيدلية النور',
    lastMessage: 'تم استلام الروشتة ✓',
    lastMessageAt: '2026-04-08T16:45:00Z',
    participants: [
      { userId: 'c2', name: 'صيدلية النور', entityType: 'pharmacy' }
    ],
    unreadCount: 0, isArchived: false, isMuted: true, isGroup: false,
  },
  {
    id: 'conv_5', type: 'broadcast', title: 'إعلان: تحديث بروتوكولات الفحص',
    lastMessage: 'يرجى مراجعة الإرشادات الجديدة للفحوصات الدموية',
    lastMessageAt: '2026-04-08T08:00:00Z',
    participants: [],
    unreadCount: 0, isArchived: true, isMuted: false, isGroup: false,
  },
];

const MOCK_MESSAGES: Record<string, Message[]> = {
  conv_1: [
    {
      id: 'm1', conversationId: 'conv_1', senderId: 'c1',
      senderName: 'مختبر الصحة المتكاملة', senderEntityType: 'lab',
      content: 'السلام عليكم دكتور، هل تحتاج تحاليل خاصة للمريض سالم؟',
      contentType: 'text', createdAt: '2026-04-09T10:00:00Z', isMe: false, isRead: true, replyTo: null,
    },
    {
      id: 'm2', conversationId: 'conv_1', senderId: 'me',
      senderName: 'أنا', senderEntityType: 'doctor',
      content: 'نعم، أحتاج CBC و Lipid Profile و HbA1c بشكل عاجل',
      contentType: 'text', createdAt: '2026-04-09T10:05:00Z', isMe: true, isRead: true, replyTo: null,
    },
    {
      id: 'm3', conversationId: 'conv_1', senderId: 'c1',
      senderName: 'مختبر الصحة المتكاملة', senderEntityType: 'lab',
      content: 'سيتم أخذ العينة خلال ساعة ومعالجتها على الفور',
      contentType: 'text', createdAt: '2026-04-09T10:10:00Z', isMe: false, isRead: true, replyTo: null,
    },
    {
      id: 'm4', conversationId: 'conv_1', senderId: 'c1',
      senderName: 'مختبر الصحة المتكاملة', senderEntityType: 'lab',
      content: 'نتائج تحليل المريض أحمد علي جاهزة',
      contentType: 'lab_result', createdAt: '2026-04-09T11:00:00Z', isMe: false, isRead: false, replyTo: null,
    },
    {
      id: 'm5', conversationId: 'conv_1', senderId: 'c1',
      senderName: 'مختبر الصحة المتكاملة', senderEntityType: 'lab',
      content: 'تم إرسال نتائج التحليل للمريض أحمد علي',
      contentType: 'text', createdAt: '2026-04-09T11:30:00Z', isMe: false, isRead: false, replyTo: null,
    },
  ],
  conv_2: [
    {
      id: 'm6', conversationId: 'conv_2', senderId: 'c3',
      senderName: 'شركة دواء للأدوية', senderEntityType: 'pharma_company',
      content: 'مرحباً دكتور، نود تعريفك بمنتجنا الجديد لضغط الدم "كارديوبلاس"',
      contentType: 'text', createdAt: '2026-04-09T09:00:00Z', isMe: false, isRead: true, replyTo: null,
    },
    {
      id: 'm7', conversationId: 'conv_2', senderId: 'me',
      senderName: 'أنا', senderEntityType: 'doctor',
      content: 'هل يمكنكم إرسال الدراسات الإكلينيكية والمقارنات مع الأدوية الموجودة؟',
      contentType: 'text', createdAt: '2026-04-09T09:30:00Z', isMe: true, isRead: true, replyTo: null,
    },
    {
      id: 'm8', conversationId: 'conv_2', senderId: 'c3',
      senderName: 'شركة دواء للأدوية', senderEntityType: 'pharma_company',
      content: 'الدفعة الجديدة من أموكسيسيلين جاهزة',
      contentType: 'text', createdAt: '2026-04-09T10:00:00Z', isMe: false, isRead: false, replyTo: null,
    },
  ],
  conv_3: [
    {
      id: 'm9', conversationId: 'conv_3', senderId: 'sys',
      senderName: 'النظام', senderEntityType: 'admin',
      content: 'تم إنشاء مجموعة "أطباء القلب"',
      contentType: 'system', createdAt: '2026-04-08T08:00:00Z', isMe: false, isRead: true, replyTo: null,
    },
    {
      id: 'm10', conversationId: 'conv_3', senderId: 'c5',
      senderName: 'د. أحمد محمد', senderEntityType: 'doctor',
      content: 'مرحباً بالجميع، هذه المجموعة للتنسيق بين فريق القلب',
      contentType: 'text', createdAt: '2026-04-08T08:05:00Z', isMe: false, isRead: true, replyTo: null,
    },
    {
      id: 'm11', conversationId: 'conv_3', senderId: 'me',
      senderName: 'أنا', senderEntityType: 'doctor',
      content: 'ممتاز، سنستخدمها لتنسيق المواعيد وتبادل الحالات',
      contentType: 'text', createdAt: '2026-04-08T08:10:00Z', isMe: true, isRead: true, replyTo: null,
    },
    {
      id: 'm12', conversationId: 'conv_3', senderId: 'c5',
      senderName: 'د. خالد', senderEntityType: 'doctor',
      content: 'تم تحديث بروتوكول العلاج',
      contentType: 'text', createdAt: '2026-04-09T09:15:00Z', isMe: false, isRead: true, replyTo: null,
    },
  ],
};

function formatTime(iso: string) {
  const d = new Date(iso);
  const now = new Date();
  const isToday = d.toDateString() === now.toDateString();
  if (isToday) return d.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
  const isYesterday = new Date(now.setDate(now.getDate() - 1)).toDateString() === d.toDateString();
  if (isYesterday) return 'أمس';
  return d.toLocaleDateString('ar-EG', { month: 'short', day: 'numeric' });
}

function EntityBadge({ type, small }: { type: EntityType; small?: boolean }) {
  const Icon = ENTITY_ICONS[type];
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full font-medium ${small ? 'px-1.5 py-0.5 text-xs' : 'px-2 py-0.5 text-xs'}`}
      style={{ backgroundColor: ENTITY_BG[type], color: ENTITY_COLORS[type] }}
    >
      <Icon size={10} />
      {!small && ENTITY_LABELS[type]}
    </span>
  );
}

function Avatar({ name, entityType, size = 10, avatar }: { name: string; entityType: EntityType; size?: number; avatar?: string }) {
  const Icon = ENTITY_ICONS[entityType];
  if (avatar) return <img src={avatar} alt={name} className={`w-${size} h-${size} rounded-full object-cover`} />;
  return (
    <div
      className={`w-${size} h-${size} rounded-full flex items-center justify-center flex-shrink-0 text-white font-bold`}
      style={{ backgroundColor: ENTITY_COLORS[entityType] }}
    >
      <Icon size={size * 1.6} />
    </div>
  );
}

interface NewConvModalProps {
  onClose: () => void;
  onStart: (contact: Contact, isGroup: boolean) => void;
  contacts: Contact[];
}

function NewConvModal({ onClose, onStart, contacts }: NewConvModalProps) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<EntityType>('all');
  const [groupMode, setGroupMode] = useState(false);
  const [selected, setSelected] = useState<Contact[]>([]);
  const [groupName, setGroupName] = useState('');

  const filtered = contacts.filter(c => {
    const matchSearch = c.name.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'all' || c.entityType === filter;
    return matchSearch && matchFilter;
  });

  const toggleSelect = (c: Contact) => {
    setSelected(prev => prev.find(p => p.id === c.id) ? prev.filter(p => p.id !== c.id) : [...prev, c]);
  };

  const filterTypes: EntityType[] = ['all', 'doctor', 'clinic', 'lab', 'pharmacy', 'pharma_company'];

  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-[#12121e] border border-white/10 rounded-2xl w-full max-w-md shadow-2xl" onClick={e => e.stopPropagation()}>
        <div className="p-4 border-b border-white/10 flex items-center justify-between">
          <h3 className="text-white font-bold text-lg">محادثة جديدة</h3>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setGroupMode(!groupMode)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${groupMode ? 'bg-[#00d2ff]/20 text-[#00d2ff]' : 'bg-white/5 text-white/60 hover:text-white'}`}
            >
              <Users size={14} className="inline ml-1" />
              مجموعة
            </button>
            <button onClick={onClose} className="text-white/40 hover:text-white transition"><X size={20} /></button>
          </div>
        </div>

        {groupMode && (
          <div className="px-4 pt-4">
            <input
              value={groupName}
              onChange={e => setGroupName(e.target.value)}
              placeholder="اسم المجموعة..."
              className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-white text-sm placeholder:text-white/30 focus:outline-none focus:border-[#00d2ff]/40"
            />
            {selected.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {selected.map(c => (
                  <span key={c.id} className="flex items-center gap-1 bg-[#00d2ff]/10 text-[#00d2ff] text-xs px-2 py-1 rounded-full">
                    {c.name}
                    <button onClick={() => toggleSelect(c)}><X size={10} /></button>
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="px-4 pt-4">
          <div className="relative mb-3">
            <Search size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="بحث..."
              className="w-full pr-9 pl-3 py-2 bg-white/5 border border-white/10 rounded-xl text-white text-sm placeholder:text-white/30 focus:outline-none focus:border-[#00d2ff]/40"
            />
          </div>
          <div className="flex gap-1 overflow-x-auto pb-2 scrollbar-none">
            {filterTypes.map(t => (
              <button
                key={t}
                onClick={() => setFilter(t)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition flex-shrink-0 ${filter === t ? 'text-white' : 'bg-white/5 text-white/50 hover:text-white'}`}
                style={filter === t ? { backgroundColor: ENTITY_BG[t], color: ENTITY_COLORS[t] } : {}}
              >
                {ENTITY_LABELS[t]}
              </button>
            ))}
          </div>
        </div>

        <div className="max-h-72 overflow-y-auto px-4 pb-4 space-y-1 mt-2">
          {filtered.map(c => {
            const isSelected = selected.find(s => s.id === c.id);
            return (
              <button
                key={c.id}
                onClick={() => groupMode ? toggleSelect(c) : onStart(c, false)}
                className={`w-full flex items-center gap-3 p-2.5 rounded-xl transition text-right ${isSelected ? 'bg-[#00d2ff]/10 border border-[#00d2ff]/20' : 'hover:bg-white/5'}`}
              >
                <div className="relative">
                  <Avatar name={c.name} entityType={c.entityType} size={9} />
                  {c.isOnline && <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-400 border-2 border-[#12121e] rounded-full" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-white text-sm font-medium truncate">{c.name}</span>
                    {c.isVerified && <Star size={10} className="text-yellow-400 flex-shrink-0" fill="currentColor" />}
                  </div>
                  {c.specialty && <p className="text-white/40 text-xs">{c.specialty}</p>}
                </div>
                <EntityBadge type={c.entityType} small />
              </button>
            );
          })}
          {filtered.length === 0 && (
            <p className="text-center text-white/30 text-sm py-6">لا توجد نتائج</p>
          )}
        </div>

        {groupMode && selected.length > 0 && (
          <div className="p-4 border-t border-white/10">
            <button
              onClick={() => onStart(selected[0], true)}
              className="w-full py-2.5 rounded-xl text-white font-bold text-sm transition"
              style={{ background: 'linear-gradient(135deg, #00d2ff, #0072ff)' }}
            >
              إنشاء مجموعة ({selected.length} مشارك)
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export const MessagingCenter: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [conversations, setConversations] = useState<Conversation[]>(MOCK_CONVERSATIONS.filter(c => !c.isArchived));
  const [archivedConvs, setArchivedConvs] = useState<Conversation[]>(MOCK_CONVERSATIONS.filter(c => c.isArchived));
  const [selectedConvId, setSelectedConvId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<EntityType>('all');
  const [sending, setSending] = useState(false);
  const [showNewConv, setShowNewConv] = useState(false);
  const [showArchived, setShowArchived] = useState(false);
  const [replyTo, setReplyTo] = useState<Message | null>(null);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const selectedConv = [...conversations, ...archivedConvs].find(c => c.id === selectedConvId) ?? null;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (selectedConvId) {
      setMessages(MOCK_MESSAGES[selectedConvId] ?? []);
      setConversations(prev => prev.map(c => c.id === selectedConvId ? { ...c, unreadCount: 0 } : c));
    }
  }, [selectedConvId]);

  const getConvEntityType = useCallback((conv: Conversation): EntityType => {
    if (conv.type === 'broadcast') return 'admin';
    if (conv.isGroup) return 'all';
    return conv.participants[0]?.entityType ?? 'all';
  }, []);

  const filteredConvs = [...conversations, ...(showArchived ? archivedConvs : [])].filter(conv => {
    const matchSearch = conv.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      conv.lastMessage.toLowerCase().includes(searchQuery.toLowerCase());
    const matchFilter = filterType === 'all' || getConvEntityType(conv) === filterType;
    return matchSearch && matchFilter;
  });

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedConv || sending) return;
    setSending(true);
    const msg: Message = {
      id: `m_${Date.now()}`,
      conversationId: selectedConv.id,
      senderId: 'me',
      senderName: user?.name ?? 'أنا',
      senderEntityType: (user?.role as EntityType) ?? 'doctor',
      content: newMessage.trim(),
      contentType: 'text',
      createdAt: new Date().toISOString(),
      isMe: true,
      isRead: false,
      replyTo: replyTo ? { id: replyTo.id, content: replyTo.content, senderName: replyTo.senderName } : null,
    };
    setMessages(prev => [...prev, msg]);
    setConversations(prev => prev.map(c =>
      c.id === selectedConv.id
        ? { ...c, lastMessage: newMessage.trim(), lastMessageAt: msg.createdAt }
        : c
    ));
    setNewMessage('');
    setReplyTo(null);
    setSending(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  const handleNewConv = (contact: Contact, isGroup: boolean) => {
    const newConv: Conversation = {
      id: `conv_new_${Date.now()}`,
      type: isGroup ? 'group' : 'direct',
      title: isGroup ? 'مجموعة جديدة' : contact.name,
      lastMessage: '',
      lastMessageAt: new Date().toISOString(),
      participants: [{ userId: contact.id, name: contact.name, entityType: contact.entityType }],
      unreadCount: 0,
      isArchived: false,
      isMuted: false,
      isGroup,
    };
    setConversations(prev => [newConv, ...prev]);
    setSelectedConvId(newConv.id);
    setShowNewConv(false);
  };

  const toggleMute = (convId: string) => {
    setConversations(prev => prev.map(c => c.id === convId ? { ...c, isMuted: !c.isMuted } : c));
    setActiveMenu(null);
  };

  const archiveConv = (convId: string) => {
    const conv = conversations.find(c => c.id === convId);
    if (conv) {
      setConversations(prev => prev.filter(c => c.id !== convId));
      setArchivedConvs(prev => [{ ...conv, isArchived: true }, ...prev]);
      if (selectedConvId === convId) setSelectedConvId(null);
    }
    setActiveMenu(null);
  };

  const totalUnread = conversations.reduce((s, c) => s + c.unreadCount, 0);

  const filterTypes: EntityType[] = ['all', 'lab', 'pharmacy', 'pharma_company', 'clinic', 'doctor'];

  const handleBack = () => {
    if (user?.role === 'admin') navigate('/admin');
    else if (user?.role === 'doctor') navigate('/doctor');
    else if (user?.role === 'clinic') navigate('/clinic');
    else if (user?.role === 'patient') navigate('/patient');
    else navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-[#0a0a1a] flex flex-col" dir="rtl">
      <div className="h-screen flex flex-col">
        <div className="px-4 py-3 bg-[#0d0d1f] border-b border-white/8 flex items-center gap-3 flex-shrink-0">
          <button
            onClick={handleBack}
            className="w-8 h-8 flex items-center justify-center rounded-xl bg-white/5 hover:bg-white/10 text-white/50 hover:text-white transition"
          >
            <ArrowRight size={18} />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#00d2ff] to-[#0072ff] flex items-center justify-center">
              <MessageCircle size={14} className="text-white" />
            </div>
            <span className="text-white font-bold text-sm">مركز المحادثات الموحّد</span>
          </div>
        </div>
        <div className="flex flex-1 overflow-hidden">
          <aside className="w-80 flex-shrink-0 border-l border-white/8 bg-[#0d0d1f] flex flex-col">
            <div className="p-4 border-b border-white/8">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#00d2ff] to-[#0072ff] flex items-center justify-center">
                    <MessageCircle size={16} className="text-white" />
                  </div>
                  <h2 className="text-white font-bold text-base">المحادثات</h2>
                  {totalUnread > 0 && (
                    <span className="bg-[#00d2ff] text-white text-xs font-bold px-2 py-0.5 rounded-full">
                      {totalUnread}
                    </span>
                  )}
                </div>
                <button
                  onClick={() => setShowNewConv(true)}
                  className="w-8 h-8 rounded-lg bg-[#00d2ff]/10 hover:bg-[#00d2ff]/20 text-[#00d2ff] flex items-center justify-center transition"
                >
                  <Plus size={16} />
                </button>
              </div>

              <div className="relative mb-3">
                <Search size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30" />
                <input
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="بحث في المحادثات..."
                  className="w-full pr-9 pl-3 py-2 bg-white/5 border border-white/8 rounded-xl text-white text-sm placeholder:text-white/30 focus:outline-none focus:border-[#00d2ff]/40"
                />
              </div>

              <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                {filterTypes.map(t => {
                  const Icon = ENTITY_ICONS[t];
                  return (
                    <button
                      key={t}
                      onClick={() => setFilterType(t)}
                      className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium whitespace-nowrap flex-shrink-0 transition`}
                      style={filterType === t
                        ? { backgroundColor: ENTITY_BG[t], color: ENTITY_COLORS[t] }
                        : { color: 'rgba(255,255,255,0.4)' }
                      }
                    >
                      <Icon size={10} />
                      {filterType === t && ENTITY_LABELS[t]}
                      {filterType !== t && <Icon size={10} />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto">
              {filteredConvs.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-center px-4">
                  <MessageCircle size={40} className="text-white/10 mb-3" />
                  <p className="text-white/30 text-sm">لا توجد محادثات</p>
                  <button
                    onClick={() => setShowNewConv(true)}
                    className="mt-3 text-[#00d2ff] text-xs hover:underline"
                  >
                    ابدأ محادثة جديدة
                  </button>
                </div>
              ) : (
                filteredConvs.map(conv => {
                  const entityType = getConvEntityType(conv);
                  const isSelected = selectedConvId === conv.id;
                  return (
                    <div key={conv.id} className="relative group">
                      <button
                        onClick={() => setSelectedConvId(conv.id)}
                        className={`w-full text-right px-4 py-3 border-b border-white/5 transition-all ${
                          isSelected ? 'bg-[#00d2ff]/8 border-r-2 border-r-[#00d2ff]' : 'hover:bg-white/3'
                        } ${conv.isArchived ? 'opacity-60' : ''}`}
                      >
                        <div className="flex items-center gap-3">
                          <div className="relative flex-shrink-0">
                            {conv.isGroup || conv.type === 'broadcast' ? (
                              <div
                                className="w-10 h-10 rounded-full flex items-center justify-center"
                                style={{ backgroundColor: ENTITY_BG[entityType] }}
                              >
                                {conv.type === 'broadcast'
                                  ? <Globe size={18} style={{ color: ENTITY_COLORS[entityType] }} />
                                  : <Users size={18} style={{ color: ENTITY_COLORS[entityType] }} />
                                }
                              </div>
                            ) : (
                              <Avatar
                                name={conv.title}
                                entityType={entityType}
                                size={10}
                                avatar={conv.participants[0]?.avatar}
                              />
                            )}
                            {conv.type === 'direct' && conv.participants[0]?.userId === 'c1' && (
                              <span className="absolute bottom-0 left-0 w-2.5 h-2.5 bg-green-400 border-2 border-[#0d0d1f] rounded-full" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between mb-0.5">
                              <div className="flex items-center gap-1 min-w-0">
                                <span className={`text-sm font-semibold truncate ${conv.unreadCount > 0 ? 'text-white' : 'text-white/70'}`}>
                                  {conv.title}
                                </span>
                                {conv.isMuted && <BellOff size={10} className="text-white/30 flex-shrink-0" />}
                                {conv.type === 'broadcast' && <Hash size={10} className="text-white/40 flex-shrink-0" />}
                                {conv.type === 'group' && <Lock size={10} className="text-white/30 flex-shrink-0" />}
                              </div>
                              <span className="text-white/30 text-xs flex-shrink-0 mr-1">
                                {formatTime(conv.lastMessageAt)}
                              </span>
                            </div>
                            <div className="flex items-center justify-between gap-1">
                              <p className={`text-xs truncate ${conv.unreadCount > 0 ? 'text-[#00d2ff]/80 font-medium' : 'text-white/30'}`}>
                                {conv.lastMessage || 'ابدأ المحادثة...'}
                              </p>
                              {conv.unreadCount > 0 && (
                                <span className="flex-shrink-0 min-w-5 h-5 bg-[#00d2ff] rounded-full text-white text-xs flex items-center justify-center font-bold px-1">
                                  {conv.unreadCount}
                                </span>
                              )}
                            </div>
                            <div className="mt-1">
                              <EntityBadge type={entityType} small />
                            </div>
                          </div>
                        </div>
                      </button>

                      <button
                        onClick={e => { e.stopPropagation(); setActiveMenu(activeMenu === conv.id ? null : conv.id); }}
                        className="absolute left-2 top-3 opacity-0 group-hover:opacity-100 w-7 h-7 flex items-center justify-center text-white/40 hover:text-white hover:bg-white/10 rounded-lg transition"
                      >
                        <MoreVertical size={14} />
                      </button>

                      {activeMenu === conv.id && (
                        <div className="absolute left-0 top-10 z-20 bg-[#1a1a2e] border border-white/10 rounded-xl shadow-2xl py-1 min-w-36">
                          <button onClick={() => toggleMute(conv.id)} className="w-full flex items-center gap-2 px-3 py-2 text-white/70 hover:text-white hover:bg-white/5 text-xs transition">
                            {conv.isMuted ? <Bell size={13} /> : <BellOff size={13} />}
                            {conv.isMuted ? 'إلغاء الكتم' : 'كتم الإشعارات'}
                          </button>
                          <button onClick={() => archiveConv(conv.id)} className="w-full flex items-center gap-2 px-3 py-2 text-white/70 hover:text-white hover:bg-white/5 text-xs transition">
                            <Archive size={13} />
                            أرشفة
                          </button>
                          <button className="w-full flex items-center gap-2 px-3 py-2 text-red-400 hover:bg-red-500/10 text-xs transition">
                            <Trash2 size={13} />
                            حذف
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })
              )}

              {archivedConvs.length > 0 && (
                <button
                  onClick={() => setShowArchived(!showArchived)}
                  className="w-full flex items-center justify-center gap-2 py-3 text-white/30 hover:text-white/60 text-xs transition border-t border-white/5"
                >
                  <Archive size={13} />
                  {showArchived ? 'إخفاء' : `عرض`} المؤرشف ({archivedConvs.length})
                  <ChevronDown size={12} className={`transition ${showArchived ? 'rotate-180' : ''}`} />
                </button>
              )}
            </div>
          </aside>

          <main className="flex-1 flex flex-col overflow-hidden bg-[#0a0a1a]">
            {!selectedConv ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
                <div className="w-24 h-24 rounded-2xl bg-white/3 flex items-center justify-center mb-6 border border-white/5">
                  <MessageCircle size={40} className="text-white/10" />
                </div>
                <h3 className="text-white/40 font-bold text-xl mb-2">مركز المحادثات الموحّد</h3>
                <p className="text-white/20 text-sm max-w-xs leading-relaxed mb-6">
                  تواصل مع المختبرات، الصيدليات، شركات الأدوية، العيادات والأطباء في مكان واحد
                </p>
                <div className="grid grid-cols-3 gap-3 mb-6">
                  {(['lab', 'pharmacy', 'pharma_company', 'clinic', 'doctor', 'admin'] as EntityType[]).map(t => {
                    const Icon = ENTITY_ICONS[t];
                    return (
                      <div key={t} className="flex flex-col items-center gap-1.5 p-3 rounded-xl" style={{ backgroundColor: ENTITY_BG[t] }}>
                        <Icon size={20} style={{ color: ENTITY_COLORS[t] }} />
                        <span className="text-xs font-medium" style={{ color: ENTITY_COLORS[t] }}>{ENTITY_LABELS[t]}</span>
                      </div>
                    );
                  })}
                </div>
                <button
                  onClick={() => setShowNewConv(true)}
                  className="px-6 py-3 rounded-xl text-white font-bold text-sm transition hover:opacity-90"
                  style={{ background: 'linear-gradient(135deg, #00d2ff, #0072ff)' }}
                >
                  <Plus size={16} className="inline ml-2" />
                  بدء محادثة جديدة
                </button>
              </div>
            ) : (
              <>
                <header className="px-5 py-3.5 border-b border-white/8 bg-[#0d0d1f]/60 backdrop-blur flex items-center gap-4">
                  <div className="relative">
                    {selectedConv.isGroup || selectedConv.type === 'broadcast' ? (
                      <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: ENTITY_BG[getConvEntityType(selectedConv)] }}>
                        {selectedConv.type === 'broadcast'
                          ? <Globe size={18} style={{ color: ENTITY_COLORS[getConvEntityType(selectedConv)] }} />
                          : <Users size={18} style={{ color: ENTITY_COLORS[getConvEntityType(selectedConv)] }} />
                        }
                      </div>
                    ) : (
                      <Avatar name={selectedConv.title} entityType={getConvEntityType(selectedConv)} size={10} />
                    )}
                    {selectedConv.type === 'direct' && (
                      <span className="absolute bottom-0 left-0 w-2.5 h-2.5 bg-green-400 border-2 border-[#0d0d1f] rounded-full" />
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="text-white font-bold text-sm">{selectedConv.title}</h3>
                      <EntityBadge type={getConvEntityType(selectedConv)} small />
                    </div>
                    <p className="text-green-400 text-xs">
                      {selectedConv.isGroup
                        ? `${selectedConv.participants.length + 1} مشاركون`
                        : selectedConv.type === 'broadcast'
                        ? 'إعلان للجميع'
                        : 'متصل الآن'
                      }
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button className="w-8 h-8 flex items-center justify-center text-white/40 hover:text-white hover:bg-white/8 rounded-lg transition">
                      <Phone size={16} />
                    </button>
                    <button className="w-8 h-8 flex items-center justify-center text-white/40 hover:text-white hover:bg-white/8 rounded-lg transition">
                      <Video size={16} />
                    </button>
                    <button className="w-8 h-8 flex items-center justify-center text-white/40 hover:text-white hover:bg-white/8 rounded-lg transition">
                      <MoreVertical size={16} />
                    </button>
                  </div>
                </header>

                <div className="flex-1 overflow-y-auto p-4 space-y-3" onClick={() => setActiveMenu(null)}>
                  {messages.map(msg => {
                    if (msg.contentType === 'system') {
                      return (
                        <div key={msg.id} className="flex justify-center">
                          <span className="bg-white/5 text-white/30 text-xs px-3 py-1 rounded-full">{msg.content}</span>
                        </div>
                      );
                    }

                    const isMe = msg.isMe;
                    const entityColor = ENTITY_COLORS[msg.senderEntityType];
                    const entityBg = ENTITY_BG[msg.senderEntityType];

                    return (
                      <div key={msg.id} className={`flex gap-2 group ${isMe ? 'flex-row-reverse' : 'flex-row'}`}>
                        {!isMe && (
                          <div className="flex-shrink-0 mt-auto">
                            <Avatar name={msg.senderName} entityType={msg.senderEntityType} size={8} />
                          </div>
                        )}
                        <div className={`max-w-[70%] ${isMe ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
                          {!isMe && selectedConv.isGroup && (
                            <div className="flex items-center gap-1.5 px-1">
                              <span className="text-xs font-medium" style={{ color: entityColor }}>{msg.senderName}</span>
                              <EntityBadge type={msg.senderEntityType} small />
                            </div>
                          )}

                          {msg.replyTo && (
                            <div className={`px-3 py-1.5 rounded-xl text-xs border-r-2 ${isMe ? 'bg-white/5 border-white/20' : 'bg-white/3 border-white/10'}`}>
                              <p className="text-white/50 font-medium mb-0.5">{msg.replyTo.senderName}</p>
                              <p className="text-white/30 truncate">{msg.replyTo.content}</p>
                            </div>
                          )}

                          {msg.contentType === 'lab_result' ? (
                            <div
                              className="px-4 py-3 rounded-2xl border"
                              style={{ backgroundColor: entityBg, borderColor: `${entityColor}30` }}
                            >
                              <div className="flex items-center gap-2 mb-2">
                                <FlaskConical size={14} style={{ color: entityColor }} />
                                <span className="text-xs font-bold" style={{ color: entityColor }}>نتيجة تحليل</span>
                              </div>
                              <p className="text-white text-sm">{msg.content}</p>
                              <button className="mt-2 flex items-center gap-1.5 text-xs" style={{ color: entityColor }}>
                                <FileText size={12} />
                                عرض التقرير الكامل
                              </button>
                            </div>
                          ) : (
                            <div
                              className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                                isMe
                                  ? 'text-white rounded-tr-sm'
                                  : 'text-white/90 rounded-tl-sm'
                              }`}
                              style={isMe
                                ? { background: 'linear-gradient(135deg, #00d2ff, #0072ff)' }
                                : { backgroundColor: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.06)' }
                              }
                            >
                              <p className="whitespace-pre-wrap">{msg.content}</p>
                            </div>
                          )}

                          <div className={`flex items-center gap-1 px-1 ${isMe ? 'flex-row-reverse' : ''}`}>
                            <span className="text-white/20 text-xs">{formatTime(msg.createdAt)}</span>
                            {isMe && (
                              msg.isRead
                                ? <CheckCheck size={12} className="text-[#00d2ff]/60" />
                                : <Check size={12} className="text-white/20" />
                            )}
                          </div>
                        </div>

                        <button
                          onClick={() => setReplyTo(msg)}
                          className="self-center opacity-0 group-hover:opacity-100 w-7 h-7 flex items-center justify-center text-white/30 hover:text-white hover:bg-white/8 rounded-lg transition flex-shrink-0"
                        >
                          <Edit3 size={13} />
                        </button>
                      </div>
                    );
                  })}
                  <div ref={messagesEndRef} />
                </div>

                <div className="p-4 border-t border-white/8 bg-[#0d0d1f]/60">
                  {replyTo && (
                    <div className="flex items-center gap-2 mb-2 px-3 py-2 bg-white/5 rounded-xl border-r-2 border-[#00d2ff]">
                      <div className="flex-1 min-w-0">
                        <p className="text-[#00d2ff] text-xs font-medium">{replyTo.senderName}</p>
                        <p className="text-white/40 text-xs truncate">{replyTo.content}</p>
                      </div>
                      <button onClick={() => setReplyTo(null)} className="text-white/30 hover:text-white flex-shrink-0">
                        <X size={14} />
                      </button>
                    </div>
                  )}
                  <div className="flex items-end gap-2">
                    <input ref={fileInputRef} type="file" className="hidden" />
                    <div className="flex gap-1">
                      <button
                        onClick={() => fileInputRef.current?.click()}
                        className="w-9 h-9 flex items-center justify-center bg-white/5 hover:bg-white/10 border border-white/8 rounded-xl text-white/40 hover:text-white/70 transition"
                      >
                        <Paperclip size={16} />
                      </button>
                      <button className="w-9 h-9 flex items-center justify-center bg-white/5 hover:bg-white/10 border border-white/8 rounded-xl text-white/40 hover:text-white/70 transition">
                        <ImageIcon size={16} />
                      </button>
                    </div>
                    <div className="flex-1 relative">
                      <textarea
                        value={newMessage}
                        onChange={e => setNewMessage(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="اكتب رسالتك..."
                        rows={1}
                        className="w-full px-4 py-2.5 bg-white/5 border border-white/8 rounded-xl text-white placeholder:text-white/25 text-sm focus:outline-none focus:border-[#00d2ff]/40 resize-none leading-relaxed"
                        style={{ minHeight: '42px', maxHeight: '120px' }}
                        onInput={e => {
                          const t = e.target as HTMLTextAreaElement;
                          t.style.height = 'auto';
                          t.style.height = Math.min(t.scrollHeight, 120) + 'px';
                        }}
                      />
                    </div>
                    <div className="flex gap-1">
                      <button className="w-9 h-9 flex items-center justify-center bg-white/5 hover:bg-white/10 border border-white/8 rounded-xl text-white/40 hover:text-white/70 transition">
                        <Mic size={16} />
                      </button>
                      <button
                        onClick={sendMessage}
                        disabled={!newMessage.trim() || sending}
                        className="w-9 h-9 flex items-center justify-center rounded-xl text-white transition disabled:opacity-30 disabled:cursor-not-allowed"
                        style={{ background: 'linear-gradient(135deg, #00d2ff, #0072ff)' }}
                      >
                        {sending
                          ? <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                          : <Send size={16} />
                        }
                      </button>
                    </div>
                  </div>
                  <p className="text-white/15 text-xs mt-2 text-center">Enter للإرسال · Shift+Enter للسطر الجديد</p>
                </div>
              </>
            )}
          </main>
        </div>
      </div>

      {showNewConv && (
        <NewConvModal
          onClose={() => setShowNewConv(false)}
          onStart={handleNewConv}
          contacts={MOCK_CONTACTS}
        />
      )}

      {activeMenu && <div className="fixed inset-0 z-10" onClick={() => setActiveMenu(null)} />}
    </div>
  );
};
