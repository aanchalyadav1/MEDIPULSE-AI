/**
 * Chatbot Zustand Store
 * Manages AI chatbot state
 */

import { create } from 'zustand';
import { ChatMessage, ChatContext } from '../types';
import { chatbotService } from '../services/chatbotService';

interface ChatbotState {
  messages: ChatMessage[];
  loading: boolean;
  error: string | null;
  isTyping: boolean;
  
  // Actions
  sendMessage: (userId: string, content: string, context?: ChatContext) => Promise<void>;
  clearChat: (userId: string) => Promise<void>;
  getHistory: (userId: string) => Promise<void>;
  setError: (error: string | null) => void;
  setLoading: (loading: boolean) => void;
}

export const useChatbotStore = create<ChatbotState>((set, get) => ({
  messages: [],
  loading: false,
  error: null,
  isTyping: false,

  sendMessage: async (userId: string, content: string, context?: ChatContext) => {
    set({ loading: true, error: null, isTyping: true });
    
    try {
      const response = await chatbotService.sendMessage(userId, content, context);
      set(state => ({
        messages: [...state.messages, response],
        isTyping: false,
      }));
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to send message', isTyping: false });
    } finally {
      set({ loading: false });
    }
  },

  clearChat: async (userId: string) => {
    set({ loading: true, error: null });
    
    try {
      await chatbotService.clearChatHistory(userId);
      set({ messages: [] });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to clear chat' });
    } finally {
      set({ loading: false });
    }
  },

  getHistory: async (userId: string) => {
    set({ loading: true, error: null });
    
    try {
      const history = await chatbotService.getChatHistory(userId);
      set({ messages: history });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to load chat history' });
    } finally {
      set({ loading: false });
    }
  },

  setError: (error: string | null) => set({ error }),
  setLoading: (loading: boolean) => set({ loading }),
}));
