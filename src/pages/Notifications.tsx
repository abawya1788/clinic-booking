import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { Bell, Calendar, DollarSign, MessageCircle, AlertTriangle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const Notifications: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [filter, setFilter] = useState<string>('all');

  useEffect(() => {
    if (user) {
      fetchNotifications();
    }
  }, [user, filter]);

  const fetchNotifications = async () => {
    if (!user) return;

    let query = supabase
      .from('notifications')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (filter !== 'all') {
      if (filter === 'unread') {
        query = query.eq('is_read', false);
      } else {
        query = query.eq('type', filter);
      }
    }

    const { data } = await query;
    setNotifications(data || []);
  };

  const markAsRead = async (id: string, actionUrl?: string) => {
    await supabase.from('notifications').update({ is_read: true }).eq('id', id);
    fetchNotifications();
    if (actionUrl) navigate(actionUrl);
  };

  const markAllAsRead = async () => {
    await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('user_id', user?.id)
      .eq('is_read', false);
    fetchNotifications();
  };

  const getIcon = (type: string) => {
    const icons: any = {
      appointment: Calendar,
      payment: DollarSign,
      message: MessageCircle,
      system: AlertTriangle,
    };
    const Icon = icons[type] || Bell;
    return <Icon size={24} className="text-[#00d2ff]" />;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0e27] via-[#1a1f3a] to-[#0a0e27] py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-white">الإشعارات</h1>
          <button onClick={markAllAsRead} className="text-[#00d2ff] hover:underline">
            تعليم الكل كمقروء
          </button>
        </div>

        <div className="flex gap-2 mb-6 overflow-x-auto">
          {['all', 'unread', 'appointment', 'payment', 'message', 'system'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-lg whitespace-nowrap ${
                filter === f
                  ? 'bg-[#00d2ff] text-white'
                  : 'bg-white/10 text-white/60 hover:bg-white/20'
              }`}
            >
              {f === 'all' ? 'الكل' : f === 'unread' ? 'غير مقروء' : f}
            </button>
          ))}
        </div>

        <div className="space-y-3">
          {notifications.length === 0 ? (
            <div className="card p-12 text-center">
              <Bell size={64} className="mx-auto mb-4 text-white/20" />
              <p className="text-white/40">لا توجد إشعارات</p>
            </div>
          ) : (
            notifications.map((notif) => (
              <div
                key={notif.id}
                onClick={() => markAsRead(notif.id, notif.action_url)}
                className={`card p-4 cursor-pointer hover:border-[#00d2ff]/50 transition ${
                  !notif.is_read ? 'border-[#00d2ff]/30' : ''
                }`}
              >
                <div className="flex gap-4">
                  <div className="flex-shrink-0">{getIcon(notif.type)}</div>
                  <div className="flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-white font-bold">{notif.title}</h3>
                      {!notif.is_read && (
                        <div className="w-2 h-2 bg-[#00d2ff] rounded-full mt-2"></div>
                      )}
                    </div>
                    <p className="text-white/70 mt-1">{notif.body}</p>
                    <p className="text-white/40 text-sm mt-2">
                      {new Date(notif.created_at).toLocaleString('ar-EG')}
                    </p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
