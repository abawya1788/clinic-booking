export type PaymentMethod = 'vodafone' | 'card' | 'wallet';

export interface PaymentRequest {
  method: PaymentMethod;
  amount: number;
  phone?: string;
  cardNumber?: string;
  cardExpiry?: string;
  cardCVV?: string;
  description?: string;
}

export interface PaymentResult {
  success: boolean;
  transactionId?: string;
  error?: string;
}

const generateTransactionId = () =>
  'TXN-' + Math.random().toString(36).toUpperCase().substr(2, 8) + '-' + Date.now().toString(36).toUpperCase();

export const processPayment = async (req: PaymentRequest): Promise<PaymentResult> => {
  await new Promise((r) => setTimeout(r, 1500 + Math.random() * 1000));

  if (req.method === 'vodafone') {
    if (!req.phone || req.phone.length < 11) {
      return { success: false, error: 'رقم الهاتف غير صحيح' };
    }
    const failChance = Math.random();
    if (failChance < 0.1) {
      return { success: false, error: 'رصيد فودافون كاش غير كافٍ' };
    }
  }

  if (req.method === 'card') {
    if (!req.cardNumber || req.cardNumber.length < 16) {
      return { success: false, error: 'رقم البطاقة غير صحيح' };
    }
    if (!req.cardExpiry || !req.cardCVV) {
      return { success: false, error: 'بيانات البطاقة غير مكتملة' };
    }
    const failChance = Math.random();
    if (failChance < 0.05) {
      return { success: false, error: 'البطاقة مرفوضة. تواصل مع البنك.' };
    }
  }

  return { success: true, transactionId: generateTransactionId() };
};
