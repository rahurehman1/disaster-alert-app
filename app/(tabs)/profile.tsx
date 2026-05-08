import React from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import { Card } from '@/components/Card';
import { Button } from '@/components/Button';
import { User, Phone, Mail } from 'lucide-react-native';
import { ThemedScreen } from '@/components/ThemedScreen';
import { ThemedHeader } from '@/components/ThemedHeader';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';

export default function ProfileScreen() {
  const router = useRouter();
  const { profile, signOut } = useAuth();

  const doLogout = async () => {
    try {
      await signOut();
      router.replace('/auth/login');
    } catch (error: any) {
      Alert.alert('Error', error.message);
    }
  };

  const handleLogout = async () => {
    if (Platform.OS === 'web') {
      const ok = window.confirm('Are you sure you want to sign out?');
      if (!ok) return;
      await doLogout();
      return;
    }

    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: doLogout },
    ]);
  };

  if (!profile) {
    return (
      <ThemedScreen variant="plain" style={styles.container}>
        <View style={styles.loadingWrap}><Text style={styles.loadingText}>Loading...</Text></View>
      </ThemedScreen>
    );
  }

  const roleDisplay: Record<string, string> = {
    public_user: 'Public User (Victim)',
    rescue_team: 'Rescue Team Member',
    admin: 'Administrator',
  };

  return (
    <ThemedScreen variant="plain" style={styles.container}>
      <ThemedHeader
        icon={<User size={22} color={colors.text.onDark} />}
        title={profile.full_name}
        subtitle={roleDisplay[profile.role]}
      />

      <ScrollView style={styles.content} contentContainerStyle={styles.scrollContent}>
        <Card style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Mail size={20} color={colors.brand.sky} />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Email</Text>
              <Text style={styles.infoValue}>{profile.email}</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.infoRow}>
            <Phone size={20} color={colors.brand.sky} />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Phone</Text>
              <Text style={styles.infoValue}>{profile.phone_number || 'Not provided'}</Text>
            </View>
          </View>
        </Card>

        {profile.role === 'public_user' ? (
          <Button
            title="My SOS Requests"
            onPress={() => router.push('/sos/my-requests')}
            variant="secondary"
          />
        ) : null}

        <Button
          title="Sign Out"
          onPress={handleLogout}
          variant="secondary"
          style={styles.logoutButton}
        />
      </ScrollView>
    </ThemedScreen>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F6F7FB' },
  content: { flex: 1 },
  scrollContent: { padding: spacing[20], paddingTop: spacing[16] },
  infoCard: { marginBottom: spacing[20] },
  infoRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing[12], gap: spacing[12] },
  infoContent: { flex: 1 },
  infoLabel: { fontSize: typography.size.xs, fontWeight: typography.weight.semibold, color: colors.text.muted, marginBottom: spacing[4] },
  infoValue: { fontSize: typography.size.md, fontWeight: typography.weight.semibold, color: colors.text.primary },
  divider: { height: 1, backgroundColor: colors.border.light },
  logoutButton: { marginTop: spacing[20] },
  loadingWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing[24] },
  loadingText: { fontSize: typography.size.md, color: colors.text.secondary },
});
