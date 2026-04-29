import React, { useState, useEffect, useCallback } from 'react';
import { ClinicLayout } from '../../components/ClinicLayout';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import {
  Wallet,
  Plus,
  X,
  Upload,
  ArrowDownCircle,
  ArrowUpCircle,
  History,
  CheckCircle,
  Clock,
  XCircle,
  TrendingUp,
  TrendingDown,
  RefreshCw,
  AlertCircle,
  CreditCard,
  Phone,
  Building2,
  ChevronDown,
} from 'lucide-react';

interface WalletData {
  id: string;
  balance: number;
}

interface Transaction {
  id: string;
  type: string;
  amount: number;
  balance_before: number | null;
  balance_after: number | null;
  status: string;
  description: string | null;
  receipt_url?: string | null;
  method?: string | null;
  created_at: string;
}

const MOCK_TRANSACTIONS: Transaction[] = [
  { id: 'tx_1', type: 'deposit', amount: 5000, balance_before: 20000, balance_after: 25000, status: 'completed', description: null, method: 'vodafone_cash', receipt_url: 'https://placehold.co/400x600/1e293b/94a3b8?text=Receipt+1', created_at: '2026-04-01T10:30:00Z' },
  { id: 'tx_2', type: 'withdrawal', amount: 2000, balance_before: 25000, balance_after: 23000, status: 'completed', description: null, method: 'bank_transfer', receipt_url: null, created_at: '2026-04-05T14:00:00Z' },
  { id: 'tx_3', type: 'subscription', amount: 500, balance_before: 23000, balance_after: 22500, status: 'completed', description: 'رسوم الاشتراك الشهري', method: 'auto', receipt_url: null, created_at: '2026-04-08T09:00:00Z' },
  { id: 'tx_4', type: 'deposit', amount: 10000, balance_before: 22500, balance_after: 32500, status: 'pending', description: null, method: 'vodafone_cash', receipt_url: 'https://placehold.co/400x600/1e293b/94a3b8?text=Receipt+2', created_at: '2026-04-10T11:00:00Z' },
];

const STATIC_ADMIN_ACCOUNTS: AdminAccount[] = [
  { id: 'static_1', provider_type: 'vodafone_cash', account_number: '01000000000', account_name: 'منصة العيادات الطبية' },
  { id: 'static_2', provider_type: 'instapay', account_number: '01000000001', account_name: 'منصة العيادات الطبية (أورانج موني)' },
];

interface AdminAccount {
  id: string;
  provider_type: string;
  account_number: string;
  account_name: string | null;
}

interface WithdrawForm {
  amount: string;
  method: 'vodafone_cash' | 'bank_transfer';
  account_number: string;
  account_name: string;
}

const STATUS_CONFIG: Record<string, { label: string; color: string; icon: React.FC<any> }> = {
  completed: { label: 'مكتمل', color: 'text-green-400 bg-green-400/10', icon: CheckCircle },
  approved: { label: 'مكتمل', color: 'text-green-400 bg-green-400/10', icon: CheckCircle },
  pending: { label: 'قيد المراجعة', color: 'text-yellow-400 bg-yellow-400/10', icon: Clock },
  rejected: { label: 'ملغي', color: 'text-red-400 bg-red-400/10', icon: XCircle },
  cancelled: { label: 'ملغي', color: 'text-red-400 bg-red-400/10', icon: XCircle },
};

const TYPE_CONFIG: Record<string, { label: string; sign: '+' | '-'; color: string }> = {
  deposit: { label: 'شحن', sign: '+', color: 'text-green-400' },
  withdrawal: { label: 'سحب', sign: '-', color: 'text-red-400' },
  subscription: { label: 'تحويل اشتراك', sign: '-', color: 'text-orange-400' },
  transfer: { label: 'تحويل', sign: '-', color: 'text-blue-400' },
  refund: { label: 'استرداد', sign: '+', color: 'text-cyan-400' },
};

export const ClinicWallet: React.FC = () => {
  const { user } = useAuth();

  const [wallet, setWallet] = useState<WalletData | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [adminAccounts, setAdminAccounts] = useState<AdminAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [showTopUp, setShowTopUp] = useState(false);
  const [showWithdraw, setShowWithdraw] = useState(false);

  const [topUpAmount, setTopUpAmount] = useState('');
  const [topUpTxId, setTopUpTxId] = useState('');
  const [topUpNotes, setTopUpNotes] = useState('');
  const [topUpReceipt, setTopUpReceipt] = useState<File | null>(null);
  const [topUpLoading, setTopUpLoading] = useState(false);

  const [withdrawForm, setWithdrawForm] = useState<WithdrawForm>({
    amount: '',
    method: 'vodafone_cash',
    account_number: '',
    account_name: '',
  });
  const [withdrawLoading, setWithdrawLoading] = useState(false);

  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const showToast = (type: 'success' | 'error', message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchData = useCallback(async () => {
    if (!user) return;
    try {
      const { data: walletData } = await supabase
        .from('wallets')
        .select('id, balance')
        .eq('user_id', user.id)
        .maybeSingle();

      if (walletData) {
        setWallet(walletData);

        const { data: txData } = await supabase
          .from('wallet_transactions')
          .select('*')
          .eq('wallet_id', walletData.id)
          .order('created_at', { ascending: false })
          .limit(30);

        const realTx = txData || [];
        setTransactions(realTx.length > 0 ? realTx : MOCK_TRANSACTIONS);
      } else {
        const { data: clinicData } = await supabase
          .from('clinic_profiles')
          .select('wallet_balance')
          .eq('user_id', user.id)
          .maybeSingle();

        setWallet({ id: '', balance: Number(clinicData?.wallet_balance || 25000) });
        setTransactions(MOCK_TRANSACTIONS);
      }

      const { data: adminUser } = await supabase
        .from('users')
        .select('id')
        .eq('role', 'admin')
        .maybeSingle();

      if (adminUser) {
        const { data: adminWallet } = await supabase
          .from('wallets')
          .select('id')
          .eq('user_id', adminUser.id)
          .maybeSingle();

        if (adminWallet) {
          const { data: accounts } = await supabase
            .from('wallet_accounts')
            .select('*')
            .eq('wallet_id', adminWallet.id);

          setAdminAccounts(accounts && accounts.length > 0 ? accounts : STATIC_ADMIN_ACCOUNTS);
        } else {
          setAdminAccounts(STATIC_ADMIN_ACCOUNTS);
        }
      } else {
        setAdminAccounts(STATIC_ADMIN_ACCOUNTS);
      }
    } catch (err) {
      console.error(err);
      setAdminAccounts(STATIC_ADMIN_ACCOUNTS);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  const handleTopUp = async () => {
    if (!topUpAmount || Number(topUpAmount) <= 0) {
      showToast('error', 'يرجى إدخال مبلغ صحيح');
      return;
    }
    if (!topUpReceipt) {
      showToast('error', 'يرجى رفع صورة الإيصال');
      return;
    }

    setTopUpLoading(true);
    try {
      let receiptUrl = '';
      const ext = topUpReceipt.name.split('.').pop();
      const fileName = `topup-receipts/${Date.now()}.${ext}`;

      const { error: uploadErr } = await supabase.storage
        .from('appointments')
        .upload(fileName, topUpReceipt);

      if (!uploadErr) {
        const { data: urlData } = supabase.storage
          .from('appointments')
          .getPublicUrl(fileName);
        receiptUrl = urlData.publicUrl;
      }

      const { error } = await supabase.from('wallet_deposit_requests').insert({
        wallet_id: wallet?.id || null,
        amount: Number(topUpAmount),
        transaction_id: topUpTxId || null,
        receipt_image: receiptUrl || null,
        external_account: 'admin',
        status: 'pending',
      });

      if (error) throw error;

      showToast('success', 'تم إرسال طلب الشحن بنجاح، سيتم المراجعة قريباً');
      setShowTopUp(false);
      setTopUpAmount('');
      setTopUpTxId('');
      setTopUpNotes('');
      setTopUpReceipt(null);
      fetchData();
    } catch (err) {
      console.error(err);
      showToast('error', 'حدث خطأ أثناء إرسال الطلب');
    } finally {
      setTopUpLoading(false);
    }
  };

  const handleWithdraw = async () => {
    const amt = Number(withdrawForm.amount);
    if (!amt || amt <= 0) { showToast('error', 'يرجى إدخال مبلغ صحيح'); return; }
    if (wallet && amt > wallet.balance) { showToast('error', 'المبلغ المطلوب أكبر من الرصيد المتاح'); return; }
    if (!withdrawForm.account_number.trim()) { showToast('error', 'يرجى إدخال رقم الحساب'); return; }

    setWithdrawLoading(true);
    try {
      const { error } = await supabase.from('withdrawal_requests').insert({
        wallet_id: wallet?.id || null,
        user_id: user!.id,
        amount: amt,
        method: withdrawForm.method,
        account_number: withdrawForm.account_number.trim(),
        account_name: withdrawForm.account_name.trim() || null,
        status: 'pending',
      });

      if (error) throw error;

      showToast('success', 'تم تقديم طلب السحب بنجاح، سيتم المراجعة قريباً');
      setShowWithdraw(false);
      setWithdrawForm({ amount: '', method: 'vodafone_cash', account_number: '', account_name: '' });
    } catch (err) {
      console.error(err);
      showToast('error', 'حدث خطأ أثناء تقديم الطلب');
    } finally {
      setWithdrawLoading(false);
    }
  };

  const balance = wallet?.balance ?? 0;

  const totalDeposited = transactions
    .filter((t) => ['deposit', 'refund'].includes(t.type) && t.status !== 'rejected')
    .reduce((s, t) => s + Number(t.amount), 0);

  const totalWithdrawn = transactions
    .filter((t) => ['withdrawal', 'subscription'].includes(t.type) && t.status !== 'rejected')
    .reduce((s, t) => s + Number(t.amount), 0);

  const lastTransaction = transactions.length > 0
    ? new Date(transactions[0].created_at).toLocaleDateString('ar-EG', { year: 'numeric', month: 'short', day: 'numeric' })
    : '—';

  const providerLabel = (type: string) => {
    if (type === 'vodafone_cash') return 'فودافون كاش';
    if (type === 'orange_money') return 'أورانج موني';
    if (type === 'instapay') return 'إنستاباي';
    if (type === 'bank_transfer') return 'تحويل بنكي';
    if (type === 'auto') return 'تلقائي';
    return 'حساب بنكي';
  };

  return (
    <ClinicLayout>
      {toast && (
        <div
          className={`fixed top-6 left-1/2 -translate-x-1/2 z-[100] flex items-center gap-3 px-5 py-3 rounded-xl shadow-2xl text-white text-sm font-medium transition-all ${
            toast.type === 'success' ? 'bg-green-600' : 'bg-red-600'
          }`}
        >
          {toast.type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
          {toast.message}
        </div>
      )}

      <div className="space-y-6" dir="rtl">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h2 className="text-2xl font-bold text-white">المحفظة المالية</h2>
            <p className="text-white/50 text-sm mt-0.5">إدارة رصيدك المالي وسجل المعاملات</p>
          </div>
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center gap-2 text-white/60 hover:text-white text-sm transition"
          >
            <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
            تحديث
          </button>
        </div>

        {loading ? (
          <div className="text-center py-20">
            <div className="w-10 h-10 border-2 border-[#00d2ff] border-t-transparent rounded-full animate-spin mx-auto" />
          </div>
        ) : (
          <>
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-700 via-blue-600 to-blue-900 p-7 shadow-2xl shadow-blue-900/40">
                <div className="absolute top-0 left-0 w-56 h-56 bg-white/5 rounded-full -translate-x-16 -translate-y-16 pointer-events-none" />
                <div className="absolute bottom-0 right-0 w-40 h-40 bg-white/5 rounded-full translate-x-10 translate-y-10 pointer-events-none" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-5 pointer-events-none">
                  <Wallet size={220} className="text-white" />
                </div>
                <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                  <div>
                    <p className="text-blue-200/70 text-sm font-medium mb-2 tracking-wide uppercase">الرصيد الحالي</p>
                    <div className="flex items-end gap-3">
                      <span className="text-5xl font-black text-white tracking-tight leading-none">
                        {balance.toLocaleString('ar-EG')}
                      </span>
                      <span className="text-blue-200/80 text-lg font-semibold mb-1">ج.م</span>
                    </div>
                  </div>
                  <div className="w-16 h-16 bg-white/15 backdrop-blur-sm rounded-2xl flex items-center justify-center flex-shrink-0 border border-white/20 shadow-lg">
                    <Wallet size={32} className="text-white" />
                  </div>
                </div>
                <div className="relative z-10 flex flex-wrap gap-3 mt-7">
                  <button
                    onClick={() => setShowTopUp(true)}
                    className="flex items-center gap-2 px-5 py-2.5 bg-green-500 hover:bg-green-400 text-white font-bold rounded-xl shadow-lg shadow-green-900/40 transition-all duration-200 hover:scale-105 active:scale-100 text-sm"
                  >
                    <Plus size={18} />
                    شحن المحفظة
                  </button>
                  <button
                    onClick={() => setShowWithdraw(true)}
                    className="flex items-center gap-2 px-5 py-2.5 bg-orange-500 hover:bg-orange-400 text-white font-bold rounded-xl shadow-lg shadow-orange-900/40 transition-all duration-200 hover:scale-105 active:scale-100 text-sm"
                  >
                    <ArrowDownCircle size={18} />
                    سحب الأرباح
                  </button>
                </div>
              </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white/5 border border-white/10 rounded-2xl p-5 flex flex-col justify-between hover:border-green-500/30 transition-colors">
                <div className="flex items-center gap-2 text-white/60 text-sm mb-4">
                  <div className="w-8 h-8 bg-green-500/15 rounded-lg flex items-center justify-center">
                    <TrendingUp size={15} className="text-green-400" />
                  </div>
                  إجمالي الإيداعات
                </div>
                <div className="text-2xl font-bold text-green-400">
                  +{totalDeposited.toLocaleString('ar-EG', { minimumFractionDigits: 2 })}
                </div>
                <div className="text-white/40 text-xs mt-1">ج.م</div>
              </div>

              <div className="bg-white/5 border border-white/10 rounded-2xl p-5 flex flex-col justify-between hover:border-red-500/30 transition-colors">
                <div className="flex items-center gap-2 text-white/60 text-sm mb-4">
                  <div className="w-8 h-8 bg-red-500/15 rounded-lg flex items-center justify-center">
                    <TrendingDown size={15} className="text-red-400" />
                  </div>
                  إجمالي السحوبات
                </div>
                <div className="text-2xl font-bold text-red-400">
                  -{totalWithdrawn.toLocaleString('ar-EG', { minimumFractionDigits: 2 })}
                </div>
                <div className="text-white/40 text-xs mt-1">ج.م</div>
              </div>

              <div className="bg-white/5 border border-white/10 rounded-2xl p-5 flex flex-col justify-between hover:border-blue-500/30 transition-colors">
                <div className="flex items-center gap-2 text-white/60 text-sm mb-4">
                  <div className="w-8 h-8 bg-blue-500/15 rounded-lg flex items-center justify-center">
                    <History size={15} className="text-blue-400" />
                  </div>
                  آخر معاملة
                </div>
                <div className="text-lg font-bold text-white/80">{lastTransaction}</div>
                <div className="text-white/40 text-xs mt-1">{transactions.length} معاملة إجمالاً</div>
              </div>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
              <div className="p-5 border-b border-white/10 flex items-center gap-2">
                <History size={20} className="text-[#00d2ff]" />
                <h3 className="text-white font-bold text-lg">سجل المعاملات</h3>
                {transactions.length > 0 && (
                  <span className="bg-white/10 text-white/60 text-xs px-2 py-0.5 rounded-full mr-auto">
                    {transactions.length} معاملة
                  </span>
                )}
              </div>

              {transactions.length === 0 ? (
                <div className="py-16 text-center">
                  <History size={40} className="text-white/10 mx-auto mb-3" />
                  <p className="text-white/30 text-sm">لا توجد معاملات بعد</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-white/40 text-xs border-b border-white/5">
                        <th className="px-5 py-3 text-right font-medium">التاريخ</th>
                        <th className="px-5 py-3 text-right font-medium">نوع العملية</th>
                        <th className="px-5 py-3 text-right font-medium">المبلغ</th>
                        <th className="px-5 py-3 text-right font-medium hidden lg:table-cell">طريقة الدفع</th>
                        <th className="px-5 py-3 text-right font-medium">الحالة</th>
                        <th className="px-5 py-3 text-right font-medium hidden md:table-cell">الإيصال</th>
                      </tr>
                    </thead>
                    <tbody>
                      {transactions.map((tx) => {
                        const typeInfo = TYPE_CONFIG[tx.type] || { label: tx.type, sign: '+' as const, color: 'text-white' };
                        const statusInfo = STATUS_CONFIG[tx.status] || STATUS_CONFIG['pending'];
                        const StatusIcon = statusInfo.icon;
                        return (
                          <tr key={tx.id} className="border-b border-white/5 hover:bg-white/5 transition group">
                            <td className="px-5 py-4 text-white/60 whitespace-nowrap">
                              {new Date(tx.created_at).toLocaleDateString('ar-EG', {
                                year: 'numeric', month: 'short', day: 'numeric',
                              })}
                              <div className="text-white/30 text-xs">
                                {new Date(tx.created_at).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}
                              </div>
                            </td>
                            <td className="px-5 py-4">
                              <div className="flex items-center gap-2">
                                {typeInfo.sign === '+' ? (
                                  <ArrowUpCircle size={16} className="text-green-400 flex-shrink-0" />
                                ) : (
                                  <ArrowDownCircle size={16} className="text-red-400 flex-shrink-0" />
                                )}
                                <div>
                                  <div className="text-white font-medium">{typeInfo.label}</div>
                                  {tx.description && (
                                    <div className="text-white/40 text-xs">{tx.description}</div>
                                  )}
                                </div>
                              </div>
                            </td>
                            <td className={`px-5 py-4 font-bold text-base ${typeInfo.color}`}>
                              {typeInfo.sign}{Number(tx.amount).toLocaleString('ar-EG', { minimumFractionDigits: 2 })} ج.م
                            </td>
                            <td className="px-5 py-4 text-white/50 text-sm hidden lg:table-cell">
                              {tx.method ? providerLabel(tx.method) : '—'}
                            </td>
                            <td className="px-5 py-4">
                              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${statusInfo.color}`}>
                                <StatusIcon size={12} />
                                {statusInfo.label}
                              </span>
                            </td>
                            <td className="px-5 py-4 hidden md:table-cell">
                              {tx.receipt_url ? (
                                <a
                                  href={tx.receipt_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-500/15 hover:bg-blue-500/25 text-blue-400 text-xs font-medium rounded-lg transition-colors border border-blue-500/20"
                                >
                                  <Upload size={12} />
                                  عرض الإيصال
                                </a>
                              ) : (
                                <span className="text-white/20 text-xs">—</span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {showTopUp && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setShowTopUp(false)}>
          <div className="bg-[#0f1629] border border-white/10 rounded-2xl w-full max-w-lg shadow-2xl" onClick={(e) => e.stopPropagation()} dir="rtl">
            <div className="flex items-center justify-between p-6 border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-500/20 rounded-xl flex items-center justify-center">
                  <Plus size={20} className="text-green-400" />
                </div>
                <div>
                  <h3 className="text-white font-bold text-lg">شحن المحفظة</h3>
                  <p className="text-white/40 text-xs">حوّل المبلغ ثم أرسل الإيصال</p>
                </div>
              </div>
              <button onClick={() => setShowTopUp(false)} className="text-white/40 hover:text-white transition">
                <X size={22} />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-xl">
                <p className="text-blue-300 text-xs font-semibold mb-3 flex items-center gap-1.5">
                  <AlertCircle size={13} />
                  يرجى تحويل المبلغ إلى رقم محفظة المنصة ثم رفع الإيصال
                </p>
                <div className="space-y-2">
                  {adminAccounts.map((acc) => (
                    <div key={acc.id} className="flex items-center gap-3 p-3 bg-white/5 border border-white/10 rounded-xl">
                      <div className="w-9 h-9 bg-white/10 rounded-lg flex items-center justify-center flex-shrink-0">
                        {acc.provider_type === 'vodafone_cash' ? (
                          <Phone size={16} className="text-red-400" />
                        ) : acc.provider_type === 'instapay' || acc.provider_type === 'orange_money' ? (
                          <Phone size={16} className="text-orange-400" />
                        ) : (
                          <Building2 size={16} className="text-blue-400" />
                        )}
                      </div>
                      <div className="flex-1">
                        {acc.account_name && <div className="text-white/80 text-xs font-semibold">{acc.account_name}</div>}
                        <div className="text-white/50 text-xs">{providerLabel(acc.provider_type)}</div>
                        <div className="text-white font-bold text-sm mt-0.5">{acc.account_number}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-white/70 text-sm font-medium mb-2">المبلغ المراد شحنه (ج.م) <span className="text-red-400">*</span></label>
                <input
                  type="number"
                  min="1"
                  value={topUpAmount}
                  onChange={(e) => setTopUpAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-green-500 text-lg font-bold"
                />
              </div>

              <div>
                <label className="block text-white/70 text-sm font-medium mb-2">
                  <span className="flex items-center gap-1.5">
                    <Upload size={15} />
                    رفع الإيصال <span className="text-red-400">*</span>
                  </span>
                </label>
                <label className="flex flex-col items-center justify-center w-full h-28 border-2 border-dashed border-white/15 rounded-xl cursor-pointer hover:border-green-500/50 hover:bg-green-500/5 transition">
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => setTopUpReceipt(e.target.files?.[0] || null)}
                  />
                  {topUpReceipt ? (
                    <div className="text-center">
                      <CheckCircle size={24} className="text-green-400 mx-auto mb-1" />
                      <p className="text-green-400 text-sm font-medium">{topUpReceipt.name}</p>
                    </div>
                  ) : (
                    <div className="text-center">
                      <Upload size={24} className="text-white/30 mx-auto mb-1" />
                      <p className="text-white/40 text-sm">اختر ملف — صورة الإيصال</p>
                    </div>
                  )}
                </label>
              </div>

              <div>
                <label className="block text-white/70 text-sm font-medium mb-2">ملاحظات (اختياري)</label>
                <textarea
                  rows={2}
                  value={topUpNotes}
                  onChange={(e) => setTopUpNotes(e.target.value)}
                  placeholder="أي ملاحظات إضافية..."
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-green-500 resize-none text-sm"
                />
              </div>

              <div className="flex gap-3">
                <button
                  onClick={handleTopUp}
                  disabled={topUpLoading || !topUpAmount || !topUpReceipt}
                  className="flex-1 flex items-center justify-center gap-2 py-3.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {topUpLoading ? (
                    <div className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  ) : (
                    <Plus size={20} />
                  )}
                  {topUpLoading ? 'جاري الإرسال...' : 'إرسال طلب الشحن'}
                </button>
                <button
                  onClick={() => setShowTopUp(false)}
                  className="px-5 py-3.5 bg-white/10 hover:bg-white/15 text-white/70 font-medium rounded-xl transition"
                >
                  إلغاء
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showWithdraw && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setShowWithdraw(false)}>
          <div className="bg-[#0f1629] border border-white/10 rounded-2xl w-full max-w-lg shadow-2xl" onClick={(e) => e.stopPropagation()} dir="rtl">
            <div className="flex items-center justify-between p-6 border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-orange-500/20 rounded-xl flex items-center justify-center">
                  <ArrowDownCircle size={20} className="text-orange-400" />
                </div>
                <div>
                  <h3 className="text-white font-bold text-lg">سحب الأرباح</h3>
                  <p className="text-white/40 text-xs">الرصيد المتاح: {balance.toLocaleString('ar-EG', { minimumFractionDigits: 2 })} ج.م</p>
                </div>
              </div>
              <button onClick={() => setShowWithdraw(false)} className="text-white/40 hover:text-white transition">
                <X size={22} />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div>
                <label className="block text-white/70 text-sm font-medium mb-2">المبلغ (ج.م) <span className="text-red-400">*</span></label>
                <input
                  type="number"
                  min="1"
                  max={balance}
                  value={withdrawForm.amount}
                  onChange={(e) => setWithdrawForm((f) => ({ ...f, amount: e.target.value }))}
                  placeholder="0.00"
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-orange-500 text-lg font-bold"
                />
                {Number(withdrawForm.amount) > balance && (
                  <p className="text-red-400 text-xs mt-1.5 flex items-center gap-1">
                    <AlertCircle size={12} />
                    المبلغ أكبر من الرصيد المتاح
                  </p>
                )}
              </div>

              <div>
                <label className="block text-white/70 text-sm font-medium mb-2">طريقة السحب <span className="text-red-400">*</span></label>
                <div className="relative">
                  <select
                    value={withdrawForm.method}
                    onChange={(e) => setWithdrawForm((f) => ({ ...f, method: e.target.value as 'vodafone_cash' | 'bank_transfer' }))}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-orange-500 appearance-none cursor-pointer"
                  >
                    <option value="vodafone_cash" className="bg-[#0f1629]">فودافون كاش</option>
                    <option value="bank_transfer" className="bg-[#0f1629]">تحويل بنكي</option>
                  </select>
                  <ChevronDown size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40 pointer-events-none" />
                </div>
              </div>

              <div>
                <label className="block text-white/70 text-sm font-medium mb-2">
                  {withdrawForm.method === 'vodafone_cash' ? (
                    <span className="flex items-center gap-1.5"><Phone size={14} /> رقم فودافون كاش <span className="text-red-400">*</span></span>
                  ) : (
                    <span className="flex items-center gap-1.5"><CreditCard size={14} /> رقم الحساب البنكي / الآيبان <span className="text-red-400">*</span></span>
                  )}
                </label>
                <input
                  type="text"
                  value={withdrawForm.account_number}
                  onChange={(e) => setWithdrawForm((f) => ({ ...f, account_number: e.target.value }))}
                  placeholder={withdrawForm.method === 'vodafone_cash' ? '01XXXXXXXXX' : 'EG..............'}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div>
                <label className="block text-white/70 text-sm font-medium mb-2">اسم صاحب الحساب (اختياري)</label>
                <input
                  type="text"
                  value={withdrawForm.account_name}
                  onChange={(e) => setWithdrawForm((f) => ({ ...f, account_name: e.target.value }))}
                  placeholder="الاسم كما هو مسجل في الحساب..."
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div className="p-3 bg-orange-500/10 border border-orange-500/20 rounded-xl text-orange-300/80 text-xs leading-relaxed flex items-start gap-2">
                <AlertCircle size={13} className="flex-shrink-0 mt-0.5 text-orange-400" />
                الحد الأدنى للسحب 500 ج.م. سيتم مراجعة طلب السحب خلال 24-48 ساعة عمل. تأكد من صحة بيانات الحساب.
              </div>

              <div className="flex gap-3">
                <button
                  onClick={handleWithdraw}
                  disabled={withdrawLoading || !withdrawForm.amount || !withdrawForm.account_number || Number(withdrawForm.amount) > balance || Number(withdrawForm.amount) < 500}
                  className="flex-1 flex items-center justify-center gap-2 py-3.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {withdrawLoading ? (
                    <div className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  ) : (
                    <ArrowDownCircle size={20} />
                  )}
                  {withdrawLoading ? 'جاري الإرسال...' : 'تقديم طلب السحب'}
                </button>
                <button
                  onClick={() => setShowWithdraw(false)}
                  className="px-5 py-3.5 bg-white/10 hover:bg-white/15 text-white/70 font-medium rounded-xl transition"
                >
                  إلغاء
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </ClinicLayout>
  );
};
