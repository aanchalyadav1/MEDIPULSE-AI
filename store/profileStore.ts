/**
 * Profile Store - Zustand global state for user profile
 * Manages user profile data, updates, and profile state with Supabase integration
 */

import { create } from 'zustand';
import { Profile, CurrentProfileState } from '../types';
import { profileService } from '../services/supabase';

interface ProfileStore extends CurrentProfileState {
  setProfile: (profile: Profile | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  fetchProfile: (userId: string) => Promise<void>;
  updateProfile: (updates: Partial<Profile>) => Promise<void>;
  createProfile: (profileData: any) => Promise<void>;
}

export const useProfileStore = create<ProfileStore>((set) => ({
  profile: null,
  loading: false,
  error: null,

  setProfile: (profile) => set({ profile }),

  setLoading: (loading) => set({ loading }),

  setError: (error) => set({ error }),

  /**
   * Fetch user profile from Supabase
   */
  fetchProfile: async (userId: string) => {
    set({ loading: true, error: null });
    try {
      const data = await profileService.fetchProfile(userId);
      
      if (data) {
        const profile: Profile = {
          id: data.id,
          user_id: data.user_id,
          date_of_birth: data.date_of_birth,
          phone: data.phone,
          emergency_contact: data.emergency_contact,
          blood_type: data.blood_type,
          allergies: data.allergies,
          chronic_conditions: data.chronic_conditions,
          created_at: data.created_at,
          updated_at: data.updated_at,
        };
        set({ profile, loading: false });
      } else {
        set({ profile: null, loading: false });
      }
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to fetch profile',
        loading: false 
      });
      throw error;
    }
  },

  /**
   * Update user profile in Supabase
   */
  updateProfile: async (updates: Partial<Profile>) => {
    set({ loading: true, error: null });
    try {
      const { profile } = useProfileStore.getState();
      if (!profile) throw new Error('No profile loaded');

      const data = await profileService.updateProfile(profile.user_id, updates);
      
      const updatedProfile: Profile = {
        ...profile,
        ...data,
      };

      set({ profile: updatedProfile, loading: false });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to update profile',
        loading: false 
      });
      throw error;
    }
  },

  /**
   * Create new user profile in Supabase
   */
  createProfile: async (profileData: any) => {
    set({ loading: true, error: null });
    try {
      const data = await profileService.createProfile(profileData);
      
      const profile: Profile = {
        id: data.id,
        user_id: data.user_id,
        date_of_birth: data.date_of_birth,
        phone: data.phone,
        emergency_contact: data.emergency_contact,
        blood_type: data.blood_type,
        allergies: data.allergies,
        chronic_conditions: data.chronic_conditions,
        created_at: data.created_at,
        updated_at: data.updated_at,
      };

      set({ profile, loading: false });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to create profile',
        loading: false 
      });
      throw error;
    }
  },
}));
