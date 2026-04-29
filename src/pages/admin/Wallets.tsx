import React, { useState, useEffect } from 'react';
import { AdminLayout } from '../../components/AdminLayout';
import { supabase } from '../../lib/supabase';
import { Wallet, TrendingUp, TrendingDown, Search, RefreshCw, DollarSign, Users, ArrowUpRight, ArrowDownRight } from 'lucide-react';

interface WalletEntry {
  id: string;
  user_name: string;
  user_email: string;
  role: string;
  balance: number;
  total_earned: number;
  total_withdrawn: number;
  created_at: string;
}

interface Transaction {
  id: string;
  user_name: string;
  type: string;
  amount: number;
  description: string;
  created_at: string;
}

export const Wallets: React.FC = () => {
  const [wallets, setWallets] = useState<WalletEntry[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'wallets' | 'transactions'>('wallets');
  const [stats, setStats] = useState({ totalBalance: 0, totalEarned: 0, totalWithdrawn: 0, activeWallets: 0 });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data: walletsData } = await supabase
        .from('wallets')
        .select('id, balance, total_earned, total_withdrawn, created_at, user_id')
        .order('balance', { ascending: false });

      if (walletsData && walletsData.length > 0) {
        const userIds = walletsData.map((w: { user_id: string }) => w.user_id);
        const { data: usersData } = await supabase
          .from('users')
          .select('id, name, email, role')
          .in('id', userIds);

        const enriched: WalletEntry[] = walletsData.map((w: { id: string; balance: number; total_earned: number; total_withdrawn: number; created_at: string; user_id: string }) => {
          const usr = usersData?.find((u: { id: string; name: string; email: string; role: string }) => u.id === w.user_id);
          return {
            id: w.id,
            user_name: usr?.name || 'غير معروف',
            user_email: usr?.email || '',
            role: usr?.role || '',
            balance: w.balance || 0,
            total_earned: w.total_earned || 0,
            total_withdrawn: w.total_withdrawn || 0,
            created_at: w.created_at,
          };
        });
        setWallets(enriched);
        setStats({
          totalBalance: enriched.reduce((s: number, w: WalletEntry) => s + w.balance, 0),
          totalEarned: enriched.reduce((s: number, w: WalletEntry) => s + w.total_earned, 0),
          totalWithdrawn: enriched.reduce((s: number, w: WalletEntry) => s + w.total_withdrawn, 0),
          activeWallets: enriched.length,
        });
      } else {
        setWallets([]);
        setStats({ totalBalance: 0, totalEarned: 0, totalWithdrawn: 0, activeWallets: 0 });
      }

      const { data: txData } = await supabase
        .from('wallet_transactions')
        .select('id, amount, type, description, created_at, wallet_id')
        .order('created_at', { ascending: false })
        .limit(50);

      if (txData) {
        setTransactions(txData.map((t: { id: string; amount: number; type: string; description: string; created_at: string }) => ({
          id: t.id,
          user_name: 'مستخدم',
          type: t.type,
          amount: t.amount,
          description: t.description || '',
          created_at: t.created_at,
        })));
      }
    } catch {
      setWallets([]);
    } finally {
      setLoading(false);
    }
  };

  const getRoleLabel = (role: string) => {
    const map: Record<string, string> = { doctor: 'طبيب', clinic: 'عيادة', patient: 'مريض', admin: 'مدير' };
    return map[role] || role;
  };

  const getRoleColor = (role: string) => {
    const map: Record<string, string> = {
      doctor: 'bg-blue-500/20 text-blue-300',
      clinic: 'bg-green-500/20 text-green-300',
      patient: 'bg-orange-500/20 text-orange-300',
      admin: 'bg-red-500/20 text-red-300',
    };
    return map[role] || 'bg-gray-500/20 text-gray-300';
  };

  const filtered = wallets.filter(w =>
    w.user_name.includes(searchTerm) || w.user_email.includes(searchTerm)
  );

  return (
    <AdminLayout>
      <div className="space-y-6" dir="rtl">
        <div>
          <h2 className="text-3xl font-bold text-white mb-1">إدارة المحافظ</h2>
          <p className="text-white/50">متابعة أرصدة المستخدمين والمعاملات المالية</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { icon: Wallet, label: 'إجمالي الأرصدة', value: `${stats.totalBalance.toLocaleString()} ج.م`, color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/20' },
            { icon: TrendingUp, label: 'إجمالي الأرباح', value: `${stats.totalEarned.toLocaleString()} ج.م`, color: 'text-green-400', bg: 'bg-green-500/10 border-green-500/20' },
            { icon: TrendingDown, label: 'إجمالي السحوبات', value: `${stats.totalWithdrawn.toLocaleString()} ج.م`, color: 'text-red-400', bg: 'bg-red-500/10 border-red-500/20' },
            { icon: Users, label: 'محافظ نشطة', value: stats.activeWallets, color: 'text-yellow-400', bg: 'bg-yellow-500/10 border-yellow-500/20' },
          ].map((s, i) => (
            <div key={i} className={`glass-effect rounded-xl p-5 border ${s.bg}`}>
              <div className="flex items-center gap-3 mb-3">
                <s.icon size={22} className={s.color} />
                <span className="text-white/60 text-sm">{s.label}</span>
              </div>
              <div className="text-2xl font-bold text-white">{s.value}</div>
            </div>
          ))}
        </div>

        <div className="glass-effect rounded-xl border border-white/10">
          <div className="p-5 border-b border-white/10 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div className="flex gap-2">
              <button onClick={() => setActiveTab('wallets')} className={`px-4 py-2 rounded-lg text-sm font-medium transition ${activeTab === 'wallets' ? 'gradient-primary text-white' : 'text-white/60 hover:text-white'}`}>
                المحافظ
              </button>
              <button onClick={() => setActiveTab('transactions')} className={`px-4 py-2 rounded-lg text-sm font-medium transition ${activeTab === 'transactions' ? 'gradient-primary text-white' : 'text-white/60 hover:text-white'}`}>
                المعاملات
              </button>
            </div>
            <div className="flex gap-3 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-64">
                <Search size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40" />
                <input
                  type="text"
                  placeholder="بحث..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  className="w-full pr-9 pl-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/30 text-sm focus:outline-none focus:border-white/30"
                />
              </div>
              <button onClick={fetchData} className="p-2 text-white/60 hover:text-white hover:bg-white/10 rounded-lg transition">
                <RefreshCw size={18} />
              </button>
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="w-10 h-10 border-2 border-[#00d2ff] border-t-transparent rounded-full animate-spin" />
            </div>
          ) : activeTab === 'wallets' ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="text-right py-3 px-4 text-xs font-semibold text-white/40 uppercase">المستخدم</th>
                    <th className="text-right py-3 px-4 text-xs font-semibold text-white/40 uppercase">النوع</th>
                    <th className="text-right py-3 px-4 text-xs font-semibold text-white/40 uppercase">الرصيد</th>
                    <th className="text-right py-3 px-4 text-xs font-semibold text-white/40 uppercase">إجمالي الأرباح</th>
                    <th className="text-right py-3 px-4 text-xs font-semibold text-white/40 uppercase">السحوبات</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr><td colSpan={5} className="text-center py-12 text-white/30">لا توجد محافظ</td></tr>
                  ) : filtered.map(w => (
                    <tr key={w.id} className="border-b border-white/5 hover:bg-white/5 transition">
                      <td className="py-3 px-4">
                        <div className="font-medium text-white text-sm">{w.user_name}</div>
                        <div className="text-white/40 text-xs">{w.user_email}</div>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRoleColor(w.role)}`}>{getRoleLabel(w.role)}</span>
                      </td>
                      <td className="py-3 px-4 text-white font-semibold">{w.balance.toLocaleString()} ج.م</td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1 text-green-400">
                          <ArrowUpRight size={14} />
                          <span className="text-sm">{w.total_earned.toLocaleString()}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1 text-red-400">
                          <ArrowDownRight size={14} />
                          <span className="text-sm">{w.total_withdrawn.toLocaleString()}</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="text-right py-3 px-4 text-xs font-semibold text-white/40 uppercase">النوع</th>
                    <th className="text-right py-3 px-4 text-xs font-semibold text-white/40 uppercase">المبلغ</th>
                    <th className="text-right py-3 px-4 text-xs font-semibold text-white/40 uppercase">الوصف</th>
                    <th className="text-right py-3 px-4 text-xs font-semibold text-white/40 uppercase">التاريخ</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.length === 0 ? (
                    <tr><td colSpan={4} className="text-center py-12 text-white/30">لا توجد معاملات</td></tr>
                  ) : transactions.map(t => (
                    <tr key={t.id} className="border-b border-white/5 hover:bg-white/5 transition">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          {t.type === 'credit' ? (
                            <span className="flex items-center gap-1 text-green-400 text-sm font-medium"><ArrowUpRight size={14} />إضافة</span>
                          ) : (
                            <span className="flex items-center gap-1 text-red-400 text-sm font-medium"><ArrowDownRight size={14} />خصم</span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`font-semibold ${t.type === 'credit' ? 'text-green-400' : 'text-red-400'}`}>
                          {t.type === 'credit' ? '+' : '-'}{t.amount.toLocaleString()} ج.م
                        </span>
                      </td>
                      <td className="py-3 px-4 text-white/70 text-sm">{t.description || '—'}</td>
                      <td className="py-3 px-4 text-white/40 text-sm">{new Date(t.created_at).toLocaleDateString('ar-EG')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
};
