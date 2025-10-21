import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { AuthUser } from '@/types';

interface SessionState {
  user: AuthUser | null;
  login: (user: AuthUser) => void;
  logout: () => Promise<void>;
}

export const useSessionStore = create<SessionState>()(
  persist(
    (set) => ({
      user: null,
      login: (user) => set({ user }),
      logout: async () => {
        try {
          const response = await fetch('/api/auth/logout', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            credentials: 'include', // Include cookies in the request
          });
          
          if (!response.ok) {
            console.error('Failed to logout on server:', await response.text());
          }
        } catch (error) {
          console.error('Error during logout:', error);
        } finally {          
          localStorage.removeItem('user-session-storage');
          localStorage.removeItem('basket-storage');
        }
      },
    }),
    {
      name: 'user-session-storage',
    }
  )
);