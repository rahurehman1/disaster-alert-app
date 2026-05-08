import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { apiFetch } from '@/lib/api';
import { Profile } from '@/types/database';
import { Card } from '@/components/Card';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { ArrowLeft, Shield, Users, Phone, Mail, Calendar } from 'lucide-react-native';
import { ThemedScreen } from '@/components/ThemedScreen';
import { ThemedHeader } from '@/components/ThemedHeader';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';

export default function TeamsScreen() {
  const router = useRouter();
  const [teams, setTeams] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadTeams();
  }, []);

  const loadTeams = async () => {
    try {
      const res = await apiFetch('/users/teams');
      const mapped = (res?.data || []).map((u: any) => ({
        id: u.id,
        email: u.email,
        full_name: u.fullName,
        phone_number: u.phoneNumber,
        role: u.role,
        avatar_url: u.avatarUrl,
        created_at: u.created_at,
        updated_at: u.updated_at,
      }));
      setTeams(mapped as Profile[]);
    } catch (error) {
      console.error('Error loading teams:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadTeams();
    setRefreshing(false);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <LoadingSpinner message="Loading rescue teams..." />
      </View>
    );
  }

  return (
    <ThemedScreen variant="plain" style={styles.container}>
      <ThemedHeader
        leftAccessory={
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <ArrowLeft size={22} color={colors.text.onDark} />
          </TouchableOpacity>
        }
        icon={<Users size={22} color={colors.text.onDark} />}
        title="Rescue Teams"
        subtitle="Registered teams & availability"
      />

      <View style={styles.statsRow}>
        <Card style={styles.statCard}>
          <Text style={styles.statValue}>{teams.length}</Text>
          <Text style={styles.statName}>Active Teams</Text>
        </Card>
        <Card style={styles.statCard}>
          <Text style={styles.statValue}>24/7</Text>
          <Text style={styles.statName}>Available</Text>
        </Card>
        <Card style={styles.statCard}>
          <Text style={styles.statValue}>100%</Text>
          <Text style={styles.statName}>Verified</Text>
        </Card>
      </View>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl 
            refreshing={refreshing} 
            onRefresh={onRefresh}
            tintColor={colors.brand.sky}
            colors={[colors.brand.sky]}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {teams.length === 0 ? (
          <Card style={styles.emptyCard}>
            <View style={styles.emptyIcon}>
              <Users size={44} color={colors.text.muted} />
            </View>
            <Text style={styles.emptyTitle}>No Rescue Teams</Text>
            <Text style={styles.emptyDescription}>There are currently no rescue teams registered in the system</Text>
          </Card>
        ) : (
          teams.map((team) => (
            <Card key={team.id} style={styles.teamCard}>
              {/* Team Header */}
              <View style={styles.teamHeader}>
                <View style={styles.avatarContainer}>
                  <Shield size={22} color={colors.brand.amber} />
                </View>
                <View style={styles.teamInfo}>
                  <Text style={styles.teamName}>{team.full_name || 'Unnamed Team'}</Text>
                  <Text style={styles.teamRole}>Rescue Team</Text>
                </View>
              </View>

              {/* Contact Information */}
              <View style={styles.contactInfo}>
                <View style={styles.contactItem}>
                  <Mail size={16} color={colors.text.muted} />
                  <Text style={styles.contactText}>{team.email}</Text>
                </View>
                
                {team.phone_number && (
                  <View style={styles.contactItem}>
                    <Phone size={16} color={colors.text.muted} />
                    <Text style={styles.contactText}>{team.phone_number}</Text>
                  </View>
                )}
                
                <View style={styles.contactItem}>
                  <Calendar size={16} color={colors.text.muted} />
                  <Text style={styles.contactText}>
                    Joined {new Date(team.created_at).toLocaleDateString()}
                  </Text>
                </View>
              </View>

              {/* Status Badge */}
              <View style={styles.statusBadge}>
                <View style={styles.statusDot} />
                <Text style={styles.statusText}>Active & Available</Text>
              </View>
            </Card>
          ))
        )}
      </ScrollView>
    </ThemedScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F6F7FB',
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#F6F7FB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing[12],
    paddingHorizontal: spacing[20],
    paddingTop: spacing[16],
    paddingBottom: spacing[8],
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing[16],
  },
  statValue: {
    fontSize: typography.size.xl,
    fontWeight: typography.weight.extrabold,
    color: colors.text.primary,
  },
  statName: {
    marginTop: spacing[6],
    fontSize: typography.size.xs,
    fontWeight: typography.weight.semibold,
    color: colors.text.muted,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing[20],
    paddingTop: spacing[12],
    paddingBottom: spacing[40],
  },
  emptyCard: { alignItems: 'center', paddingVertical: spacing[32] },
  emptyIcon: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing[16],
  },
  emptyTitle: {
    fontSize: typography.size.xl,
    fontWeight: typography.weight.bold,
    color: colors.text.primary,
    marginBottom: spacing[8],
    textAlign: 'center',
  },
  emptyDescription: {
    fontSize: typography.size.sm,
    color: colors.text.secondary,
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: spacing[20],
  },
  teamCard: {
    marginBottom: spacing[16],
  },
  teamHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  avatarContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(245, 158, 11, 0.18)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
    borderWidth: 2,
    borderColor: 'rgba(245, 158, 11, 0.25)',
  },
  teamInfo: {
    flex: 1,
  },
  teamName: {
    fontSize: typography.size.lg,
    fontWeight: typography.weight.bold,
    color: colors.text.primary,
    marginBottom: 4,
  },
  teamRole: {
    fontSize: 12,
    color: colors.brand.amber,
    fontWeight: typography.weight.semibold,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  contactInfo: {
    marginBottom: 16,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  contactText: {
    fontSize: typography.size.sm,
    color: colors.text.secondary,
    marginLeft: 12,
    fontWeight: typography.weight.medium,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#10B981',
    marginRight: 6,
  },
  statusText: {
    fontSize: 12,
    color: colors.brand.green,
    fontWeight: '600',
  },
});