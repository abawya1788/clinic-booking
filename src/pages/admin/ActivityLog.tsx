import React, { useState, useEffect } from 'react';
import { AdminLayout } from '../../components/AdminLayout';
import { supabase } from '../../lib/supabase';
import { Activity, Search, RefreshCw, Filter, User, Calendar, Clock } from 'lucide-react';

interface ActivityEntry {
  id: string;
  user_name: string;
  user_email: string;
  action: string;
  entity_type: string;
  entity_id: string;
  details: string;
  created_at: string;
  ip_address?: string;
}

const ACTION_COLORS: Record<string, string> = {
  create: 'bg-green-500/20 text-green-300 border-green-500/30',
  update: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
  delete: 'bg-red-500/20 text-red-300 border-red-500/30',
  login: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30',
  logout: 'bg-gray-500/20 text-gray-300 border-gray-500/30',
  approve: 'bg-teal-500/20 text-teal-300 border-teal-500/30',
  reject: 'bg-orange-500/20 text-orange-300 border-orange-500/30',
};

const ACTION_LABELS: Record<string, string> = {
  create: 'إنشاء',
  update: 'تعديل',
  delete: 'حذف',
  login: 'تسجيل دخول',
  logout: 'تسجيل خروج',
  approve: 'موافقة',
  reject: 'رفض',
};

const MOCK_ACTIVITIES: ActivityEntry[] = [
  { id: '1', user_name: 'مدير النظام', user_email: 'admin@site.com', action: 'approve', entity_type: 'doctor', entity_id: 'doc1', details: 'تم الموافقة على طبيب جديد: د. أحمد محمد', created_at: new Date(Date.now() - 3600000).toISOString() },
  { id: '2', user_name: 'مدير النظام', user_email: 'admin@site.com', action: 'create', entity_type: 'clinic', entity_id: 'clinic1', details: 'تم إضافة عيادة جديدة: عيادة النور', created_at: new Date(Date.now() - 7200000).toISOString() },
  { id: '3', user_name: 'أحمد محمد', user_email: 'ahmed@alnoor.com', action: 'login', entity_type: 'session', entity_id: '', details: 'تسجيل دخول ناجح', created_at: new Date(Date.now() - 10800000).toISOString() },
  { id: '4', user_name: 'مدير النظام', user_email: 'admin@site.com', action: 'update', entity_type: 'subscription', entity_id: 'sub1', details: 'تم تجديد اشتراك عيادة السلام', created_at: new Date(Date.now() - 14400000).toISOString() },
  { id: '5', user_name: 'مريض مجهول', user_email: 'patient@test.com', action: 'create', entity_type: 'appointment', entity_id: 'apt1', details: 'تم حجز موعد جديد', created_at: new Date(Date.now() - 18000000).toISOString() },
  { id: '6', user_name: 'مدير النظام', user_email: 'admin@site.com', action: 'reject', entity_type: 'doctor', entity_id: 'doc2', details: 'تم رفض طلب تسجيل طبيب: وثائق ناقصة', created_at: new Date(Date.now() - 86400000).toISOString() },
  { id: '7', user_name: 'مدير النظام', user_email: 'admin@site.com', action: 'delete', entity_type: 'user', entity_id: 'usr1', details: 'تم حذف حساب مستخدم غير نشط', created_at: new Date(Date.now() - 172800000).toISOString() },
];

export const ActivityLog: React.FC = () => {
  const [activities, setActivities] = useState<ActivityEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterAction, setFilterAction] = useState('all');

  useEffect(() => {
    fetchActivities();
  }, []);

  const fetchActivities = async () => {
    setLoading(true);
    try {
      const { data } = await supabase
        .from('activity_log')
        .select('id, action, entity_type, entity_id, description, ip_address, created_at, user_id')
        .order('created_at', { ascending: false })
        .limit(100);

      if (data && data.length > 0) {
        const mapped = data.map((d: { id: string; action: string; entity_type: string; entity_id: string; description: string; ip_address?: string; created_at: string }) => ({
          id: d.id,
          user_name: 'مستخدم',
          user_email: '',
          action: d.action,
          entity_type: d.entity_type || '',
          entity_id: d.entity_id || '',
          details: d.description || '',
          created_at: d.created_at,
          ip_address: d.ip_address,
        }));
        setActivities(mapped);
      } else {
        setActivities(MOCK_ACTIVITIES);
      }
    } catch {
      setActivities(MOCK_ACTIVITIES);
    } finally {
      setLoading(false);
    }
  };

  const filtered = activities.filter(a => {
    const matchSearch = a.user_name.includes(searchTerm) || a.details.includes(searchTerm) || a.entity_type.includes(searchTerm);
    const matchAction = filterAction === 'all' || a.action === filterAction;
    return matchSearch && matchAction;
  });

  const formatTime = (iso: string) => {
    const date = new Date(iso);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    if (diff < 3600000) return `منذ ${Math.floor(diff / 60000)} دقيقة`;
    if (diff < 86400000) return `منذ ${Math.floor(diff / 3600000)} ساعة`;
    return date.toLocaleDateString('ar-EG');
  };

  return (
    <AdminLayout>
      <div className="space-y-6" dir="rtl">
        <div>
          <h2 className="text-3xl font-bold text-white mb-1">سجل النشاطات</h2>
          <p className="text-white/50">متابعة جميع الأنشطة والتغييرات في النظام</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {Object.entries(ACTION_LABELS).slice(0, 4).map(([key, label]) => (
            <div key={key} className="glass-effect rounded-xl p-4 border border-white/10 text-center">
              <div className="text-2xl font-bold text-white">{activities.filter(a => a.action === key).length}</div>
              <div className="text-white/50 text-sm mt-1">{label}</div>
            </div>
          ))}
        </div>

        <div className="glass-effect rounded-xl border border-white/10">
          <div className="p-5 border-b border-white/10 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40" />
              <input
                type="text"
                placeholder="بحث في السجل..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full pr-9 pl-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/30 text-sm focus:outline-none focus:border-white/30"
              />
            </div>
            <select
              value={filterAction}
              onChange={e => setFilterAction(e.target.value)}
              className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white text-sm focus:outline-none"
            >
              <option value="all">جميع الأنشطة</option>
              {Object.entries(ACTION_LABELS).map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
            <button onClick={fetchActivities} className="p-2 text-white/60 hover:text-white hover:bg-white/10 rounded-lg transition">
              <RefreshCw size={18} />
            </button>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="w-10 h-10 border-2 border-[#00d2ff] border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <div className="divide-y divide-white/5">
              {filtered.length === 0 ? (
                <div className="text-center py-12 text-white/30">لا توجد أنشطة</div>
              ) : filtered.map(activity => (
                <div key={activity.id} className="p-4 hover:bg-white/5 transition flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center flex-shrink-0 mt-1">
                    <User size={18} className="text-white/60" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="text-white font-medium text-sm">{activity.user_name}</span>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium border ${ACTION_COLORS[activity.action] || 'bg-gray-500/20 text-gray-300 border-gray-500/30'}`}>
                        {ACTION_LABELS[activity.action] || activity.action}
                      </span>
                      <span className="text-white/40 text-xs">{activity.entity_type}</span>
                    </div>
                    <p className="text-white/70 text-sm">{activity.details}</p>
                    <div className="flex items-center gap-3 mt-1.5 text-white/30 text-xs">
                      <span className="flex items-center gap-1"><Clock size={12} />{formatTime(activity.created_at)}</span>
                      {activity.ip_address && <span>{activity.ip_address}</span>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
};
