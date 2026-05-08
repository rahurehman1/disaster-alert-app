import React, { useEffect, useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  RefreshControl, 
  Alert, 
  TouchableOpacity,
  Switch,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import { apiFetch } from '@/lib/api';
import { SOSRequest } from '@/types/database';
import { Card } from '@/components/Card';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { AlertTriangle, Clock, MapPin, Shield, CheckCircle, Plus } from 'lucide-react-native';
import { ThemedScreen } from '@/components/ThemedScreen';
import { ThemedHeader } from '@/components/ThemedHeader';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import * as Location from 'expo-location';

export default function DashboardScreen() {
  const router = useRouter();
  const { profile } = useAuth();
  const [sosRequests, setSOSRequests] = useState<SOSRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [sharingLocation, setSharingLocation] = useState(false);

  useEffect(() => {
    loadSOSRequests();
  }, []);

  useEffect(() => {
    let timer: any = null;
    if (!sharingLocation) return;

    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert('Permission Required', 'Please allow location access to share live location');
          setSharingLocation(false);
          return;
        }
      } catch {
        setSharingLocation(false);
        return;
      }

      const tick = async () => {
        try {
          const loc = await Location.getCurrentPositionAsync({});
          await apiFetch('/tracking/me/location', {
            method: 'PATCH',
            body: JSON.stringify({
              latitude: loc.coords.latitude,
              longitude: loc.coords.longitude,
              accuracy: loc.coords.accuracy,
              heading: loc.coords.heading,
              speed: loc.coords.speed,
            }),
          });
        } catch {
          // ignore
        }
      };

      await tick();
      timer = setInterval(tick, 5000);
    })();

    return () => {
      if (timer) clearInterval(timer);
    };
  }, [sharingLocation]);

  const loadSOSRequests = async () => {
    try {
      const res = await apiFetch('/sos');
      setSOSRequests((res?.data || []) as SOSRequest[]);
    } catch (error: any) {
      Alert.alert('Error', 'Failed to load SOS requests');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadSOSRequests();
    setRefreshing(false);
  };

  const updateSOSStatus = async (sosId: string, newStatus: string) => {
    try {
      await apiFetch(`/sos/${sosId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: newStatus }),
      });

      await loadSOSRequests();
      Alert.alert('Success', `SOS updated to ${newStatus}`);
    } catch (error: any) {
      Alert.alert('Error', 'Failed to update SOS');
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <LoadingSpinner message="Loading emergency requests..." />
      </View>
    );
  }

  const canUseDashboard = ['rescue_team', 'admin'].includes(profile?.role || '');
  if (!canUseDashboard) {
    return (
      <ThemedScreen variant="plain" style={styles.plainContainer}>
        <ThemedHeader
          icon={<Shield size={22} color={colors.text.onDark} />}
          title="Rescue Dashboard"
          subtitle="Emergency Response Management"
        />
        <View style={styles.deniedWrap}>
          <Text style={styles.deniedTitle}>Access Restricted</Text>
          <Text style={styles.deniedText}>This dashboard is available for Rescue Team and Admin accounts only.</Text>
        </View>
      </ThemedScreen>
    );
  }

  const stats = {
    pending: sosRequests.filter((r) => r.status === 'pending').length,
    inProgress: sosRequests.filter((r) => r.status === 'in_progress').length,
    rescued: sosRequests.filter((r) => r.status === 'rescued').length,
    total: sosRequests.length
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return '#F59E0B';
      case 'in_progress': return '#2563EB';
      case 'rescued': return '#10B981';
      default: return '#64748B';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock size={16} color="#F59E0B" />;
      case 'in_progress': return <AlertTriangle size={16} color="#2563EB" />;
      case 'rescued': return <CheckCircle size={16} color="#10B981" />;
      default: return <Clock size={16} color="#64748B" />;
    }
  };

  return (
    <ThemedScreen variant="plain" style={styles.plainContainer}>
      <ThemedHeader
        icon={<Shield size={22} color={colors.text.onDark} />}
        title="Rescue Dashboard"
        subtitle={`Active: ${stats.pending + stats.inProgress} • ${profile?.full_name?.split(' ')[0] || ''}`}
      />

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
        <Card style={styles.alertsCard}>
          <View style={styles.alertsRow}>
            <View style={styles.alertsTextWrap}>
              <Text style={styles.alertsTitle}>Active Alerts</Text>
              <Text style={styles.alertsSub}>Create city-based warnings for users to avoid affected areas</Text>
            </View>
            <View style={styles.alertsActions}>
              <TouchableOpacity
                style={styles.alertsBtnSecondary}
                onPress={() => router.push('/admin/alerts')}
                activeOpacity={0.9}
              >
                <Text style={styles.alertsBtnSecondaryText}>Manage</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.alertsBtn}
                onPress={() => router.push('/admin/create-alert')}
                activeOpacity={0.9}
              >
                <Plus size={18} color={colors.text.onDark} />
                <Text style={styles.alertsBtnText}>Create</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Card>

        <Card style={styles.locationCard}>
          <View style={styles.locationRow}>
            <View style={styles.locationTextWrap}>
              <Text style={styles.locationTitle}>Share Live Location</Text>
              <Text style={styles.locationSub}>Enable to let assigned users track your movement</Text>
            </View>
            <Switch value={sharingLocation} onValueChange={setSharingLocation} />
          </View>
        </Card>

        <View style={styles.statsRow}>
          <Card style={styles.statCard}>
            <Text style={styles.statValue}>{stats.total}</Text>
            <Text style={styles.statName}>Total</Text>
          </Card>
          <Card style={styles.statCard}>
            <Text style={styles.statValue}>{stats.pending}</Text>
            <Text style={styles.statName}>Pending</Text>
          </Card>
          <Card style={styles.statCard}>
            <Text style={styles.statValue}>{stats.inProgress}</Text>
            <Text style={styles.statName}>In Progress</Text>
          </Card>
        </View>

        <Text style={styles.sectionTitle}>Active Emergency Requests</Text>

        {sosRequests.length === 0 ? (
          <Card style={styles.emptyCard}>
            <View style={styles.emptyIcon}>
              <Shield size={44} color={colors.text.muted} />
            </View>
            <Text style={styles.emptyTitle}>No Active Requests</Text>
            <Text style={styles.emptyDescription}>All emergency requests have been handled. Stay alert for new requests.</Text>
          </Card>
        ) : (
          sosRequests.map((sos) => (
            <Card key={sos.id} style={styles.sosCard}>
              {/* SOS Header */}
              <View style={styles.sosHeader}>
                <View style={styles.dangerTypeContainer}>
                  <AlertTriangle size={18} color={colors.text.onDark} />
                  <Text style={styles.dangerType}>
                    {sos.danger_type?.toUpperCase() || 'EMERGENCY'}
                  </Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(sos.status) + '20' }]}>
                  {getStatusIcon(sos.status)}
                  <Text style={[styles.statusText, { color: getStatusColor(sos.status) }]}>
                    {sos.status.replace('_', ' ')}
                  </Text>
                </View>
              </View>

              {/* SOS Description */}
              {sos.description && (
                <Text style={styles.description}>{sos.description}</Text>
              )}

              {/* Location Info */}
              <View style={styles.locationInfo}>
                <MapPin size={16} color={colors.text.muted} />
                <Text style={styles.locationText}>
                  {sos.latitude?.toFixed(4)}, {sos.longitude?.toFixed(4)}
                </Text>
                {sos.address && (
                  <Text style={styles.addressText}>• {sos.address}</Text>
                )}
              </View>

              {/* Time Info */}
              <View style={styles.timeInfo}>
                <Clock size={14} color={colors.text.muted} />
                <Text style={styles.timeText}>
                  {new Date(sos.created_at).toLocaleString()}
                </Text>
              </View>

              {/* Action Buttons */}
              <View style={styles.actionButtons}>
                {(profile?.role === 'admin' || (sos.assigned_to && String(sos.assigned_to) === String(profile?.id))) && (
                  <TouchableOpacity
                    style={styles.trackAction}
                    onPress={() => router.push({ pathname: '/tracking/[sosId]', params: { sosId: sos.id } })}
                    activeOpacity={0.9}
                  >
                    <Text style={styles.trackActionText}>Open Tracking</Text>
                  </TouchableOpacity>
                )}

                {sos.status === 'pending' && (
                  <TouchableOpacity 
                    style={styles.primaryAction}
                    onPress={() => updateSOSStatus(sos.id, 'in_progress')}
                  >
                    <Text style={styles.primaryActionText}>Accept Request</Text>
                  </TouchableOpacity>
                )}
                {sos.status === 'in_progress' && (
                  <TouchableOpacity 
                    style={styles.successAction}
                    onPress={() => updateSOSStatus(sos.id, 'rescued')}
                  >
                    <CheckCircle size={20} color="#FFFFFF" />
                    <Text style={styles.successActionText}>Mark Rescued</Text>
                  </TouchableOpacity>
                )}
                {sos.status === 'rescued' && (
                  <View style={styles.completedBadge}>
                    <CheckCircle size={16} color="#10B981" />
                    <Text style={styles.completedText}>Mission Completed</Text>
                  </View>
                )}
              </View>
            </Card>
          ))
        )}
      </ScrollView>
    </ThemedScreen>
  );
}

const styles = StyleSheet.create({
  plainContainer: { flex: 1, backgroundColor: '#F6F7FB' },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#F6F7FB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing[20],
    paddingTop: spacing[16],
    paddingBottom: spacing[40],
  },
  alertsCard: { marginBottom: spacing[16] },
  alertsRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  alertsTextWrap: { flex: 1, paddingRight: spacing[12] },
  alertsTitle: { fontSize: typography.size.md, fontWeight: typography.weight.bold, color: colors.text.primary },
  alertsSub: { marginTop: spacing[6], fontSize: typography.size.xs, color: colors.text.secondary },
  alertsActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  alertsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.brand.sky,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  alertsBtnText: { fontSize: 13, fontWeight: '800', color: colors.text.onDark },
  alertsBtnSecondary: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  alertsBtnSecondaryText: { fontSize: 13, fontWeight: '800', color: colors.text.primary },
  sectionTitle: {
    fontSize: typography.size.lg,
    fontWeight: typography.weight.bold,
    color: colors.text.primary,
    marginBottom: spacing[16],
  },
  statsRow: { flexDirection: 'row', gap: spacing[12], marginBottom: spacing[16] },
  locationCard: { marginBottom: spacing[16] },
  locationRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  locationTextWrap: { flex: 1, paddingRight: spacing[12] },
  locationTitle: { fontSize: typography.size.md, fontWeight: typography.weight.bold, color: colors.text.primary },
  locationSub: { marginTop: spacing[6], fontSize: typography.size.xs, color: colors.text.secondary },
  statCard: { flex: 1, alignItems: 'center', paddingVertical: spacing[16] },
  statValue: { fontSize: typography.size.xl, fontWeight: typography.weight.extrabold, color: colors.text.primary },
  statName: { marginTop: spacing[6], fontSize: typography.size.xs, fontWeight: typography.weight.semibold, color: colors.text.muted },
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
  sosCard: {
    marginBottom: spacing[16],
  },
  sosHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  dangerTypeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.brand.sky,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  dangerType: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.text.onDark,
    marginLeft: 6,
    textTransform: 'uppercase',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
    textTransform: 'capitalize',
  },
  description: {
    fontSize: 14,
    color: colors.text.secondary,
    lineHeight: 20,
    marginBottom: 12,
  },
  locationInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  locationText: {
    fontSize: 12,
    color: colors.text.muted,
    marginLeft: 6,
    fontWeight: '500',
  },
  addressText: {
    fontSize: 12,
    color: colors.text.muted,
    fontWeight: '500',
  },
  timeInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  timeText: {
    fontSize: 12,
    color: colors.text.muted,
    marginLeft: 6,
    fontWeight: '500',
  },
  actionButtons: {
    marginTop: 8,
  },
  trackAction: {
    backgroundColor: colors.brand.sky,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginBottom: 10,
    alignItems: 'center',
  },
  trackActionText: {
    color: colors.text.onDark,
    fontSize: 14,
    fontWeight: '800',
  },
  primaryAction: {
    backgroundColor: colors.brand.amber,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  primaryActionText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  successAction: {
    backgroundColor: '#10B981',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  successActionText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  completedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    gap: 8,
  },
  completedText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#10B981',
  },
  deniedWrap: { padding: spacing[24], alignItems: 'center' },
  deniedTitle: { fontSize: typography.size.xl, fontWeight: typography.weight.bold, color: colors.text.primary, marginBottom: spacing[8], textAlign: 'center' },
  deniedText: { fontSize: typography.size.sm, color: colors.text.secondary, textAlign: 'center', lineHeight: 20 },
});