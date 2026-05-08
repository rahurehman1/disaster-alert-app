import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { apiFetch } from '@/lib/api';
import { DisasterAlert } from '@/types/database';
import { Card } from '@/components/Card';
import { Button } from '@/components/Button';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { ArrowLeft, Trash2 } from 'lucide-react-native';
import { ThemedScreen } from '@/components/ThemedScreen';
import { ThemedHeader } from '@/components/ThemedHeader';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';

export default function AlertsScreen() {
  const router = useRouter();
  const [alerts, setAlerts] = useState<DisasterAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadAlerts();
  }, []);

  const loadAlerts = async () => {
    try {
      const res = await apiFetch('/alerts');
      setAlerts((res?.data || []) as DisasterAlert[]);
    } catch (error: any) {
      Alert.alert('Error', 'Failed to load alerts');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadAlerts();
    setRefreshing(false);
  };

  const handleDeleteAlert = (alertId: string) => {
    Alert.alert('Delete Alert', 'Are you sure you want to delete this alert?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await apiFetch(`/alerts/${alertId}`, { method: 'DELETE' });

            Alert.alert('Success', 'Alert deleted successfully');
            await loadAlerts();
          } catch (error: any) {
            Alert.alert('Error', 'Failed to delete alert');
          }
        },
      },
    ]);
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return '#C62828';
      case 'high':
        return '#D32F2F';
      case 'medium':
        return '#F57C00';
      default:
        return '#FBC02D';
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading alerts..." />;
  }

  return (
    <ThemedScreen variant="plain" style={styles.container}>
      <ThemedHeader
        leftAccessory={
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <ArrowLeft size={22} color={colors.text.onDark} />
          </TouchableOpacity>
        }
        title="Manage Alerts"
        subtitle="Create, update and resolve alerts"
      />

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {alerts.length === 0 ? (
          <Card>
            <Text style={styles.emptyText}>No alerts created yet</Text>
          </Card>
        ) : (
          alerts.map((alert) => (
            <Card key={alert.id} style={styles.alertCard}>
              <View style={styles.alertHeader}>
                <View style={styles.alertTitleContainer}>
                  <Text style={styles.alertTitle}>{alert.title}</Text>
                  <View
                    style={[
                      styles.severityBadge,
                      { backgroundColor: getSeverityColor(alert.severity) },
                    ]}
                  >
                    <Text style={styles.severityText}>
                      {alert.severity.toUpperCase()}
                    </Text>
                  </View>
                </View>
                <TouchableOpacity
                  onPress={() => handleDeleteAlert(alert.id)}
                >
                  <Trash2 size={20} color={colors.brand.red} />
                </TouchableOpacity>
              </View>

              <Text style={styles.category}>
                {alert.city?.toUpperCase?.() ? `${alert.city.toUpperCase()} • ${alert.category.toUpperCase()}` : alert.category.toUpperCase()}
              </Text>
              <Text style={styles.description}>{alert.description}</Text>

              <View style={styles.infoGrid}>
                <View style={styles.infoItem}>
                  <Text style={styles.infoLabel}>Status</Text>
                  <Text style={styles.infoValue}>{alert.status}</Text>
                </View>
                <View style={styles.infoItem}>
                  <Text style={styles.infoLabel}>Radius</Text>
                  <Text style={styles.infoValue}>{alert.radius_km} km</Text>
                </View>
              </View>

              <Text style={styles.coordinates}>
                📍 {alert.latitude.toFixed(6)}, {alert.longitude.toFixed(6)}
              </Text>

              <Text style={styles.time}>
                Created: {new Date(alert.created_at).toLocaleString()}
              </Text>

              <View style={styles.actions}>
                <Button
                  title="Update Status"
                  onPress={() => {
                    Alert.alert('Update Status', 'Change alert status to:', [
                      {
                        text: 'Active',
                        onPress: async () => {
                          await apiFetch(`/alerts/${alert.id}`, {
                            method: 'PATCH',
                            body: JSON.stringify({ status: 'active' }),
                          });
                          await loadAlerts();
                        },
                      },
                      {
                        text: 'Resolved',
                        onPress: async () => {
                          await apiFetch(`/alerts/${alert.id}`, {
                            method: 'PATCH',
                            body: JSON.stringify({ status: 'resolved' }),
                          });
                          await loadAlerts();
                        },
                      },
                      {
                        text: 'Cancel',
                        style: 'cancel',
                      },
                    ]);
                  }}
                  size="small"
                  variant="secondary"
                />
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
  alertCard: {
    marginBottom: spacing[12],
  },
  alertHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  alertTitleContainer: {
    flex: 1,
    marginRight: 12,
  },
  alertTitle: {
    fontSize: typography.size.md,
    fontWeight: typography.weight.bold,
    color: colors.text.primary,
    marginBottom: spacing[4],
  },
  severityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  severityText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#fff',
  },
  category: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.semibold,
    color: colors.text.secondary,
    marginBottom: spacing[8],
  },
  description: {
    fontSize: typography.size.sm,
    color: colors.text.secondary,
    marginBottom: spacing[12],
  },
  infoGrid: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 12,
  },
  infoItem: {
    flex: 1,
  },
  infoLabel: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.semibold,
    color: colors.text.muted,
    marginBottom: spacing[4],
  },
  infoValue: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.semibold,
    color: colors.text.primary,
  },
  coordinates: {
    fontSize: typography.size.xs,
    color: colors.text.secondary,
    marginBottom: 4,
  },
  time: {
    fontSize: 11,
    color: colors.text.muted,
    marginBottom: 12,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  emptyText: {
    fontSize: typography.size.md,
    color: colors.text.muted,
    textAlign: 'center',
    padding: 40,
  },
});
