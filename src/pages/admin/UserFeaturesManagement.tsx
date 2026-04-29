import React, { useState, useEffect, useCallback } from 'react';
import { AdminLayout } from '../../components/AdminLayout';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import {
  Search, Loader2, Shield, ToggleLeft, ToggleRight, User,
  Building2, Stethoscope, Save, CheckCircle, X, RefreshCw,
  Zap, ChevronDown, ChevronUp, Settings
} from 'lucide-react';

interface PlatformFeature {
  id: string;
  feature_key: string;
  feature_name_ar: string;
  description_ar: string;
  category: string;
  is_enabled_globally: boolean;
  is_premium: boolean;
  affected_roles: string[];
  sort_order: number;
}

interface TargetUser {
  id: string;
  name: string;
  email: string;
  role: string;
}

interface UserPermission {
  feature_key: string;
  is_enabled: boolean;
}

const CATEGORY_LABELS: Record<string, string> = {
  core: 'الميزات الأساسية',
  communication: 'التواصل',
  payments: 'المدفوعات',
  ai: 'الذكاء الاصطناعي',
  analytics: 'التحليلات',
  integrations: 'التكاملات',
};

const ROLE_LABELS: Record<string, { label: string; color: string; Icon: typeof User }> = {
  doctor: { label: 'طبيب', color: '#3b82f6', Icon: Stethoscope },
  clinic: { label: 'عيادة', color: '#10b981', Icon: Building2 },
  patient: { label: 'مريض', color: '#8b5cf6', Icon: User },
  admin: { label: 'أدمن', color: '#00d2ff', Icon: Shield },
};

export const UserFeaturesManagement: React.FC = () => {
  const { user: adminUser } = useAuth();
  const [features, setFeatures] = useState<PlatformFeature[]>([]);
  const [users, setUsers] = useState<TargetUser[]>([]);
  const [selectedUser, setSelectedUser] = useState<TargetUser | null>(null);
  const [userPermissions, setUserPermissions] = useState<Record<string, boolean>>({});
  const [originalPerms, setOriginalPerms] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [savingGlobal, setSavingGlobal] = useState<string | null>(null);
  const [savingUser, setSavingUser] = useState(false);
  const [saved, setSaved] = useState(false);
  const [search, setSearch] = useState('');
  const [userSearch, setUserSearch] = useState('');
  const [expandedCats, setExpandedCats] = useState<Record<string, boolean>>({ core: true, communication: true });
  const [activeTab, setActiveTab] = useState<'global' | 'peruser'>('global');

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [{ data: featData }, { data: usersData }] = await Promise.all([
        supabase.from('platform_features_config').select('*').order('sort_order'),
        supabase.from('users').select('id, name, email, role').in('role', ['doctor', 'clinic', 'patient']).eq('is_active', true).order('name'),
      ]);
      setFeatures((featData || []) as PlatformFeature[]);
      setUsers((usersData || []) as TargetUser[]);
    } catch {
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const loadUserPermissions = async (u: TargetUser) => {
    setSelectedUser(u);
    const { data } = await supabase.from('feature_permissions').select('feature_key, is_enabled').eq('user_id', u.id);
    const perms: Record<string, boolean> = {};
    (data || []).forEach((p: UserPermission) => { perms[p.feature_key] = p.is_enabled; });
    setUserPermissions(perms);
    setOriginalPerms(perms);
  };

  const toggleGlobal = async (feature: PlatformFeature) => {
    setSavingGlobal(feature.feature_key);
    const newVal = !feature.is_enabled_globally;
    await supabase.from('platform_features_config').update({ is_enabled_globally: newVal }).eq('id', feature.id);
    setFeatures(prev => prev.map(f => f.id === feature.id ? { ...f, is_enabled_globally: newVal } : f));
    setSavingGlobal(null);
  };

  const toggleUserPerm = (key: string, globalDefault: boolean) => {
    setUserPermissions(prev => {
      const current = key in prev ? prev[key] : globalDefault;
      return { ...prev, [key]: !current };
    });
  };

  const saveUserPermissions = async () => {
    if (!selectedUser || !adminUser) return;
    setSavingUser(true);
    try {
      const changed = Object.entries(userPermissions).filter(([k, v]) => originalPerms[k] !== v);
      for (const [key, val] of changed) {
        await supabase.from('feature_permissions').upsert({
          user_id: selectedUser.id,
          feature_key: key,
          is_enabled: val,
          granted_by: adminUser.id,
          granted_at: new Date().toISOString(),
        }, { onConflict: 'user_id,feature_key' });
      }
      setOriginalPerms({ ...userPermissions });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch {
    } finally {
      setSavingUser(false);
    }
  };

  const resetUserPerms = async () => {
    if (!selectedUser) return;
    await supabase.from('feature_permissions').delete().eq('user_id', selectedUser.id);
    setUserPermissions({});
    setOriginalPerms({});
  };

  const hasChanges = JSON.stringify(userPermissions) !== JSON.stringify(originalPerms);

  const grouped = features.reduce((acc, f) => {
    if (!acc[f.category]) acc[f.category] = [];
    acc[f.category].push(f);
    return acc;
  }, {} as Record<string, PlatformFeature[]>);

  const filteredFeatures = (list: PlatformFeature[]) =>
    !search ? list : list.filter(f => f.feature_name_ar.includes(search) || f.feature_key.includes(search));

  const filteredUsers = users.filter(u =>
    !userSearch || u.name.toLowerCase().includes(userSearch.toLowerCase()) || u.email.toLowerCase().includes(userSearch.toLowerCase())
  );

  const getUserPermValue = (key: string, globalVal: boolean) => {
    if (key in userPermissions) return userPermissions[key];
    return globalVal;
  };

  return (
    <AdminLayout>
      <div className="space-y-6" dir="rtl">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h2 className="text-3xl font-bold text-white">إدارة الميزات</h2>
            <p className="text-white/50 mt-1">تحكم في الميزات عالمياً أو لكل مستخدم بشكل مستقل</p>
          </div>
          <button onClick={fetchData} disabled={loading} className="flex items-center gap-2 px-4 py-2 rounded-xl border border-white/10 text-white/60 hover:text-white transition">
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>

        <div className="flex gap-2">
          <button onClick={() => setActiveTab('global')} className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition ${activeTab === 'global' ? 'text-white' : 'bg-white/5 text-white/50 hover:text-white'}`} style={activeTab === 'global' ? { background: 'linear-gradient(135deg,#00d2ff,#0072ff)' } : {}}>
            <Settings size={16} />
            الإعدادات العامة
          </button>
          <button onClick={() => setActiveTab('peruser')} className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition ${activeTab === 'peruser' ? 'text-white' : 'bg-white/5 text-white/50 hover:text-white'}`} style={activeTab === 'peruser' ? { background: 'linear-gradient(135deg,#10b981,#059669)' } : {}}>
            <User size={16} />
            صلاحيات المستخدمين
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20"><Loader2 size={32} className="text-[#00d2ff] animate-spin" /></div>
        ) : activeTab === 'global' ? (
          <div className="space-y-4">
            <div className="relative">
              <Search size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30" />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="بحث في الميزات..." className="w-full pr-9 pl-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm placeholder:text-white/30 focus:outline-none focus:border-[#00d2ff]/40" />
            </div>

            {Object.entries(grouped).map(([cat, list]) => {
              const filtered = filteredFeatures(list);
              if (!filtered.length) return null;
              const isExpanded = expandedCats[cat] !== false;
              return (
                <div key={cat} className="card overflow-hidden">
                  <button
                    onClick={() => setExpandedCats(prev => ({ ...prev, [cat]: !isExpanded }))}
                    className="w-full flex items-center justify-between p-4 hover:bg-white/3 transition"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-[#00d2ff]/10 flex items-center justify-center">
                        <Zap size={16} className="text-[#00d2ff]" />
                      </div>
                      <span className="text-white font-bold">{CATEGORY_LABELS[cat] || cat}</span>
                      <span className="text-white/30 text-sm">({filtered.length})</span>
                    </div>
                    {isExpanded ? <ChevronUp size={18} className="text-white/30" /> : <ChevronDown size={18} className="text-white/30" />}
                  </button>

                  {isExpanded && (
                    <div className="border-t border-white/5">
                      {filtered.map((feature, idx) => (
                        <div key={feature.feature_key} className={`flex items-center gap-4 p-4 ${idx < filtered.length - 1 ? 'border-b border-white/5' : ''} hover:bg-white/2 transition`}>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                              <span className="text-white font-medium text-sm">{feature.feature_name_ar}</span>
                              {feature.is_premium && <span className="px-2 py-0.5 rounded-full text-xs bg-amber-500/15 text-amber-400">مميز</span>}
                            </div>
                            <p className="text-white/40 text-xs">{feature.description_ar}</p>
                            <div className="flex gap-1 mt-1.5 flex-wrap">
                              {feature.affected_roles.map(r => {
                                const rc = ROLE_LABELS[r];
                                if (!rc) return null;
                                return <span key={r} className="text-xs px-1.5 py-0.5 rounded-md" style={{ backgroundColor: `${rc.color}20`, color: rc.color }}>{rc.label}</span>;
                              })}
                            </div>
                          </div>
                          <button
                            onClick={() => toggleGlobal(feature)}
                            disabled={savingGlobal === feature.feature_key}
                            className="flex-shrink-0 transition"
                          >
                            {savingGlobal === feature.feature_key
                              ? <Loader2 size={28} className="text-[#00d2ff] animate-spin" />
                              : feature.is_enabled_globally
                                ? <ToggleRight size={32} className="text-[#00d2ff]" />
                                : <ToggleLeft size={32} className="text-white/20" />}
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="space-y-3">
              <div className="relative">
                <Search size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30" />
                <input value={userSearch} onChange={e => setUserSearch(e.target.value)} placeholder="بحث عن مستخدم..." className="w-full pr-9 pl-3 py-2 bg-white/5 border border-white/10 rounded-xl text-white text-sm placeholder:text-white/30 focus:outline-none focus:border-[#00d2ff]/40" />
              </div>
              <div className="space-y-1.5 max-h-[60vh] overflow-y-auto">
                {filteredUsers.map(u => {
                  const rc = ROLE_LABELS[u.role];
                  const Icon = rc?.Icon || User;
                  return (
                    <button
                      key={u.id}
                      onClick={() => loadUserPermissions(u)}
                      className={`w-full flex items-center gap-3 p-3 rounded-xl border text-right transition ${selectedUser?.id === u.id ? 'border-[#00d2ff]/50 bg-[#00d2ff]/10' : 'border-white/5 bg-white/3 hover:border-white/15'}`}
                    >
                      <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: `${rc?.color || '#666'}20` }}>
                        <Icon size={16} style={{ color: rc?.color || '#666' }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-white text-sm font-medium truncate">{u.name || u.email}</p>
                        <p className="text-white/30 text-xs truncate">{u.email}</p>
                      </div>
                      <span className="text-xs px-2 py-0.5 rounded-full flex-shrink-0" style={{ backgroundColor: `${rc?.color || '#666'}20`, color: rc?.color || '#666' }}>{rc?.label || u.role}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-2">
              {!selectedUser ? (
                <div className="card p-12 text-center h-full flex flex-col items-center justify-center">
                  <Shield size={40} className="text-white/10 mb-3" />
                  <p className="text-white/30">اختر مستخدماً من القائمة لإدارة صلاحياته</p>
                </div>
              ) : (
                <div className="card overflow-hidden">
                  <div className="p-4 border-b border-white/10 flex items-center justify-between flex-wrap gap-3">
                    <div>
                      <h3 className="text-white font-bold">{selectedUser.name}</h3>
                      <p className="text-white/40 text-sm">{selectedUser.email}</p>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={resetUserPerms} className="px-3 py-1.5 rounded-xl border border-white/10 text-white/50 hover:text-white text-sm transition">
                        إعادة للافتراضي
                      </button>
                      <button
                        onClick={saveUserPermissions}
                        disabled={!hasChanges || savingUser}
                        className="flex items-center gap-2 px-4 py-1.5 rounded-xl text-white text-sm font-medium disabled:opacity-40 transition"
                        style={{ background: 'linear-gradient(135deg,#10b981,#059669)' }}
                      >
                        {savingUser ? <Loader2 size={14} className="animate-spin" /> : saved ? <CheckCircle size={14} /> : <Save size={14} />}
                        {saved ? 'تم الحفظ' : 'حفظ التغييرات'}
                      </button>
                    </div>
                  </div>

                  <div className="divide-y divide-white/5 max-h-[60vh] overflow-y-auto">
                    {features.map(feature => {
                      const effectiveVal = getUserPermValue(feature.feature_key, feature.is_enabled_globally);
                      const isOverridden = feature.feature_key in userPermissions;
                      const roleApplies = feature.affected_roles.includes(selectedUser.role);

                      return (
                        <div key={feature.feature_key} className={`flex items-center gap-4 p-4 ${!roleApplies ? 'opacity-40' : ''} hover:bg-white/2 transition`}>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap mb-0.5">
                              <span className="text-white text-sm font-medium">{feature.feature_name_ar}</span>
                              {isOverridden && (
                                <span className={`text-xs px-1.5 py-0.5 rounded-full ${effectiveVal ? 'bg-green-500/15 text-green-400' : 'bg-red-500/15 text-red-400'}`}>
                                  {effectiveVal ? 'ممنوح يدوياً' : 'محظور يدوياً'}
                                </span>
                              )}
                              {!roleApplies && <span className="text-xs text-white/20">لا ينطبق على هذا الدور</span>}
                            </div>
                            <p className="text-white/30 text-xs">{feature.description_ar}</p>
                          </div>
                          <div className="flex items-center gap-2 flex-shrink-0">
                            {isOverridden && (
                              <button onClick={() => {
                                setUserPermissions(prev => { const n = { ...prev }; delete n[feature.feature_key]; return n; });
                              }} className="text-white/20 hover:text-white/50" title="إزالة التخصيص">
                                <X size={14} />
                              </button>
                            )}
                            <button
                              onClick={() => toggleUserPerm(feature.feature_key, feature.is_enabled_globally)}
                              className="transition"
                            >
                              {effectiveVal
                                ? <ToggleRight size={30} className="text-[#00d2ff]" />
                                : <ToggleLeft size={30} className="text-white/20" />}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};
