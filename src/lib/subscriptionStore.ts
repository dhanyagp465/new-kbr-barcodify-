import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface MealSubscription {
  id: string;
  planName: string;
  daysPerWeek: 3 | 5 | 7;
  durationMonths: 1 | 3 | 6 | 12;
  deliveryTime: string;
  address: string;
  totalPrice: number;
  paymentStatus: 'pending' | 'paid' | 'failed';
  createdAt: string;
}

interface SubscriptionStore {
  activeSubscription: MealSubscription | null;
  history: MealSubscription[];
  setSubscription: (sub: MealSubscription) => void;
  clearActive: () => void;
  addToHistory: (sub: MealSubscription) => void;
}

export const useSubscription = create<SubscriptionStore>()(
  persist(
    (set) => ({
      activeSubscription: null,
      history: [],
      setSubscription: (sub) => set({ activeSubscription: sub }),
      clearActive: () => set({ activeSubscription: null }),
      addToHistory: (sub) => set((state) => ({ history: [sub, ...state.history] })),
    }),
    {
      name: 'meal-subscription-storage',
    }
  )
);
