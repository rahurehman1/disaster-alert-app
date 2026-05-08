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
import { Card } from '@/components/Card';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { ArrowLeft, TrendingUp } from 'lucide-react-native';
import { ThemedScreen } from '@/components/ThemedScreen';
import { ThemedHeader } from '@/components/ThemedHeader';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';

export default function AnalyticsScreen() {
  const router = useRouter();
  const [stats, setStats] = useState({
    totalAlerts: 0,
    activeAlerts: 0,
    totalSOS: 0,
    pendingSOS: 0,
    rescuedSOS: 0,
    totalUsers: 0,
    rescueTeams: 0,
    volunteers: 0,
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const res = await apiFetch('/analytics');
      const s = res?.stats;
      setStats({
        totalAlerts: s?.totalAlerts || 0,
        activeAlerts: s?.activeAlerts || 0,
        totalSOS: s?.totalSOS || 0,
        pendingSOS: s?.pendingSOS || 0,
        rescuedSOS: s?.rescuedSOS || 0,
        totalUsers: s?.totalUsers || 0,
        rescueTeams: s?.rescueTeams || 0,
        volunteers: s?.volunteers || 0,
      });
    } catch (error) {
      console.error('Error loading stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadStats();
    setRefreshing(false);
  };

  if (loading) {
    return <LoadingSpinner message="Loading analytics..." />;
  }

  const StatItem = ({ label, value, color }: any) => (
    <Card style={styles.statCard}>
      <View style={styles.statContent}>
        <Text style={styles.statValue}>{value}</Text>
        <Text style={styles.statLabel}>{label}</Text>
      </View>
      <View style={[styles.statAccent, { backgroundColor: color }]} />
    </Card>
  );

  return (
    <ThemedScreen variant="plain" style={styles.container}>
      <ThemedHeader
        leftAccessory={
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <ArrowLeft size={22} color={colors.text.onDark} />
          </TouchableOpacity>
        }
        icon={<TrendingUp size={22} color={colors.text.onDark} />}
        title="Analytics"
        subtitle="Overview of alerts, SOS and users"
      />

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <View style={styles.sectionTitle}>
          <TrendingUp size={20} color="#D32F2F" />
          <Text style={styles.sectionText}>Disaster Alerts</Text>
        </View>
        <View style={styles.grid}>
          <StatItem
            label="Total Alerts"
            value={stats.totalAlerts}
            color={colors.brand.red}
          />
          <StatItem
            label="Active Alerts"
            value={stats.activeAlerts}
            color={colors.brand.amber}
          />
        </View>

        <View style={styles.sectionTitle}>
          <TrendingUp size={20} color={colors.brand.sky} />
          <Text style={styles.sectionText}>SOS Requests</Text>
        </View>
        <View style={styles.grid}>
          <StatItem
            label="Total SOS"
            value={stats.totalSOS}
            color={colors.brand.sky}
          />
          <StatItem
            label="Pending"
            value={stats.pendingSOS}
            color={colors.brand.amber}
          />
          <StatItem
            label="Rescued"
            value={stats.rescuedSOS}
            color={colors.brand.green}
          />
        </View>

        <View style={styles.sectionTitle}>
          <TrendingUp size={20} color={colors.brand.green} />
          <Text style={styles.sectionText}>Users & Teams</Text>
        </View>
        <View style={styles.grid}>
          <StatItem
            label="Total Users"
            value={stats.totalUsers}
            color={colors.brand.green}
          />
          <StatItem
            label="Rescue Teams"
            value={stats.rescueTeams}
            color={colors.brand.sky}
          />
          <StatItem
            label="Volunteers"
            value={stats.volunteers}
            color={colors.brand.blue}
          />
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
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: spacing[16],
    marginTop: spacing[8],
  },
  sectionText: {
    fontSize: typography.size.md,
    fontWeight: typography.weight.bold,
    color: colors.text.primary,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[12],
    marginBottom: spacing[24],
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
    overflow: 'hidden',
  },
  statContent: {
    padding: spacing[16],
  },
  statValue: {
    fontSize: typography.size['3xl'],
    fontWeight: typography.weight.extrabold,
    color: colors.text.primary,
    marginBottom: spacing[4],
  },
  statLabel: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.semibold,
    color: colors.text.secondary,
  },
  statAccent: {
    height: 4,
    marginTop: 12,
  },
});
