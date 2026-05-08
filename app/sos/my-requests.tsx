import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl, Alert, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { apiFetch } from '@/lib/api';
import { SOSRequest } from '@/types/database';
import { Card } from '@/components/Card';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { ThemedScreen } from '@/components/ThemedScreen';
import { ThemedHeader } from '@/components/ThemedHeader';
import { ArrowLeft, MapPin } from 'lucide-react-native';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';

export default function MySOSRequestsScreen() {
  const router = useRouter();
  const [items, setItems] = useState<SOSRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    try {
      const res = await apiFetch('/sos/me');
      setItems((res?.data || []) as SOSRequest[]);
    } catch (e: any) {
      Alert.alert('Error', e?.message || 'Failed to load SOS requests');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  if (loading) return <LoadingSpinner message="Loading SOS requests..." />;

  return (
    <ThemedScreen variant="plain" style={styles.container}>
      <ThemedHeader
        leftAccessory={
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <ArrowLeft size={22} color={colors.text.onDark} />
          </TouchableOpacity>
        }
        icon={<MapPin size={22} color={colors.text.onDark} />}
        title="My SOS Requests"
        subtitle="Track status and rescue response"
      />

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {items.length === 0 ? (
          <Card>
            <Text style={styles.emptyText}>No SOS requests yet</Text>
          </Card>
        ) : (
          items.map((s) => (
            <Card key={s.id} style={styles.itemCard}>
              <Text style={styles.title}>{s.danger_type}</Text>
              <Text style={styles.sub}>City: {s.city || '-'}</Text>
              <Text style={styles.sub}>Status: {s.status}</Text>
              <Text style={styles.sub}>Priority: {s.priority}</Text>

              <TouchableOpacity
                style={styles.trackBtn}
                onPress={() => router.push({ pathname: '/tracking/[sosId]', params: { sosId: s.id } })}
                activeOpacity={0.9}
              >
                <Text style={styles.trackBtnText}>Open Tracking</Text>
              </TouchableOpacity>
            </Card>
          ))
        )}
      </ScrollView>
    </ThemedScreen>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F6F7FB' },
  content: { flex: 1 },
  scrollContent: { padding: spacing[20], paddingTop: spacing[16], paddingBottom: spacing[40] },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: typography.size.md,
    color: colors.text.muted,
    textAlign: 'center',
    paddingVertical: 40,
  },
  itemCard: { marginBottom: spacing[12] },
  title: { fontSize: typography.size.md, fontWeight: typography.weight.bold, color: colors.text.primary, marginBottom: spacing[8] },
  sub: { fontSize: typography.size.sm, color: colors.text.secondary, marginBottom: 4 },
  trackBtn: { marginTop: spacing[12], backgroundColor: colors.brand.sky, borderRadius: 12, paddingVertical: 12, alignItems: 'center' },
  trackBtnText: { color: colors.text.onDark, fontSize: 14, fontWeight: '800' },
});
