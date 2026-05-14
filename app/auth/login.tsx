/**
 * Login Screen - User authentication
 * Provides secure login with form validation
 */

import React, { useState } from 'react';
import { View, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { PaperProvider } from 'react-native-paper';
import { LightTheme, Colors, Spacing, Typography } from '../../constants/theme';
import { useAuthStore } from '../../store';
import { ScreenHeader, PrimaryInput, PrimaryButton, ErrorMessage } from '../../components';
import { isValidEmail } from '../../utils';

export default function LoginScreen() {
  const router = useRouter();
  const { login, loading, error } = useAuthStore();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState('');

  const handleLogin = async () => {
    setLocalError('');
    
    // Validation
    if (!email.trim()) {
      setLocalError('Please enter your email');
      return;
    }
    if (!isValidEmail(email)) {
      setLocalError('Please enter a valid email');
      return;
    }
    if (!password) {
      setLocalError('Please enter your password');
      return;
    }

    try {
      await login(email, password);
      router.replace('/dashboard/index');
    } catch (err) {
      // Error is handled by the store
      console.error('Login error:', err);
    }
  };

  const handleNavigateToRegister = () => {
    router.push('/auth/register');
  };

  const handleForgotPassword = () => {
    router.push('/auth/forgot-password');
  };

  const handleBack = () => {
    router.back();
  };

  return (
    <PaperProvider theme={LightTheme}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <ScreenHeader
            title="Welcome Back"
            subtitle="Sign in to continue"
            showBackButton={true}
            onBackPress={handleBack}
          />

          <View style={styles.form}>
            <PrimaryInput
              label="Email"
              value={email}
              onChangeText={setEmail}
              placeholder="Enter your email"
              keyboardType="email-address"
              autoCapitalize="none"
              icon="email"
            />

            <PrimaryInput
              label="Password"
              value={password}
              onChangeText={setPassword}
              placeholder="Enter your password"
              secureTextEntry={!showPassword}
              icon="lock"
              showPasswordToggle={true}
              onTogglePassword={() => setShowPassword(!showPassword)}
              showPassword={showPassword}
            />

            <ErrorMessage message={localError || error || ''} />

            <PrimaryButton
              title="Forgot Password?"
              onPress={handleForgotPassword}
              mode="text"
              style={styles.forgotButton}
            />

            <PrimaryButton
              title="Sign In"
              onPress={handleLogin}
              loading={loading}
              disabled={loading}
            />

            <View style={styles.registerContainer}>
              <Text style={styles.registerText}>Don't have an account? </Text>
              <PrimaryButton
                title="Sign Up"
                onPress={handleNavigateToRegister}
                mode="text"
                style={styles.registerButton}
              />
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </PaperProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.xl,
  },
  form: {
    marginTop: Spacing.lg,
    gap: Spacing.md,
  },
  forgotButton: {
    alignSelf: 'flex-end',
  },
  registerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.lg,
  },
  registerText: {
    fontSize: Typography.body2,
    color: Colors.textSecondary,
  },
  registerButton: {
    marginLeft: -Spacing.sm,
  },
});
