import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Card } from '@/components/Card';
import { ThemedScreen } from '@/components/ThemedScreen';
import { ThemedHeader } from '@/components/ThemedHeader';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import {
  AlertTriangle,
  Users,
  BarChart3,
  Plus,
  List,
} from 'lucide-react-native';

export default function AdminDashboard() {
  const router = useRouter();

  const menuItems = [
    {
      icon: Plus,
      title: 'Create Alert',
      description: 'Issue new disaster alert',
      color: colors.brand.amber,
      onPress: () => router.push('/admin/create-alert'),
    },
    {
      icon: List,
      title: 'Manage Alerts',
      description: 'View and edit alerts',
      color: colors.brand.red,
      onPress: () => router.push('/admin/alerts'),
    },
    {
      icon: Users,
      title: 'Manage Teams',
      description: 'Manage rescue teams',
      color: colors.brand.sky,
      onPress: () => router.push('/admin/teams'),
    },
    {
      icon: BarChart3,
      title: 'Analytics',
      description: 'View statistics',
      color: colors.brand.green,
      onPress: () => router.push('/admin/analytics'),
    },
  ];

  return (
    <ThemedScreen variant="plain" style={styles.container}>
      <ThemedHeader
        icon={<AlertTriangle size={22} color={colors.text.onDark} />}
        title="Admin Control"
        subtitle="Manage disaster response"
      />

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.menuGrid}>
          {menuItems.map((item, index) => (
            <TouchableOpacity
              key={index}
              onPress={item.onPress}
              style={styles.menuItemWrapper}
            >
              <Card style={styles.menuItem}>
                <View
                  style={[
                    styles.iconContainer,
                    { backgroundColor: item.color },
                  ]}
                >
                  <item.icon size={32} color="#fff" />
                </View>
                <Text style={styles.menuTitle}>{item.title}</Text>
                <Text style={styles.menuDescription}>
                  {item.description}
                </Text>
              </Card>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </ThemedScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F6F7FB',
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing[20],
    paddingTop: spacing[16],
  },
  menuGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[12],
  },
  menuItemWrapper: {
    width: '48%',
  },
  menuItem: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  menuTitle: {
    fontSize: typography.size.md,
    fontWeight: typography.weight.bold,
    color: colors.text.primary,
    marginBottom: spacing[4],
    textAlign: 'center',
  },
  menuDescription: {
    fontSize: typography.size.xs,
    color: colors.text.secondary,
    textAlign: 'center',
  },
});
