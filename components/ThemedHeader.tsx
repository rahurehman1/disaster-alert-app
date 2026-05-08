import React from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { radius } from '@/theme/radius';
import { typography } from '@/theme/typography';

interface ThemedHeaderProps {
  leftAccessory?: React.ReactNode;
  icon?: React.ReactNode;
  title: string;
  subtitle?: string;
  rightAccessory?: React.ReactNode;
  style?: ViewStyle;
}

export function ThemedHeader({ leftAccessory, icon, title, subtitle, rightAccessory, style }: ThemedHeaderProps) {
  return (
    <LinearGradient
      colors={[colors.brand.navy, colors.brand.blue, colors.brand.sky]}
      style={[styles.header, style]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
    >
      <View style={styles.row}>
        <View style={styles.left}>
          {icon ? <View style={styles.iconWrap}>{icon}</View> : null}
          {leftAccessory ? <View style={styles.accessory}>{leftAccessory}</View> : null}
        </View>

        <View style={styles.textWrap}>
          <Text style={styles.title}>{title}</Text>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        </View>

        {rightAccessory ? <View style={styles.right}>{rightAccessory}</View> : <View style={styles.right} />}
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingTop: spacing[60],
    paddingBottom: spacing[20],
    paddingHorizontal: spacing[20],
    borderBottomLeftRadius: radius[24],
    borderBottomRightRadius: radius[24],
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[12],
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[10],
  },
  right: {
    minWidth: 24,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  accessory: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.border.subtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textWrap: {
    flex: 1,
  },
  title: {
    fontSize: typography.size.xl,
    fontWeight: typography.weight.extrabold,
    color: colors.text.onDark,
  },
  subtitle: {
    marginTop: spacing[4],
    fontSize: typography.size.sm,
    fontWeight: typography.weight.medium,
    color: 'rgba(255,255,255,0.85)',
  },
});
