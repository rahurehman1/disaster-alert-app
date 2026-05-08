import React, { useMemo, useRef } from 'react';
import {
  Pressable,
  Text,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
  Animated,
  Platform,
} from 'react-native';
import { colors } from '@/theme/colors';

interface ButtonProps {
  onPress: () => void;
  title: string;
  variant?: 'primary' | 'secondary' | 'danger' | 'success';
  size?: 'small' | 'medium' | 'large';
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export function Button({
  onPress,
  title,
  variant = 'primary',
  size = 'medium',
  loading = false,
  disabled = false,
  style,
  textStyle,
}: ButtonProps) {
  const scale = useRef(new Animated.Value(1)).current;
  const [isHover, setIsHover] = React.useState(false);

  const animatedStyle = useMemo(
    () => ({
      transform: [{ scale }],
    }),
    [disabled, isHover, loading, scale]
  );

  const pressIn = () => {
    if (disabled || loading) return;
    Animated.spring(scale, { toValue: 0.98, useNativeDriver: true, speed: 40, bounciness: 6 }).start();
  };

  const pressOut = () => {
    Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 40, bounciness: 6 }).start();
  };

  const buttonStyle: any = [
    styles.button,
    styles[variant],
    styles[`${size}Button` as keyof typeof styles],
    disabled && styles.disabled,
    style,
  ];

  const textStyles: any = [
    styles.text,
    styles[`${size}Text` as keyof typeof styles],
    textStyle,
  ];

  const hoverStyle: any =
    Platform.OS === 'web' && isHover && !(disabled || loading)
      ? { opacity: 0.95 }
      : null;

  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        style={[buttonStyle, hoverStyle]}
        onPress={onPress}
        disabled={disabled || loading}
        onPressIn={pressIn}
        onPressOut={pressOut}
        onHoverIn={Platform.OS === 'web' ? () => setIsHover(true) : undefined}
        onHoverOut={Platform.OS === 'web' ? () => setIsHover(false) : undefined}
      >
      {loading ? (
        <ActivityIndicator color="#fff" />
      ) : (
        <Text style={textStyles}>{title}</Text>
      )}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  primary: {
    backgroundColor: colors.brand.amber,
  },
  secondary: {
    backgroundColor: colors.brand.sky,
  },
  danger: {
    backgroundColor: colors.brand.sky,
  },
  success: {
    backgroundColor: colors.brand.green,
  },
  disabled: {
    opacity: 0.5,
  },
  smallButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  mediumButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
  },
  largeButton: {
    paddingVertical: 16,
    paddingHorizontal: 32,
  },
  text: {
    color: '#fff',
    fontWeight: '600',
  },
  smallText: {
    fontSize: 14,
  },
  mediumText: {
    fontSize: 16,
  },
  largeText: {
    fontSize: 18,
  },
});
