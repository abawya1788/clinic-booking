import React, { useState, useEffect, useCallback } from 'react';
import { PatientLayout } from '../../components/PatientLayout';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import {
  Wallet, Plus, ArrowDownLeft, ArrowUpRight, Phone, CreditCard,
  CheckCircle, X, DollarSign, TrendingUp, RefreshCw, AlertCircle
} from 'lucide-react';
import { notifyWalletDeposit } from '../../services/notificationService';

type Transaction = {
  id: string;
  type: 'credit' | 'debit';
  amount: number;
  description: string;
  created_at: string;
  status: 'completed' | 'pending' | 'failed';
};

type TopUpMethod = 'vodafone' | 'card' | null;

export const PatientWallet: React.FC = () => {
  const { user } = useAuth();
  const [walletId, setWalletId] = useState<string | null>(null);
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [showTopUp, setShowTopUp] = useState(false);
  const [topUpMethod, setTopUpMethod] = useState<TopUpMethod>(null);
  const [topUpAmount, setTopUpAmount] = useState('');
  const [phone, setPhone] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCVV, setCardCVV] = useState('');
  const [processing, setProcessing] = useState(false);
  const [success, setSuccess] = useState(false);

  const fetchWalletData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      let { data: wallet } = await supabase
        .from('wallets')
        .select('id, balance')
        .eq('user_id', user.id)
        .maybeSingle();

      if (!wallet) {
        const { data: newWallet } = await supabase
          .from('wallets')
          .insert({ user_id: user.id, balance: 0, wallet_type: 'patient' })
          .select('id, balance')
          .maybeSingle();
        wallet = newWallet;
      }

      if (wallet) {
        setWalletId(wallet.id);
        setBalance(wallet.balance || 0);

        const { data: txData } = await supabase
          .from('wallet_transactions')
          .select('id, transaction_type, amount, description, created_at, status')
          .eq('wallet_id', wallet.id)
          .order('created_at', { ascending: false })
          .limit(20);

        const mapped: Transaction[] = (txData || []).map((tx: {
          id: string;
          transaction_type: string;
          amount: number;
          description: string;
          created_at: string;
          status: string;
        }) => ({
          id: tx.id,
          type: tx.transaction_type === 'credit' ? 'credit' : 'debit',
          amount: tx.amount,
          description: tx.description || '',
          created_at: tx.created_at,
          status: tx.status === 'completed' ? 'completed' : tx.status === 'failed' ? 'failed' : 'pending',
        }));
        setTransactions(mapped);
      }
    } catch {
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchWalletData();
  }, [fetchWalletData]);

  const handleTopUp = async () => {
    const amount = parseFloat(topUpAmount);
    if (!amount || amount <= 0) return;

    if (topUpMethod === 'vodafone' && phone.length < 11) {
      alert('رقم الهاتف غير صحيح');
      return;
    }
    if (topUpMethod === 'card' && cardNumber.length < 16) {
      alert('رقم البطاقة غير صحيح');
      return;
    }

    setProcessing(true);
    await new Promise((r) => setTimeout(r, 1800));

    try {
      if (walletId && user) {
        await supabase
          .from('wallets')
          .update({ balance: balance + amount })
          .eq('id', walletId);

        await supabase.from('wallet_transactions').insert({
          wallet_id: walletId,
          user_id: user.id,
          transaction_type: 'credit',
          amount,
          description: `شحن محفظة - ${topUpMethod === 'vodafone' ? 'فودافون كاش' : 'بطاقة ائتمان'}`,
          status: 'completed',
        });

        notifyWalletDeposit(user.id, amount);
        await fetchWalletData();
      } else {
        setBalance((prev) => prev + amount);
        setTransactions((prev) => [{
          id: Date.now().toString(),
          type: 'credit',
          amount,
          description: `شحن محفظة - ${topUpMethod === 'vodafone' ? 'فودافون كاش' : 'بطاقة ائتمان'}`,
          created_at: new Date().toISOString(),
          status: 'completed',
        }, ...prev]);
      }

      setProcessing(false);
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        setShowTopUp(false);
        setTopUpMethod(null);
        setTopUpAmount('');
        setPhone('');
        setCardNumber('');
        setCardExpiry('');
        setCardCVV('');
      }, 2000);
    } catch {
      setProcessing(false);
    }
  };

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleString('ar-EG', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });

  const totalSpent = transactions.filter((t) => t.type === 'debit' && t.status === 'completed').reduce((s, t) => s + t.amount, 0);
  const totalCharged = transactions.filter((t) => t.type === 'credit' && t.status === 'completed').reduce((s, t) => s + t.amount, 0);

  return (
    <PatientLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold text-white mb-2">محفظتي</h2>
            <p className="text-white/60">إدارة رصيدك ومعاملاتك المالية</p>
          </div>
          <button
            onClick={fetchWalletData}
            disabled={loading}
            className="p-2 text-white/40 hover:text-white transition"
            title="تحديث"
          >
            <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 animate-pulse">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="card p-6 h-36 bg-white/5" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="card p-6 bg-gradient-to-br from-[#00d2ff]/20 to-[#0077b6]/20 border border-[#00d2ff]/20">
              <div className="flex items-center justify-between mb-4">
                <Wallet size={28} className="text-[#00d2ff]" />
                <span className="text-xs text-white/50 bg-white/10 px-2 py-1 rounded-full">رصيدك الحالي</span>
              </div>
              <p className="text-4xl font-bold text-white mb-1">{balance.toLocaleString('ar-EG')}</p>
              <p className="text-white/60 text-sm">جنيه مصري</p>
              <button
                onClick={() => setShowTopUp(true)}
                className="btn-primary w-full mt-4 flex items-center justify-center gap-2"
              >
                <Plus size={18} />
                شحن المحفظة
              </button>
            </div>

            <div className="card p-6 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-green-500/20 flex items-center justify-center flex-shrink-0">
                <TrendingUp size={22} className="text-green-400" />
              </div>
              <div>
                <p className="text-white/60 text-sm">إجمالي الشحن</p>
                <p className="text-2xl font-bold text-white">{totalCharged.toLocaleString('ar-EG')} ج.م</p>
              </div>
            </div>

            <div className="card p-6 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-red-500/20 flex items-center justify-center flex-shrink-0">
                <DollarSign size={22} className="text-red-400" />
              </div>
              <div>
                <p className="text-white/60 text-sm">إجمالي الإنفاق</p>
                <p className="text-2xl font-bold text-white">{totalSpent.toLocaleString('ar-EG')} ج.م</p>
              </div>
            </div>
          </div>
        )}

        <div className="card p-6">
          <h3 className="text-xl font-bold text-white mb-4">سجل المعاملات</h3>
          {loading ? (
            <div className="space-y-3">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="flex items-center gap-4 p-4 bg-white/5 rounded-xl animate-pulse">
                  <div className="w-10 h-10 rounded-full bg-white/10" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3 bg-white/10 rounded w-2/3" />
                    <div className="h-3 bg-white/10 rounded w-1/3" />
                  </div>
                  <div className="h-5 bg-white/10 rounded w-16" />
                </div>
              ))}
            </div>
          ) : transactions.length === 0 ? (
            <div className="flex flex-col items-center py-12 gap-3">
              <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center">
                <AlertCircle size={28} className="text-white/20" />
              </div>
              <p className="text-white/40">لا توجد معاملات بعد</p>
              <p className="text-white/25 text-sm">اشحن محفظتك للبدء</p>
            </div>
          ) : (
            <div className="space-y-3">
              {transactions.map((tx) => (
                <div key={tx.id} className="flex items-center justify-between p-4 bg-white/5 rounded-xl hover:bg-white/8 transition">
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                      tx.type === 'credit' ? 'bg-green-500/20' : 'bg-red-500/20'
                    }`}>
                      {tx.type === 'credit'
                        ? <ArrowDownLeft size={18} className="text-green-400" />
                        : <ArrowUpRight size={18} className="text-red-400" />}
                    </div>
                    <div>
                      <p className="text-white font-medium text-sm">{tx.description}</p>
                      <p className="text-white/40 text-xs">{formatDate(tx.created_at)}</p>
                    </div>
                  </div>
                  <div className="text-left">
                    <p className={`font-bold ${tx.type === 'credit' ? 'text-green-400' : 'text-red-400'}`}>
                      {tx.type === 'credit' ? '+' : '-'}{tx.amount.toLocaleString('ar-EG')} ج.م
                    </p>
                    <p className={`text-xs ${
                      tx.status === 'completed' ? 'text-green-400' : tx.status === 'pending' ? 'text-yellow-400' : 'text-red-400'
                    }`}>
                      {tx.status === 'completed' ? 'مكتمل' : tx.status === 'pending' ? 'جاري' : 'فشل'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {showTopUp && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4" onClick={() => { setShowTopUp(false); setTopUpMethod(null); }}>
          <div className="card max-w-md w-full p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white">شحن المحفظة</h3>
              <button onClick={() => { setShowTopUp(false); setTopUpMethod(null); }}>
                <X className="text-white/60 hover:text-white" />
              </button>
            </div>

            {success ? (
              <div className="text-center py-8">
                <CheckCircle size={60} className="text-green-400 mx-auto mb-4" />
                <p className="text-xl font-bold text-white">تم الشحن بنجاح!</p>
                <p className="text-white/60 mt-2">تمت إضافة {topUpAmount} ج.م لمحفظتك</p>
              </div>
            ) : !topUpMethod ? (
              <div className="space-y-3">
                <p className="text-white/60 mb-4">اختر طريقة الشحن</p>
                <button
                  onClick={() => setTopUpMethod('vodafone')}
                  className="w-full flex items-center gap-4 p-4 bg-red-500/10 border border-red-500/20 rounded-xl hover:bg-red-500/20 transition"
                >
                  <div className="w-10 h-10 bg-red-500 rounded-full flex items-center justify-center">
                    <Phone size={20} className="text-white" />
                  </div>
                  <div className="text-right">
                    <p className="text-white font-bold">فودافون كاش</p>
                    <p className="text-white/60 text-sm">شحن برقم الهاتف</p>
                  </div>
                </button>
                <button
                  onClick={() => setTopUpMethod('card')}
                  className="w-full flex items-center gap-4 p-4 bg-blue-500/10 border border-blue-500/20 rounded-xl hover:bg-blue-500/20 transition"
                >
                  <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                    <CreditCard size={20} className="text-white" />
                  </div>
                  <div className="text-right">
                    <p className="text-white font-bold">بطاقة ائتمان</p>
                    <p className="text-white/60 text-sm">Visa / Mastercard</p>
                  </div>
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="text-white/60 text-sm mb-1 block">المبلغ (ج.م)</label>
                  <input
                    type="number"
                    value={topUpAmount}
                    onChange={(e) => setTopUpAmount(e.target.value)}
                    placeholder="أدخل المبلغ"
                    className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/40 focus:outline-none focus:border-[#00d2ff]"
                  />
                  <div className="flex gap-2 mt-2">
                    {[50, 100, 200, 500].map((amt) => (
                      <button key={amt} onClick={() => setTopUpAmount(String(amt))} className="flex-1 py-1.5 text-sm bg-white/10 hover:bg-white/20 text-white/70 rounded-lg transition">
                        {amt}
                      </button>
                    ))}
                  </div>
                </div>

                {topUpMethod === 'vodafone' && (
                  <div>
                    <label className="text-white/60 text-sm mb-1 block">رقم فودافون كاش</label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="01xxxxxxxxx"
                      className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/40 focus:outline-none focus:border-[#00d2ff]"
                    />
                  </div>
                )}

                {topUpMethod === 'card' && (
                  <>
                    <div>
                      <label className="text-white/60 text-sm mb-1 block">رقم البطاقة</label>
                      <input
                        type="text"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value.replace(/\D/g, '').slice(0, 16))}
                        placeholder="xxxx xxxx xxxx xxxx"
                        className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/40 focus:outline-none focus:border-[#00d2ff]"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-white/60 text-sm mb-1 block">تاريخ الانتهاء</label>
                        <input
                          type="text"
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(e.target.value)}
                          placeholder="MM/YY"
                          className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/40 focus:outline-none focus:border-[#00d2ff]"
                        />
                      </div>
                      <div>
                        <label className="text-white/60 text-sm mb-1 block">CVV</label>
                        <input
                          type="text"
                          value={cardCVV}
                          onChange={(e) => setCardCVV(e.target.value.slice(0, 4))}
                          placeholder="xxx"
                          className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/40 focus:outline-none focus:border-[#00d2ff]"
                        />
                      </div>
                    </div>
                  </>
                )}

                <div className="flex gap-3 pt-2">
                  <button onClick={() => setTopUpMethod(null)} className="btn-secondary flex-1">
                    رجوع
                  </button>
                  <button
                    onClick={handleTopUp}
                    disabled={processing || !topUpAmount}
                    className="btn-primary flex-1 flex items-center justify-center gap-2"
                  >
                    {processing ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        جاري المعالجة...
                      </>
                    ) : 'تأكيد الشحن'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </PatientLayout>
  );
};
