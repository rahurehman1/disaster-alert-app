import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '@/theme/colors';

type Variant = 'gradient' | 'plain';

interface ThemedScreenProps {
  children: React.ReactNode;
  variant?: Variant;
  style?: ViewStyle;
}

export function ThemedScreen({ children, variant = 'plain', style }: ThemedScreenProps) {
  if (variant === 'gradient') {
    return (
      <LinearGradient
        colors={[colors.brand.navy, colors.brand.blue, colors.brand.sky]}
        style={[styles.container, style]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        {children}
      </LinearGradient>
    );
  }

  return <View style={[styles.container, styles.plain, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  plain: {
    backgroundColor: '#F6F7FB',
  },
});
