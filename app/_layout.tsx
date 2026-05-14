/**
 * Root layout for Expo Router
 * Configures theme provider and navigation structure with protected routes
 */

import React, { useEffect, useState } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { PaperProvider } from 'react-native-paper';
import { LightTheme } from '../constants/theme';
import { useAuthStore } from '../store';
import { LoadingScreen } from '../components';

/**
 * Protected route component
 * Redirects unauthenticated users to login
 */
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuthStore();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;

    const inAuthGroup = segments[0] === 'auth';
    const inOnboardingGroup = segments[0] === 'onboarding';
    const inPublicGroup = segments[0] === '(auth)';

    if (!user && !inAuthGroup && !inOnboardingGroup && !inPublicGroup && segments[0] !== 'index') {
      // Redirect to login if not authenticated and not on public/onboarding pages
      router.replace('/auth/login');
    } else if (user && inAuthGroup) {
      // Redirect to dashboard if authenticated and trying to access auth
      router.replace('/dashboard/index');
    }
  }, [user, loading, segments, router]);

  if (loading) {
    return <LoadingScreen message="Loading..." />;
  }

  return <>{children}</>;
}

export default function RootLayout() {
  const { initializeAuth, loading } = useAuthStore();
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    const initializeApp = async () => {
      try {
        // Initialize authentication state
        await initializeAuth();
        setIsInitialized(true);
      } catch (error) {
        console.error('Failed to initialize app:', error);
        setIsInitialized(true);
      }
    };

    initializeApp();
  }, [initializeAuth]);

  if (!isInitialized) {
    return <LoadingScreen message="Initializing MediPulse AI..." />;
  }

  return (
    <PaperProvider theme={LightTheme}>
      <ProtectedRoute>
        <Stack
          screenOptions={{
            headerShown: false,
            animation: 'slide_from_right',
          }}
        >
          <Stack.Screen name="index" />
          <Stack.Screen 
            name="auth/login" 
            options={{ 
              presentation: 'modal',
              gestureEnabled: true,
            }}
          />
          <Stack.Screen 
            name="auth/register" 
            options={{ 
              presentation: 'modal',
              gestureEnabled: true,
            }}
          />
          <Stack.Screen 
            name="auth/forgot-password" 
            options={{ 
              presentation: 'modal',
              gestureEnabled: true,
            }}
          />
          <Stack.Screen 
            name="onboarding/role-selection" 
            options={{ 
              gestureEnabled: false,
            }}
          />
          <Stack.Screen 
            name="onboarding/profile-setup" 
            options={{ 
              gestureEnabled: false,
            }}
          />
          <Stack.Screen 
            name="medications/index" 
            options={{
              gestureEnabled: false,
            }}
          />
          <Stack.Screen 
            name="medications/add" 
            options={{
              presentation: 'modal',
              gestureEnabled: true,
            }}
          />
          <Stack.Screen 
            name="medications/edit" 
            options={{
              presentation: 'modal',
              gestureEnabled: true,
            }}
          />
          <Stack.Screen 
            name="medications/details" 
            options={{
              gestureEnabled: true,
            }}
          />
          <Stack.Screen 
            name="dashboard/index" 
            options={{
              gestureEnabled: false,
            }}
          />
          <Stack.Screen 
            name="family/index" 
            options={{
              gestureEnabled: false,
            }}
          />
          <Stack.Screen 
            name="sos/index" 
            options={{
              gestureEnabled: true,
            }}
          />
          <Stack.Screen 
            name="emergency/contacts" 
            options={{
              gestureEnabled: true,
            }}
          />
          <Stack.Screen 
            name="family/dependent/add" 
            options={{
              presentation: 'modal',
              gestureEnabled: true,
            }}
          />
          <Stack.Screen 
            name="family/dependent/[id]" 
            options={{
              gestureEnabled: true,
            }}
          />
          <Stack.Screen 
            name="escalation/timeline" 
            options={{
              gestureEnabled: true,
            }}
          />
          <Stack.Screen 
            name="caregiver/index" 
            options={{
              gestureEnabled: false,
            }}
          />
          <Stack.Screen 
            name="caregiver/assignment/add" 
            options={{
              presentation: 'modal',
              gestureEnabled: true,
            }}
          />
          <Stack.Screen 
            name="ai/ocr/index" 
            options={{
              gestureEnabled: true,
              title: 'Prescription Scanner',
            }}
          />
          <Stack.Screen 
            name="ai/chatbot/index" 
            options={{
              gestureEnabled: true,
              title: 'MediPulse AI',
            }}
          />
          <Stack.Screen 
            name="ai/voice/index" 
            options={{
              gestureEnabled: true,
              title: 'Voice Settings',
            }}
          />
          <Stack.Screen 
            name="ai/insights/index" 
            options={{
              gestureEnabled: true,
              title: 'AI Insights',
            }}
          />
          <Stack.Screen 
            name="analytics/index" 
            options={{
              gestureEnabled: true,
              title: 'Analytics Dashboard',
            }}
          />
          <Stack.Screen 
            name="organization/index" 
            options={{
              gestureEnabled: true,
              title: 'Organization Dashboard',
            }}
          />
          <Stack.Screen 
            name="accessibility/index" 
            options={{
              gestureEnabled: true,
              title: 'Accessibility Settings',
            }}
          />
        </Stack>
      </ProtectedRoute>
    </PaperProvider>
  );
}
