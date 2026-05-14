/**
 * Chatbot Repository Service
 * Manages AI chat sessions and messages
 */

import { ChatSession, ChatMessage } from '../types';
import { sqliteService } from '../database/sqlite';

const generateId = () => `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

export class ChatbotRepository {
  /**
   * Create a new chat session
   */
  async createChatSession(userId: string): Promise<ChatSession> {
    const session: ChatSession = {
      id: generateId(),
      user_id: userId,
      messages: [],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      synced: false,
    };

    await sqliteService.insertChatSession(session);
    return session;
  }

  /**
   * Get chat sessions for a user
   */
  async getChatSessionsForUser(userId: string): Promise<ChatSession[]> {
    return await sqliteService.getChatSessionsForUser(userId);
  }

  /**
   * Get a specific chat session by ID
   */
  async getChatSessionById(sessionId: string): Promise<ChatSession | null> {
    const sessions = await sqliteService.getChatSessionsForUser('');
    return sessions.find(s => s.id === sessionId) || null;
  }

  /**
   * Add a message to a chat session
   */
  async addMessageToSession(sessionId: string, message: ChatMessage): Promise<void> {
    const session = await this.getChatSessionById(sessionId);
    if (!session) {
      throw new Error('Session not found');
    }

    const updatedMessages = [...session.messages, message];
    await sqliteService.updateChatSessionMessages(sessionId, updatedMessages);
  }

  /**
   * Update chat session timestamp
   */
  async updateSessionTimestamp(sessionId: string): Promise<void> {
    const session = await this.getChatSessionById(sessionId);
    if (!session) return;

    session.updated_at = new Date().toISOString();
    await sqliteService.updateChatSessionMessages(sessionId, session.messages);
  }

  /**
   * Delete a chat session
   */
  async deleteChatSession(sessionId: string): Promise<void> {
    // TODO: Implement deletion logic
    console.log(`Deleting chat session ${sessionId}`);
  }

  /**
   * Clear all messages in a session
   */
  async clearSessionMessages(sessionId: string): Promise<void> {
    await sqliteService.updateChatSessionMessages(sessionId, []);
  }
}

export const chatbotRepository = new ChatbotRepository();
