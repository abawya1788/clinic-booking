import { useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';

export const useWallet = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getWalletBalance = useCallback(async (walletId: string) => {
    setLoading(true);
    setError(null);

    try {
      const { data, error: fetchError } = await supabase
        .from('wallets')
        .select('balance')
        .eq('id', walletId)
        .single();

      if (fetchError) throw fetchError;

      return { success: true, balance: data?.balance || 0 };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'خطأ في جلب رصيد المحفظة';
      setError(message);
      return { success: false, error: message, balance: 0 };
    } finally {
      setLoading(false);
    }
  }, []);

  const createDepositRequest = useCallback(
    async (walletId: string, amount: number, externalAccount: string, receiptImage?: string) => {
      setLoading(true);
      setError(null);

      try {
        const { data, error: insertError } = await supabase
          .from('wallet_deposit_requests')
          .insert({
            wallet_id: walletId,
            amount,
            external_account: externalAccount,
            receipt_image: receiptImage || null,
            status: 'pending',
          })
          .select()
          .single();

        if (insertError) throw insertError;

        return { success: true, depositRequest: data };
      } catch (err) {
        const message = err instanceof Error ? err.message : 'خطأ في إنشاء طلب الإيداع';
        setError(message);
        return { success: false, error: message };
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const getWalletTransactions = useCallback(async (walletId: string, limit = 10) => {
    setLoading(true);
    setError(null);

    try {
      const { data, error: fetchError } = await supabase
        .from('wallet_transactions')
        .select('*')
        .eq('wallet_id', walletId)
        .order('created_at', { ascending: false })
        .limit(limit);

      if (fetchError) throw fetchError;

      return { success: true, transactions: data || [] };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'خطأ في جلب المعاملات';
      setError(message);
      return { success: false, error: message, transactions: [] };
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    error,
    getWalletBalance,
    createDepositRequest,
    getWalletTransactions,
  };
};
