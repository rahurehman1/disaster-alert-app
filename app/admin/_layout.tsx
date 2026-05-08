import { Stack } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import { View, Text } from 'react-native';
import { ThemedScreen } from '@/components/ThemedScreen';
import { ThemedHeader } from '@/components/ThemedHeader';
import { Shield } from 'lucide-react-native';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';

export default function AdminLayout() {
  const { profile } = useAuth();

  if (!['admin', 'rescue_team'].includes(profile?.role || '')) {
    return (
      <ThemedScreen variant="plain" style={{ flex: 1 }}>
        <ThemedHeader
          icon={<Shield size={22} color={colors.text.onDark} />}
          title="Admin"
          subtitle="Unauthorized"
        />
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: spacing[24] }}>
          <Text style={{ fontSize: typography.size.lg, fontWeight: typography.weight.bold, color: colors.text.primary, marginBottom: spacing[8], textAlign: 'center' }}>
            Unauthorized access
          </Text>
          <Text style={{ fontSize: typography.size.sm, color: colors.text.secondary, textAlign: 'center', lineHeight: 20 }}>
            Please sign in with an Admin account to access this area.
          </Text>
        </View>
      </ThemedScreen>
    );
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="alerts" />
      <Stack.Screen name="create-alert" />
      <Stack.Screen name="teams" />
      <Stack.Screen name="analytics" />
    </Stack>
  );
}
