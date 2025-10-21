import { create } from 'zustand';
import { Transactions } from '@/types';

interface PaymentState {
  balance: number;
  history: Transactions[];
  isLoading: boolean;
  error: string | null;

  setBalance: (amount: number) => void;
  setHistory: (items: Transactions[]) => void;

  addBalance: (amount: number, action: 'add' | 'subtract') => Promise<void>;
  makePayment: (item: Omit<Transactions, 'id'>, productData?: unknown) => Promise<boolean>;
  resetError: () => void;
}

export const usePaymentStore = create<PaymentState>(
  (set, get) => ({
    balance: 0,
    history: [],
    isLoading: false,
    error: null,

    setBalance: (amount) => set({ balance: amount }),
    setHistory: (items) => set({ history: items }),
    resetError: () => set({ error: null }),

    addBalance: async (amount, action = "add") => {
      if (amount <= 0) {
        set({ error: 'Amount must be greater than zero' });
        return;
      }

      try {
        set((state) => ({ balance: state.balance + (action === "add" ? amount : -amount) }));

        const response = await fetch('/api/auth/balance', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          credentials: 'include', // Include cookies in the request
          body: JSON.stringify({ amount, action })
        });

        if (!response.ok) {
          // If server update fails, revert the optimistic update
          set((state) => ({ balance: state.balance - amount }));

          const errorData = await response.json();
          throw new Error(errorData.error || 'Failed to update balance');
        }
      } catch (error) {
        console.error('Failed to update balance:', error);

        set({
          error: error instanceof Error ? error.message : 'Failed to update balance',
          isLoading: false
        });
      }
    },

    makePayment: async (item, productData?: unknown) => {
      const { balance } = get();

      if (balance < item.price) {
        set({ error: 'Insufficient balance for this purchase' });
        return false;
      }

      const paymentId = `${item.name}_${Date.now().toString()}`;
      const newHistoryItem: Transactions = {
        id: paymentId,
        ...item
      };

      try {
        set({ isLoading: true, error: null });

        const response = await fetch('/api/transactions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          credentials: 'include', // Include cookies in the request
          body: JSON.stringify({
            id: paymentId,
            name: item.name,
            price: item.price,
            productData
          })
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Transaction failed');
        }

        const data = await response.json();

        set((state) => ({
          balance: data.balance,
          history: [...state.history, newHistoryItem],
          isLoading: false
        }));

        return true;
      } catch (error) {
        console.error('Failed to process transaction:', error);

        set({
          error: error instanceof Error ? error.message : 'Failed to process payment',
          isLoading: false
        });

        return false;
      }
    }
  })
);