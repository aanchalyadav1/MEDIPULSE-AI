/**
 * Auth Store - Zustand global state for authentication
 * Manages user session, login, logout, and auth state with Supabase integration
 */

import { create } from 'zustand';
import { User, Session, AuthState } from '../types';
import { authService } from '../services/supabase';

interface AuthStore extends AuthState {
  setUser: (user: User | null) => void;
  setSession: (session: Session | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<void>;
  initializeAuth: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
}

export const useAuthStore = create<AuthStore>((set, get) => ({
  user: null,
  session: null,
  loading: false,
  error: null,

  setUser: (user) => set({ user }),

  setSession: (session) => set({ session }),

  setLoading: (loading) => set({ loading }),

  setError: (error) => set({ error }),

  /**
   * Initialize authentication state
   * Check for existing session on app startup
   */
  initializeAuth: async () => {
    set({ loading: true, error: null });
    try {
      const session = await authService.getSession();
      
      if (session?.user) {
        const user: User = {
          id: session.user.id,
          email: session.user.email || '',
          full_name: session.user.user_metadata?.full_name || '',
          avatar_url: session.user.user_metadata?.avatar_url || null,
          created_at: session.user.created_at,
          updated_at: session.user.updated_at,
        };

        const sessionData: Session = {
          access_token: session.access_token,
          refresh_token: session.refresh_token,
          expires_at: session.expires_at || 0,
          user,
        };

        set({ user, session: sessionData, loading: false });
      } else {
        set({ user: null, session: null, loading: false });
      }
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to initialize auth',
        loading: false 
      });
    }
  },

  /**
   * Login with email and password
   */
  login: async (email: string, password: string) => {
    set({ loading: true, error: null });
    try {
      const data = await authService.signIn(email, password);
      
      if (data.user && data.session) {
        const user: User = {
          id: data.user.id,
          email: data.user.email || '',
          full_name: data.user.user_metadata?.full_name || '',
          avatar_url: data.user.user_metadata?.avatar_url || null,
          created_at: data.user.created_at,
          updated_at: data.user.updated_at,
        };

        const sessionData: Session = {
          access_token: data.session.access_token,
          refresh_token: data.session.refresh_token,
          expires_at: data.session.expires_at || 0,
          user,
        };

        set({ user, session: sessionData, loading: false });
      } else {
        throw new Error('Login failed');
      }
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Login failed',
        loading: false 
      });
      throw error;
    }
  },

  /**
   * Logout current user
   */
  logout: async () => {
    set({ loading: true });
    try {
      await authService.signOut();
      set({ user: null, session: null, loading: false, error: null });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Logout failed',
        loading: false 
      });
      throw error;
    }
  },

  /**
   * Refresh current session
   */
  refreshSession: async () => {
    const { session } = get();
    if (!session) return;

    set({ loading: true });
    try {
      const newSession = await authService.getSession();
      
      if (newSession?.user) {
        const user: User = {
          id: newSession.user.id,
          email: newSession.user.email || '',
          full_name: newSession.user.user_metadata?.full_name || '',
          avatar_url: newSession.user.user_metadata?.avatar_url || null,
          created_at: newSession.user.created_at,
          updated_at: newSession.user.updated_at,
        };

        const updatedSession: Session = {
          access_token: newSession.access_token,
          refresh_token: newSession.refresh_token,
          expires_at: newSession.expires_at || 0,
          user,
        };

        set({ user, session: updatedSession, loading: false });
      } else {
        set({ user: null, session: null, loading: false });
      }
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Session refresh failed',
        loading: false 
      });
      throw error;
    }
  },

  /**
   * Reset password for email
   */
  resetPassword: async (email: string) => {
    set({ loading: true, error: null });
    try {
      await authService.resetPassword(email);
      set({ loading: false });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Password reset failed',
        loading: false 
      });
      throw error;
    }
  },
}));
