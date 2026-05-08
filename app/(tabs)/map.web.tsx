import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl, Alert, Modal, Pressable, TouchableOpacity, Linking } from 'react-native';
import { apiFetch } from '@/lib/api';
import { RescueCenter } from '@/types/database';
import { Card } from '@/components/Card';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { MapPin, Phone, Users, Navigation } from 'lucide-react-native';
import { ThemedScreen } from '@/components/ThemedScreen';
import { ThemedHeader } from '@/components/ThemedHeader';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';

export default function MapScreen() {
  const [rescueCenters, setRescueCenters] = useState<RescueCenter[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [city, setCity] = useState('All');
  const [cityModalOpen, setCityModalOpen] = useState(false);
  const [type, setType] = useState<'all' | RescueCenter['type']>('all');
  const [typeModalOpen, setTypeModalOpen] = useState(false);

  const cityOptions = useMemo(() => ['All', 'Karachi', 'Hyderabad', 'Lahore', 'Islamabad'], []);
  const typeOptions = useMemo(
    () =>
      [
        { value: 'all' as const, label: 'All Types' },
        { value: 'hospital' as const, label: 'Hospitals' },
        { value: 'police_station' as const, label: 'Police Stations' },
        { value: 'fire_station' as const, label: 'Fire Stations' },
        { value: 'shelter' as const, label: 'Shelters' },
      ] as const,
    []
  );

  useEffect(() => {
    loadData(city, type);
  }, [city, type]);

  const loadData = async (nextCity: string, nextType: typeof type) => {
    try {
      const qp = new URLSearchParams();
      qp.set('status', 'operational');
      if (nextCity && nextCity !== 'All') qp.set('city', nextCity);
      if (nextType && nextType !== 'all') qp.set('type', nextType);
      const res = await apiFetch(`/rescue-centers?${qp.toString()}`);
      setRescueCenters((res?.data || []) as RescueCenter[]);
    } catch {
      Alert.alert('Error', 'Failed to load map data');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData(city, type);
    setRefreshing(false);
  };

  const typeLabel = typeOptions.find((t) => t.value === type)?.label || 'All Types';

  const openInMaps = async (center: RescueCenter) => {
    const lat = Number(center.latitude);
    const lng = Number(center.longitude);
    const url = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(lat)},${encodeURIComponent(lng)}`;
    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert('Error', 'Unable to open Google Maps');
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading map data..." />;
  }

  return (
    <ThemedScreen variant="plain" style={styles.container}>
      <ThemedHeader icon={<MapPin size={22} color={colors.text.onDark} />} title="Map View" subtitle="Rescue centers & zones" />

      <View style={styles.filtersRow}>
        <TouchableOpacity style={styles.filterBtn} onPress={() => setCityModalOpen(true)} activeOpacity={0.9}>
          <Text style={styles.filterBtnText}>{city === 'All' ? 'All Cities' : city}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.filterBtn} onPress={() => setTypeModalOpen(true)} activeOpacity={0.9}>
          <Text style={styles.filterBtnText}>{typeLabel}</Text>
        </TouchableOpacity>
      </View>

      <Modal visible={cityModalOpen} transparent animationType="fade" onRequestClose={() => setCityModalOpen(false)}>
        <Pressable style={styles.modalBackdrop} onPress={() => setCityModalOpen(false)}>
          <Pressable style={styles.modalCard} onPress={() => {}}>
            <Text style={styles.modalTitle}>Select City</Text>
            <ScrollView>
              {cityOptions.map((c) => (
                <TouchableOpacity
                  key={c}
                  style={styles.modalOption}
                  onPress={() => {
                    setCity(c);
                    setCityModalOpen(false);
                  }}
                >
                  <Text style={styles.modalOptionText}>{c === city ? `✓ ${c}` : c}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>

      <Modal visible={typeModalOpen} transparent animationType="fade" onRequestClose={() => setTypeModalOpen(false)}>
        <Pressable style={styles.modalBackdrop} onPress={() => setTypeModalOpen(false)}>
          <Pressable style={styles.modalCard} onPress={() => {}}>
            <Text style={styles.modalTitle}>Select Type</Text>
            <ScrollView>
              {typeOptions.map((t) => (
                <TouchableOpacity
                  key={t.value}
                  style={styles.modalOption}
                  onPress={() => {
                    setType(t.value);
                    setTypeModalOpen(false);
                  }}
                >
                  <Text style={styles.modalOptionText}>{t.value === type ? `✓ ${t.label}` : t.label}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <Card style={styles.webHintCard}>
          <Text style={styles.webHintTitle}>Map preview</Text>
          <Text style={styles.webHintText}>On web, the interactive map is disabled in this build. Use the list below and open locations in Google Maps.</Text>
        </Card>

        <Text style={styles.sectionTitle}>Rescue Centers</Text>
        {rescueCenters.length === 0 ? (
          <Card>
            <Text style={styles.emptyText}>No rescue centers available</Text>
          </Card>
        ) : (
          rescueCenters.map((center) => (
            <Card key={center.id} style={styles.centerCard}>
              <Text style={styles.centerName}>{center.name}</Text>
              <Text style={styles.centerType}>{center.type.replace('_', ' ')}</Text>
              <Text style={styles.centerAddress}>{center.address}</Text>
              <View style={styles.centerStats}>
                <View style={styles.stat}>
                  <Phone size={16} color={colors.text.secondary} />
                  <Text style={styles.statText}>{center.phone_number}</Text>
                </View>
                <View style={styles.stat}>
                  <Users size={16} color={colors.text.secondary} />
                  <Text style={styles.statText}>{center.current_occupancy}/{center.capacity}</Text>
                </View>
              </View>

              <TouchableOpacity style={styles.mapsBtn} onPress={() => openInMaps(center)} activeOpacity={0.9}>
                <Navigation size={18} color={colors.text.onDark} />
                <Text style={styles.mapsBtnText}>Open in Google Maps</Text>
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
  filtersRow: { paddingHorizontal: spacing[20], paddingTop: spacing[12], flexDirection: 'row', gap: 10, flexWrap: 'wrap' },
  filterBtn: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 999,
    paddingVertical: spacing[10],
    paddingHorizontal: spacing[14],
  },
  filterBtnText: { fontSize: typography.size.sm, fontWeight: typography.weight.semibold, color: colors.text.primary },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', padding: spacing[20], justifyContent: 'center' },
  modalCard: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: spacing[16], maxHeight: '80%' },
  modalTitle: { fontSize: typography.size.md, fontWeight: typography.weight.bold, color: colors.text.primary, marginBottom: spacing[12] },
  modalOption: { paddingVertical: spacing[12], borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  modalOptionText: { fontSize: typography.size.sm, color: colors.text.primary },
  content: { flex: 1 },
  scrollContent: { padding: spacing[20], paddingTop: spacing[16] },
  webHintCard: { marginBottom: spacing[16] },
  webHintTitle: { fontSize: typography.size.md, fontWeight: typography.weight.bold, color: colors.text.primary },
  webHintText: { marginTop: spacing[8], fontSize: typography.size.sm, color: colors.text.secondary },
  sectionTitle: { fontSize: typography.size.lg, fontWeight: typography.weight.bold, color: colors.text.primary, marginBottom: spacing[16] },
  centerCard: { marginBottom: spacing[12] },
  centerName: { fontSize: typography.size.md, fontWeight: typography.weight.bold, color: colors.text.primary, marginBottom: spacing[4] },
  centerType: { fontSize: typography.size.xs, fontWeight: typography.weight.semibold, color: colors.brand.sky, marginBottom: spacing[8] },
  centerAddress: { fontSize: typography.size.sm, color: colors.text.secondary, marginBottom: spacing[12] },
  centerStats: { flexDirection: 'row', gap: 16 },
  stat: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  statText: { fontSize: typography.size.xs, color: colors.text.secondary },
  mapsBtn: {
    marginTop: spacing[12],
    backgroundColor: colors.brand.sky,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  mapsBtnText: { color: colors.text.onDark, fontSize: 13, fontWeight: '800' },
  emptyText: { fontSize: typography.size.sm, color: colors.text.muted, textAlign: 'center', padding: spacing[20] },
});
