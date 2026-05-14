/**
 * SOSButton Component
 * Emergency SOS button with long-press activation
 */

import React, { useState } from 'react';
import { View, StyleSheet, Vibration, Alert, Platform } from 'react-native';
import { IconButton, useTheme } from 'react-native-paper';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withRepeat,
  withSequence,
} from 'react-native-reanimated';

interface SOSButtonProps {
  onPress?: () => void;
  onLongPress?: () => void;
  size?: number;
  disabled?: boolean;
}

const AnimatedIconButton = Animated.createAnimatedComponent(IconButton);

export const SOSButton: React.FC<SOSButtonProps> = ({
  onPress,
  onLongPress,
  size = 64,
  disabled = false,
}) => {
  const theme = useTheme();
  const [isPressed, setIsPressed] = useState(false);
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    setIsPressed(true);
    scale.value = withSequence(
      withSpring(0.9, { damping: 15 }),
      withRepeat(withSpring(1.1, { damping: 10 }), 3, true)
    );
    Vibration.vibrate(50);
  };

  const handlePressOut = () => {
    setIsPressed(false);
    scale.value = withSpring(1);
  };

  const handleLongPress = () => {
    setIsPressed(false);
    scale.value = withSpring(1);
    Vibration.vibrate([0, 100, 50, 100]);
    
    Alert.alert(
      'Emergency SOS',
      'Are you sure you want to trigger an emergency SOS alert?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Trigger SOS',
          style: 'destructive',
          onPress: onLongPress,
        },
      ]
    );
  };

  return (
    <View style={[styles.container, { width: size + 32, height: size + 32 }]}>
      <AnimatedIconButton
        icon="alert-octagon"
        size={size}
        iconColor="#fff"
        containerColor={isPressed ? '#d32f2f' : theme.colors.error}
        style={[styles.button, animatedStyle]}
        onPress={onPress}
        onLongPress={handleLongPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  button: {
    ...Platform.select({
      web: {
        boxShadow: '0px 4px 8px rgba(0, 0, 0, 0.3)',
      },
      default: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8,
      },
    }),
  },
});
