/**
 * Register Screen - New user registration
 * Provides secure registration with form validation
 */

import React, { useState } from 'react';
import { View, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { PaperProvider } from 'react-native-paper';
import { LightTheme, Colors, Spacing, Typography } from '../../constants/theme';
import { useAuthStore } from '../../store';
import { authService } from '../../services/supabase';
import { ScreenHeader, PrimaryInput, PrimaryButton, ErrorMessage } from '../../components';
import { isValidEmail, isStrongPassword } from '../../utils';

export default function RegisterScreen() {
  const router = useRouter();
  const { login, loading, error } = useAuthStore();
  
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [localError, setLocalError] = useState('');

  const handleRegister = async () => {
    setLocalError('');
    
    // Validation
    if (!fullName.trim()) {
      setLocalError('Please enter your full name');
      return;
    }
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
    if (!isStrongPassword(password)) {
      setLocalError('Password must be at least 8 characters with uppercase, lowercase, and number');
      return;
    }
    if (password !== confirmPassword) {
      setLocalError('Passwords do not match');
      return;
    }

    try {
      // Register with Supabase
      await authService.signUp(email, password, fullName);
      
      // After successful registration, navigate to onboarding
      router.push('/onboarding/role-selection');
    } catch (err) {
      console.error('Registration error:', err);
    }
  };

  const handleNavigateToLogin = () => {
    router.push('/auth/login');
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
            title="Create Account"
            subtitle="Join MediPulse AI today"
            showBackButton={true}
            onBackPress={handleBack}
          />

          <View style={styles.form}>
            <PrimaryInput
              label="Full Name"
              value={fullName}
              onChangeText={setFullName}
              placeholder="Enter your full name"
              autoCapitalize="words"
              icon="account"
            />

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
              placeholder="Create a password"
              secureTextEntry={!showPassword}
              icon="lock"
              showPasswordToggle={true}
              onTogglePassword={() => setShowPassword(!showPassword)}
              showPassword={showPassword}
            />

            <PrimaryInput
              label="Confirm Password"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              placeholder="Confirm your password"
              secureTextEntry={!showConfirmPassword}
              icon="lock-check"
              showPasswordToggle={true}
              onTogglePassword={() => setShowConfirmPassword(!showConfirmPassword)}
              showPassword={showConfirmPassword}
            />

            <ErrorMessage message={localError || error || ''} />

            <PrimaryButton
              title="Create Account"
              onPress={handleRegister}
              loading={loading}
              disabled={loading}
            />

            <View style={styles.loginContainer}>
              <Text style={styles.loginText}>Already have an account? </Text>
              <PrimaryButton
                title="Sign In"
                onPress={handleNavigateToLogin}
                mode="text"
                style={styles.loginButton}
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
  loginContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.lg,
  },
  loginText: {
    fontSize: Typography.body2,
    color: Colors.textSecondary,
  },
  loginButton: {
    marginLeft: -Spacing.sm,
  },
});
