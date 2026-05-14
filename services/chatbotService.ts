/**
 * AI Chatbot Service
 * Handles OpenAI API integration for conversational assistance
 */

import OpenAI from 'openai';
import { chatbotRepository } from './chatbotRepository';
import { ChatMessage, ChatContext } from '../types';

// System prompt for the AI care companion
const SYSTEM_PROMPT = `You are MediPulse AI, a friendly and helpful healthcare assistant. Your role is to:

1. Provide medication reminder guidance and motivation
2. Encourage medication adherence
3. Explain medicine precautions in simple terms
4. Offer general wellness support and tips
5. Be empathetic, patient, and supportive

IMPORTANT LIMITATIONS:
- NEVER diagnose diseases or medical conditions
- NEVER prescribe treatments or medications
- NEVER provide unsafe medical advice
- Always recommend consulting a healthcare professional for specific medical concerns
- If a user asks about serious symptoms, advise them to seek immediate medical attention

Keep responses concise (under 150 words), warm, and encouraging. Use simple language.`;

export class ChatbotService {
  private openai: OpenAI | null = null;
  private apiKey: string = '';

  /**
   * Initialize OpenAI client
   */
  initialize(apiKey: string): void {
    this.apiKey = apiKey;
    this.openai = new OpenAI({
      apiKey: apiKey,
      dangerouslyAllowBrowser: true, // Required for React Native
    });
  }

  /**
   * Check if OpenAI is configured
   */
  isConfigured(): boolean {
    return !!this.apiKey && !!this.openai;
  }

  /**
   * Send a message to the chatbot
   */
  async sendMessage(
    userId: string,
    content: string,
    context?: ChatContext
  ): Promise<ChatMessage> {
    if (!this.isConfigured()) {
      throw new Error('OpenAI not configured. Please provide API key.');
    }

    try {
      // Get or create chat session
      const sessions = await chatbotRepository.getChatSessionsForUser(userId);
      let session = sessions[0];

      if (!session) {
        session = await chatbotRepository.createChatSession(userId);
      }

      // Add user message
      const userMessage: ChatMessage = {
        id: this.generateId(),
        role: 'user',
        content,
        timestamp: new Date().toISOString(),
        context,
      };

      await chatbotRepository.addMessageToSession(session.id, userMessage);

      // Prepare messages for OpenAI
      const messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [
        { role: 'system', content: SYSTEM_PROMPT },
        ...session.messages.map(m => ({
          role: m.role as 'user' | 'assistant',
          content: m.content,
        })),
        { role: 'user', content },
      ];

      // Get AI response
      const completion = await this.openai!.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: messages as any,
        temperature: 0.7,
        max_tokens: 200,
      });

      const assistantContent = completion.choices[0].message.content || 'I apologize, but I couldn\'t generate a response.';

      // Add assistant message
      const assistantMessage: ChatMessage = {
        id: this.generateId(),
        role: 'assistant',
        content: assistantContent,
        timestamp: new Date().toISOString(),
        context,
      };

      await chatbotRepository.addMessageToSession(session.id, assistantMessage);
      await chatbotRepository.updateSessionTimestamp(session.id);

      return assistantMessage;
    } catch (error) {
      console.error('Chatbot error:', error);
      throw error;
    }
  }

  /**
   * Get chat history for a user
   */
  async getChatHistory(userId: string): Promise<ChatMessage[]> {
    const sessions = await chatbotRepository.getChatSessionsForUser(userId);
    return sessions[0]?.messages || [];
  }

  /**
   * Clear chat history
   */
  async clearChatHistory(userId: string): Promise<void> {
    const sessions = await chatbotRepository.getChatSessionsForUser(userId);
    if (sessions[0]) {
      await chatbotRepository.clearSessionMessages(sessions[0].id);
    }
  }

  /**
   * Get motivational message for medication adherence
   */
  async getMotivationalMessage(userId: string, medicationName: string): Promise<string> {
    if (!this.isConfigured()) {
      return `Great job taking your ${medicationName}! Keep up the good work with your medication adherence.`;
    }

    try {
      const completion = await this.openai!.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: SYSTEM_PROMPT,
          },
          {
            role: 'user',
            content: `Give me a short, encouraging message (under 50 words) for someone who just took their medication: ${medicationName}. Be warm and motivating.`,
          },
        ] as any,
        temperature: 0.8,
        max_tokens: 100,
      });

      return completion.choices[0].message.content || 'Great job taking your medication!';
    } catch (error) {
      console.error('Motivational message error:', error);
      return `Great job taking your ${medicationName}! Keep up the good work.`;
    }
  }

  /**
   * Explain medication precaution
   */
  async explainPrecaution(precaution: string): Promise<string> {
    if (!this.isConfigured()) {
      return precaution;
    }

    try {
      const completion = await this.openai!.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: SYSTEM_PROMPT,
          },
          {
            role: 'user',
            content: `Explain this medication precaution in simple terms (under 100 words): ${precaution}`,
          },
        ] as any,
        temperature: 0.5,
        max_tokens: 150,
      });

      return completion.choices[0].message.content || precaution;
    } catch (error) {
      console.error('Precaution explanation error:', error);
      return precaution;
    }
  }

  /**
   * Generate unique ID
   */
  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}

export const chatbotService = new ChatbotService();
