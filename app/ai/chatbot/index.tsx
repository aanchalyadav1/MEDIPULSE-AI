/**
 * AI Chatbot Screen
 * Screen for AI Care Companion chat interface
 */

import React, { useEffect, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { useTheme, IconButton, Appbar } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { ChatInterface } from '../../../components';
import { useChatbotStore } from '../../../store';

export default function AIChatbotScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { messages, clearChat, getHistory } = useChatbotStore();
  const [userId] = useState('user-id-placeholder');

  useEffect(() => {
    loadChatHistory();
  }, []);

  const loadChatHistory = async () => {
    try {
      await getHistory(userId);
    } catch (error) {
      console.error('Failed to load chat history:', error);
    }
  };

  const handleClearChat = async () => {
    try {
      await clearChat(userId);
    } catch (error) {
      console.error('Failed to clear chat:', error);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Appbar.Header>
        <Appbar.BackAction onPress={() => router.back()} />
        <Appbar.Content title="MediPulse AI" subtitle="Your Care Companion" />
        {messages.length > 0 && (
          <Appbar.Action icon="delete-sweep" onPress={handleClearChat} />
        )}
      </Appbar.Header>

      <ChatInterface userId={userId} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
