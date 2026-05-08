import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl, Alert, Modal, Pressable, TouchableOpacity } from 'react-native';
import { useAuth } from '@/contexts/AuthContext';
import { apiFetch } from '@/lib/api';
import { DisasterAlert as DisasterAlertType } from '@/types/database';
import { DisasterAlertCard } from '@/components/DisasterAlertCard';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { AlertTriangle, Shield } from 'lucide-react-native';
import { ThemedScreen } from '@/components/ThemedScreen';
import { ThemedHeader } from '@/components/ThemedHeader';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { Card } from '@/components/Card';
import * as Location from 'expo-location';
import { describeWeatherCode, fetchCurrentWeather, CurrentWeather } from '@/lib/weather';
import { Cloud, CloudRain, Sun, CloudFog, CloudLightning, Snowflake, Wind } from 'lucide-react-native';

function renderWeatherIcon(code?: number) {
  const info = typeof code === 'number' ? describeWeatherCode(code) : null;
  const color = colors.brand.sky;
  const size = 22;

  switch (info?.icon) {
    case 'sun':
      return <Sun size={size} color={color} />;
    case 'rain':
      return <CloudRain size={size} color={color} />;
    case 'storm':
      return <CloudLightning size={size} color={color} />;
    case 'snow':
      return <Snowflake size={size} color={color} />;
    case 'fog':
      return <CloudFog size={size} color={color} />;
    default:
      return <Cloud size={size} color={color} />;
  }
}

export default function HomeScreen() {
  const { profile } = useAuth();
  const [alerts, setAlerts] = useState<DisasterAlertType[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [city, setCity] = useState('All');
  const [cityModalOpen, setCityModalOpen] = useState(false);
  const [weather, setWeather] = useState<CurrentWeather | null>(null);
  const [weatherLabel, setWeatherLabel] = useState<string>('');
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherCity, setWeatherCity] = useState<string>('');
  const [weatherDay, setWeatherDay] = useState<string>('');

  const cityOptions = useMemo(() => ['All', 'Karachi', 'Hyderabad', 'Lahore', 'Islamabad'], []);

  useEffect(() => {
    loadAlerts(city);
  }, [city]);

  const loadAlerts = async (nextCity: string) => {
    try {
      const qp = new URLSearchParams();
      qp.set('status', 'active');
      if (nextCity && nextCity !== 'All') qp.set('city', nextCity);
      const res = await apiFetch(`/alerts?${qp.toString()}`);
      setAlerts((res?.data || []) as DisasterAlertType[]);
    } catch (error: any) {
      Alert.alert('Error', 'Failed to load disaster alerts');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadAlerts(city);
    await loadWeather();
    setRefreshing(false);
  };

  const loadWeather = async () => {
    setWeatherLoading(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setWeather(null);
        setWeatherLabel('Location permission required');
        setWeatherCity('');
        setWeatherDay(new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' }));
        return;
      }

      const loc = await Location.getCurrentPositionAsync({});
      setWeatherDay(new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' }));

      try {
        const places = await Location.reverseGeocodeAsync({
          latitude: loc.coords.latitude,
          longitude: loc.coords.longitude,
        });
        const p = places?.[0];
        const name = (p?.city || p?.subregion || p?.region || '').trim();
        setWeatherCity(name);
      } catch {
        setWeatherCity('');
      }

      const cw = await fetchCurrentWeather(loc.coords.latitude, loc.coords.longitude);
      const info = describeWeatherCode(cw.weathercode);
      setWeather(cw);
      setWeatherLabel(info.label);
    } catch {
      setWeather(null);
      setWeatherLabel('Weather unavailable');
      setWeatherCity('');
      setWeatherDay(new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' }));
    } finally {
      setWeatherLoading(false);
    }
  };

  useEffect(() => {
    let timer: any = null;
    loadWeather();
    timer = setInterval(() => {
      loadWeather().catch(() => {});
    }, 60000);
    return () => {
      if (timer) clearInterval(timer);
    };
  }, []);

  if (loading) {
    return <LoadingSpinner message="Loading disaster alerts..." />;
  }

  return (
    <ThemedScreen variant="plain" style={styles.container}>
      <ThemedHeader
        icon={<Shield size={22} color={colors.text.onDark} />}
        title="Safeguard"
        subtitle={profile?.full_name ? `Welcome, ${profile.full_name} • Stay safe and informed` : 'Stay safe and informed'}
      />

      <View style={styles.filtersRow}>
        <TouchableOpacity style={styles.filterBtn} onPress={() => setCityModalOpen(true)} activeOpacity={0.9}>
          <Text style={styles.filterBtnText}>{city === 'All' ? 'All Cities' : city}</Text>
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

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <Card style={styles.weatherCard}>
          <View style={styles.weatherRow}>
            <View style={styles.weatherLeft}>
              <Text style={styles.weatherTitle}>Weather Updates</Text>
              <Text style={styles.weatherSub}>{weatherLabel || 'Loading...'}</Text>
              <Text style={styles.weatherMeta}>
                {weatherDay}
                {weatherCity ? ` • ${weatherCity}` : ''}
              </Text>
              {weather ? (
                <View style={styles.weatherMetaRow}>
                  <Wind size={16} color={colors.text.muted} />
                  <Text style={styles.weatherMeta}>Wind {Math.round(weather.windspeed)} km/h</Text>
                  <Text style={styles.weatherMeta}>• Updated {new Date(weather.time).toLocaleTimeString()}</Text>
                </View>
              ) : (
                <Text style={styles.weatherMeta}>{weatherLoading ? 'Updating...' : ''}</Text>
              )}
            </View>

            <View style={styles.weatherRight}>
              <View style={styles.weatherIconWrap}>{renderWeatherIcon(weather?.weathercode)}</View>
              <Text style={styles.weatherTemp}>{weather ? `${Math.round(weather.temperature)}°C` : '--'}</Text>
            </View>
          </View>
        </Card>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Active Alerts</Text>
          {alerts.length === 0 ? (
            <View style={styles.emptyState}>
              <AlertTriangle size={48} color={colors.text.muted} />
              <Text style={styles.emptyText}>No active alerts</Text>
              <Text style={styles.emptySubtext}>
                You'll see disaster alerts here when they're issued
              </Text>
            </View>
          ) : (
            alerts.map((alert) => (
              <DisasterAlertCard key={alert.id} alert={alert} />
            ))
          )}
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
  filtersRow: { paddingHorizontal: spacing[20], paddingTop: spacing[12] },
  filterBtn: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 999,
    paddingVertical: spacing[10],
    paddingHorizontal: spacing[14],
    marginBottom: spacing[8],
  },
  filterBtnText: { fontSize: typography.size.sm, fontWeight: typography.weight.semibold, color: colors.text.primary },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', padding: spacing[20], justifyContent: 'center' },
  modalCard: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: spacing[16], maxHeight: '80%' },
  modalTitle: { fontSize: typography.size.md, fontWeight: typography.weight.bold, color: colors.text.primary, marginBottom: spacing[12] },
  modalOption: { paddingVertical: spacing[12], borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  modalOptionText: { fontSize: typography.size.sm, color: colors.text.primary },
  content: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing[20],
    paddingTop: spacing[16],
  },
  weatherCard: {
    marginBottom: spacing[16],
  },
  weatherRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[14],
  },
  weatherLeft: { flex: 1 },
  weatherTitle: {
    fontSize: typography.size.md,
    fontWeight: typography.weight.extrabold,
    color: colors.text.primary,
  },
  weatherSub: {
    marginTop: spacing[6],
    fontSize: typography.size.sm,
    fontWeight: typography.weight.semibold,
    color: colors.text.secondary,
  },
  weatherMetaRow: {
    marginTop: spacing[10],
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  weatherMeta: {
    fontSize: typography.size.xs,
    color: colors.text.muted,
    fontWeight: typography.weight.medium,
  },
  weatherRight: {
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  weatherIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#EEF6FF',
    borderWidth: 1,
    borderColor: '#D7E9FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  weatherTemp: {
    marginTop: spacing[8],
    fontSize: typography.size.lg,
    fontWeight: typography.weight.extrabold,
    color: colors.text.primary,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: typography.size.lg,
    fontWeight: typography.weight.bold,
    color: colors.text.primary,
    marginBottom: spacing[16],
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 48,
  },
  emptyText: {
    fontSize: typography.size.md,
    fontWeight: typography.weight.semibold,
    color: colors.text.muted,
    marginTop: spacing[16],
  },
  emptySubtext: {
    fontSize: typography.size.sm,
    color: colors.text.muted,
    marginTop: spacing[8],
    textAlign: 'center',
    paddingHorizontal: 40,
  },
});
