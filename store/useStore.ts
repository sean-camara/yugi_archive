import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User, Skin, CartItem } from '../types';
import { MockApi } from '../services/mockApi';

interface GlobalState {
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  user: User | null;
  login: (user: User) => void;
  logout: () => void;
  cartCount: number;
  refreshCart: (userId: string) => Promise<void>;
}

export const useStore = create<GlobalState>()(
  persist(
    (set, get) => ({
      theme: 'dark',
      toggleTheme: () => set((state) => ({ theme: state.theme === 'dark' ? 'light' : 'dark' })),
      user: null,
      login: (user) => set({ user }),
      logout: () => set({ user: null, cartCount: 0 }),
      cartCount: 0,
      refreshCart: async (userId) => {
        const cartItems = await MockApi.getCart(userId);
        set({ cartCount: cartItems.length });
      }
    }),
    {
      name: 'ya-storage',
      partialize: (state) => ({ theme: state.theme, user: state.user }),
    }
  )
);
