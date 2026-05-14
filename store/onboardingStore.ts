/**
 * Onboarding Store - Zustand global state for onboarding flow
 * Manages onboarding progress, steps, and completion state
 */

import { create } from 'zustand';
import { OnboardingState, OnboardingStep } from '../types';
import { ONBOARDING_STEPS } from '../constants/app';

interface OnboardingStore extends OnboardingState {
  setCurrentStep: (step: number) => void;
  setStepCompleted: (stepId: string, completed: boolean) => void;
  setCompleted: (completed: boolean) => void;
  setSkipped: (skipped: boolean) => void;
  resetOnboarding: () => void;
  nextStep: () => void;
  previousStep: () => void;
}

const createInitialSteps = (): OnboardingStep[] => {
  return ONBOARDING_STEPS.map((step) => ({
    id: step.id,
    title: step.title,
    description: step.description,
    completed: false,
  }));
};

export const useOnboardingStore = create<OnboardingStore>((set, get) => ({
  currentStep: 0,
  steps: createInitialSteps(),
  completed: false,
  skipped: false,

  setCurrentStep: (step) => set({ currentStep: step }),

  setStepCompleted: (stepId, completed) => {
    set((state) => ({
      steps: state.steps.map((step) =>
        step.id === stepId ? { ...step, completed } : step
      ),
    }));
  },

  setCompleted: (completed) => set({ completed }),

  setSkipped: (skipped) => set({ skipped }),

  resetOnboarding: () => {
    set({
      currentStep: 0,
      steps: createInitialSteps(),
      completed: false,
      skipped: false,
    });
  },

  nextStep: () => {
    const { currentStep, steps } = get();
    if (currentStep < steps.length - 1) {
      // Mark current step as completed
      const currentStepId = steps[currentStep].id;
      get().setStepCompleted(currentStepId, true);
      set({ currentStep: currentStep + 1 });
    } else {
      // All steps completed
      get().setStepCompleted(steps[currentStep].id, true);
      set({ completed: true });
    }
  },

  previousStep: () => {
    const { currentStep } = get();
    if (currentStep > 0) {
      set({ currentStep: currentStep - 1 });
    }
  },
}));
