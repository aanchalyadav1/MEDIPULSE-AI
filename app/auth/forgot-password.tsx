/**
 * Forgot Password Screen
 * Allows users to reset their password via email
 */

import React, { useState } from 'react';
import { View, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { PaperProvider } from 'react-native-paper';
import { LightTheme, Colors, Spacing, Typography } from '../../constants/theme';
import { useAuthStore } from '../../store';
import { ScreenHeader, PrimaryInput, PrimaryButton, ErrorMessage, SuccessMessage } from '../../components';
import { isValidEmail } from '../../utils';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const { resetPassword, loading, error } = useAuthStore();
  
  const [email, setEmail] = useState('');
  const [localError, setLocalError] = useState('');
  const [success, setSuccess] = useState(false);
  const [emailSent, setEmailSent] = useState('');

  const handleResetPassword = async () => {
    setLocalError('');
    setSuccess(false);
    
    // Validation
    if (!email.trim()) {
      setLocalError('Please enter your email');
      return;
    }
    if (!isValidEmail(email)) {
      setLocalError('Please enter a valid email');
      return;
    }

    try {
      await resetPassword(email);
      setSuccess(true);
      setEmailSent(email);
    } catch (err) {
      // Error is handled by the store
      console.error('Password reset error:', err);
    }
  };

  const handleBack = () => {
    router.back();
  };

  const handleBackToLogin = () => {
    router.replace('/auth/login');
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
            title="Reset Password"
            subtitle="Enter your email to receive reset instructions"
            showBackButton={true}
            onBackPress={handleBack}
          />

          <View style={styles.content}>
            {!success ? (
              <>
                <PrimaryInput
                  label="Email"
                  value={email}
                  onChangeText={setEmail}
                  placeholder="Enter your email"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  icon="email"
                />

                <ErrorMessage message={localError || error} />

                <PrimaryButton
                  title="Send Reset Link"
                  onPress={handleResetPassword}
                  loading={loading}
                  disabled={loading}
                />
              </>
            ) : (
              <>
                <SuccessMessage message={`Password reset link sent to ${emailSent || email}`} />
                
                <View style={styles.successContainer}>
                  <Text style={styles.successTitle}>Check your email</Text>
                  <Text style={styles.successText}>
                    We've sent a password reset link to your email address. 
                    Please check your inbox and follow the instructions.
                  </Text>
                </View>

                <PrimaryButton
                  title="Back to Login"
                  onPress={handleBackToLogin}
                  mode="outlined"
                />
              </>
            )}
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
  content: {
    marginTop: Spacing.lg,
    gap: Spacing.md,
  },
  successContainer: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  successTitle: {
    fontSize: Typography.h5,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: Spacing.sm,
  },
  successText: {
    fontSize: Typography.body2,
    color: Colors.textSecondary,
    lineHeight: 24,
  },
});
