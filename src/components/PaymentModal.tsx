import React, { useState } from 'react';
import { CreditCard, Phone, Wallet, CheckCircle, AlertCircle, X } from 'lucide-react';
import { processPayment, PaymentMethod, PaymentResult } from '../services/paymentService';

interface PaymentModalProps {
  amount: number;
  description: string;
  walletBalance?: number;
  onSuccess: (result: PaymentResult & { method: PaymentMethod }) => void;
  onClose: () => void;
}

export const PaymentModal: React.FC<PaymentModalProps> = ({
  amount,
  description,
  walletBalance = 0,
  onSuccess,
  onClose,
}) => {
  const [method, setMethod] = useState<PaymentMethod | null>(null);
  const [phone, setPhone] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCVV, setCardCVV] = useState('');
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState<PaymentResult | null>(null);

  const handlePay = async () => {
    if (!method) return;
    setProcessing(true);
    setResult(null);

    let res: PaymentResult;
    if (method === 'wallet') {
      if (walletBalance < amount) {
        res = { success: false, error: 'رصيد المحفظة غير كافٍ' };
      } else {
        await new Promise((r) => setTimeout(r, 800));
        res = { success: true, transactionId: 'WLT-' + Date.now().toString(36).toUpperCase() };
      }
    } else {
      res = await processPayment({ method, amount, phone, cardNumber, cardExpiry, cardCVV, description });
    }

    setProcessing(false);
    setResult(res);

    if (res.success) {
      setTimeout(() => onSuccess({ ...res, method }), 1500);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="card max-w-md w-full p-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-xl font-bold text-white">الدفع الإلكتروني</h3>
            <p className="text-white/60 text-sm mt-0.5">{description}</p>
          </div>
          <button onClick={onClose}><X className="text-white/60 hover:text-white" /></button>
        </div>

        <div className="bg-white/5 rounded-xl p-4 mb-6 text-center">
          <p className="text-white/60 text-sm">المبلغ المطلوب</p>
          <p className="text-3xl font-bold text-[#00d2ff] mt-1">{amount.toLocaleString('ar-EG')} ج.م</p>
        </div>

        {result ? (
          <div className={`flex flex-col items-center py-6 gap-3 ${result.success ? 'text-green-400' : 'text-red-400'}`}>
            {result.success
              ? <CheckCircle size={56} />
              : <AlertCircle size={56} />}
            <p className="text-lg font-bold text-white">
              {result.success ? 'تم الدفع بنجاح!' : 'فشل الدفع'}
            </p>
            {result.success && result.transactionId && (
              <p className="text-white/60 text-xs">رقم العملية: {result.transactionId}</p>
            )}
            {!result.success && result.error && (
              <p className="text-red-400/80 text-sm text-center">{result.error}</p>
            )}
            {!result.success && (
              <button onClick={() => { setResult(null); setMethod(null); }} className="btn-secondary mt-2">
                حاول مرة أخرى
              </button>
            )}
          </div>
        ) : !method ? (
          <div className="space-y-3">
            <p className="text-white/60 text-sm mb-2">اختر طريقة الدفع</p>

            {walletBalance > 0 && (
              <button
                onClick={() => setMethod('wallet')}
                className="w-full flex items-center gap-4 p-4 bg-[#00d2ff]/10 border border-[#00d2ff]/20 rounded-xl hover:bg-[#00d2ff]/20 transition"
              >
                <div className="w-10 h-10 bg-[#00d2ff]/20 rounded-full flex items-center justify-center">
                  <Wallet size={20} className="text-[#00d2ff]" />
                </div>
                <div className="text-right flex-1">
                  <p className="text-white font-bold">المحفظة</p>
                  <p className="text-white/60 text-sm">رصيدك: {walletBalance.toLocaleString('ar-EG')} ج.م</p>
                </div>
                {walletBalance < amount && (
                  <span className="text-xs text-red-400 bg-red-500/10 px-2 py-1 rounded-full">رصيد غير كافٍ</span>
                )}
              </button>
            )}

            <button
              onClick={() => setMethod('vodafone')}
              className="w-full flex items-center gap-4 p-4 bg-red-500/10 border border-red-500/20 rounded-xl hover:bg-red-500/20 transition"
            >
              <div className="w-10 h-10 bg-red-500 rounded-full flex items-center justify-center">
                <Phone size={20} className="text-white" />
              </div>
              <div className="text-right">
                <p className="text-white font-bold">فودافون كاش</p>
                <p className="text-white/60 text-sm">ادفع برقم هاتفك</p>
              </div>
            </button>

            <button
              onClick={() => setMethod('card')}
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
            {method === 'vodafone' && (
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

            {method === 'card' && (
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

            {method === 'wallet' && (
              <div className="bg-white/5 rounded-xl p-4 text-center">
                <p className="text-white/70">سيتم خصم <span className="text-[#00d2ff] font-bold">{amount} ج.م</span> من محفظتك</p>
                <p className="text-white/40 text-sm mt-1">الرصيد المتبقي: {(walletBalance - amount).toLocaleString('ar-EG')} ج.م</p>
              </div>
            )}

            <div className="flex gap-3 pt-2">
              <button onClick={() => setMethod(null)} className="btn-secondary flex-1">رجوع</button>
              <button
                onClick={handlePay}
                disabled={processing}
                className="btn-primary flex-1 flex items-center justify-center gap-2"
              >
                {processing ? (
                  <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> جاري المعالجة...</>
                ) : 'ادفع الآن'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
