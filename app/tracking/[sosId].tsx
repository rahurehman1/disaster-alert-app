import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, Platform, Alert, ScrollView, RefreshControl, TextInput, TouchableOpacity } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import * as Location from 'expo-location';
import { apiFetch } from '@/lib/api';
import { Card } from '@/components/Card';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { ThemedScreen } from '@/components/ThemedScreen';
import { ThemedHeader } from '@/components/ThemedHeader';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { ChatMessage } from '@/types/database';
import { useAuth } from '@/contexts/AuthContext';

let MapView: any;
let Marker: any;
let UrlTile: any;
if (Platform.OS !== 'web') {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const mapsPkg = 'react-native-maps';
  // Use a non-literal require so the web bundler doesn't try to include this native-only module.
  const Maps = require(mapsPkg);
  MapView = Maps.default;
  Marker = Maps.Marker;
  UrlTile = Maps.UrlTile;
}

type TrackingResponse = {
  data: {
    sos: any;
    victim_user?: any | null;
    victim_location?: any | null;
    rescue_location: any | null;
    rescue_user?: any | null;
  };
};

type ChatResponse = {
  data: {
    sos: any;
    rescue_user: any | null;
    messages: ChatMessage[];
  };
};

export default function TrackingScreen() {
  const { sosId } = useLocalSearchParams<{ sosId: string }>();
  const { profile } = useAuth();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [payload, setPayload] = useState<TrackingResponse['data'] | null>(null);
  const [myLoc, setMyLoc] = useState<Location.LocationObject | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [messageText, setMessageText] = useState('');
  const [sending, setSending] = useState(false);

  const canShowMap = useMemo(() => Platform.OS !== 'web', []);

  const load = async () => {
    if (!sosId) return;
    const res = (await apiFetch(`/tracking/sos/${sosId}`)) as TrackingResponse;
    setPayload(res.data);
  };

  const pushVictimLocation = async (coords: Location.LocationObjectCoords) => {
    if (!sosId) return;
    if (profile?.role !== 'public_user') return;
    await apiFetch(`/tracking/sos/${sosId}/victim-location`, {
      method: 'PATCH',
      body: JSON.stringify({
        latitude: coords.latitude,
        longitude: coords.longitude,
        accuracy: typeof coords.accuracy === 'number' ? coords.accuracy : undefined,
        heading: typeof coords.heading === 'number' ? coords.heading : undefined,
        speed: typeof coords.speed === 'number' ? coords.speed : undefined,
      }),
    });
  };

  const loadChat = async () => {
    if (!sosId) return;
    const res = (await apiFetch(`/chat/sos/${sosId}`)) as ChatResponse;
    setMessages((res?.data?.messages || []) as ChatMessage[]);
  };

  useEffect(() => {
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status === 'granted') {
          const loc = await Location.getCurrentPositionAsync({});
          setMyLoc(loc);
          pushVictimLocation(loc.coords).catch(() => {});
        }
      } catch {
        // ignore
      }
    })();
  }, []);

  useEffect(() => {
    let timer: any = null;
    (async () => {
      try {
        await load();
        await loadChat();
      } catch (e: any) {
        Alert.alert('Error', e?.message || 'Failed to load tracking');
      } finally {
        setLoading(false);
      }

      timer = setInterval(() => {
        load().catch(() => {});
        loadChat().catch(() => {});
        if (profile?.role === 'public_user') {
          Location.getCurrentPositionAsync({})
            .then((loc) => {
              setMyLoc(loc);
              return pushVictimLocation(loc.coords);
            })
            .catch(() => {});
        }
      }, 6000);
    })();

    return () => {
      if (timer) clearInterval(timer);
    };
  }, [sosId]);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    await loadChat();
    setRefreshing(false);
  };

  const sendMessage = async () => {
    if (!sosId) return;
    const text = messageText.trim();
    if (!text) return;
    setSending(true);
    try {
      await apiFetch(`/chat/sos/${sosId}`, {
        method: 'POST',
        body: JSON.stringify({ message: text }),
      });
      setMessageText('');
      await loadChat();
    } catch (e: any) {
      Alert.alert('Error', e?.message || 'Failed to send message');
    } finally {
      setSending(false);
    }
  };

  if (loading) return <LoadingSpinner message="Loading tracking..." />;

  const sos = payload?.sos;
  const victimUser = payload?.victim_user;
  const victimLive = payload?.victim_location;
  const rescue = payload?.rescue_location;
  const rescueUser = payload?.rescue_user;

  const region = {
    latitude: Number(victimLive?.latitude ?? sos?.latitude ?? 24.8607),
    longitude: Number(victimLive?.longitude ?? sos?.longitude ?? 67.0011),
    latitudeDelta: 0.03,
    longitudeDelta: 0.03,
  };

  return (
    <ThemedScreen variant="plain" style={styles.container}>
      <ThemedHeader title="Live Tracking" subtitle={sosId ? `SOS: ${String(sosId)}` : ''} />

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <Card style={styles.card}>
          <Text style={styles.label}>Status</Text>
          <Text style={styles.value}>{String(sos?.status || 'unknown')}</Text>

          <Text style={[styles.label, { marginTop: spacing[12] }]}>Service</Text>
          <Text style={styles.value}>{String(sos?.danger_type || '-')}</Text>

          <Text style={[styles.label, { marginTop: spacing[12] }]}>City</Text>
          <Text style={styles.value}>{String(sos?.city || '-')}</Text>
        </Card>

        <Card style={styles.card}>
          <Text style={styles.label}>Victim Info</Text>
          <Text style={styles.value}>{String(victimUser?.fullName || victimUser?.full_name || 'Victim')}</Text>
          <Text style={[styles.hint, { marginTop: spacing[8] }]}>Phone: {String(victimUser?.phoneNumber || victimUser?.phone_number || sos?.phone_number || '-')}</Text>
          {sos?.address ? <Text style={styles.hint}>Address: {String(sos.address)}</Text> : null}
        </Card>

        <Card style={styles.card}>
          <Text style={styles.label}>Assigned Rescue</Text>
          {!rescueUser ? (
            <Text style={styles.hint}>Not assigned yet</Text>
          ) : (
            <>
              <Text style={styles.value}>{String(rescueUser.fullName || rescueUser.full_name || 'Rescue Team')}</Text>
              <Text style={[styles.hint, { marginTop: spacing[8] }]}>Phone: {String(rescueUser.phoneNumber || rescueUser.phoneNumber || rescueUser.phone_number || '-')}</Text>
              {rescueUser.headquarters ? (
                <Text style={styles.hint}>HQ: {String(rescueUser.headquarters)}</Text>
              ) : null}
            </>
          )}
        </Card>

        <Card style={styles.card}>
          <Text style={styles.label}>Your Location</Text>
          <Text style={styles.mono}>
            {myLoc ? `${myLoc.coords.latitude.toFixed(5)}, ${myLoc.coords.longitude.toFixed(5)}` : 'Not available'}
          </Text>

          <Text style={[styles.label, { marginTop: spacing[12] }]}>Victim Live Location</Text>
          <Text style={styles.mono}>
            {victimLive
              ? `${Number(victimLive.latitude).toFixed(5)}, ${Number(victimLive.longitude).toFixed(5)}`
              : sos
                ? `${Number(sos.latitude).toFixed(5)}, ${Number(sos.longitude).toFixed(5)} (initial)`
                : 'Not available'}
          </Text>

          <Text style={[styles.label, { marginTop: spacing[12] }]}>Rescue Location</Text>
          <Text style={styles.mono}>
            {rescue
              ? `${Number(rescue.latitude).toFixed(5)}, ${Number(rescue.longitude).toFixed(5)}`
              : 'Not sharing yet'}
          </Text>

          {rescue?.updated_at && (
            <Text style={styles.hint}>Updated: {new Date(rescue.updated_at).toLocaleString()}</Text>
          )}
        </Card>

        <Card style={styles.card}>
          <Text style={styles.label}>Map</Text>
          {!canShowMap ? (
            <Text style={styles.hint}>Map is not available on web in this build.</Text>
          ) : (
            <View style={styles.mapWrap}>
              <MapView
                style={styles.map}
                initialRegion={region}
              >
                <UrlTile
                  urlTemplate="https://basemaps.cartocdn.com/light_all/{z}/{x}/{y}.png"
                  maximumZ={19}
                />

                {(victimLive?.latitude || sos?.latitude) && (victimLive?.longitude || sos?.longitude) && (
                  <Marker
                    coordinate={{
                      latitude: Number(victimLive?.latitude ?? sos.latitude),
                      longitude: Number(victimLive?.longitude ?? sos.longitude),
                    }}
                    title="Victim"
                    description={victimLive ? 'Live location' : 'Initial SOS location'}
                    pinColor={colors.brand.red}
                  />
                )}

                {rescue?.latitude && rescue?.longitude && (
                  <Marker
                    coordinate={{ latitude: Number(rescue.latitude), longitude: Number(rescue.longitude) }}
                    title="Rescue"
                    description="Live location"
                    pinColor={colors.brand.sky}
                  />
                )}
              </MapView>
            </View>
          )}
        </Card>

        <Card style={styles.card}>
          <Text style={styles.label}>Live Messages</Text>
          {messages.length === 0 ? (
            <Text style={styles.hint}>No messages yet</Text>
          ) : (
            <View style={styles.chatList}>
              {messages.map((m) => (
                <View key={m.id} style={styles.chatBubble}>
                  <Text style={styles.chatText}>{m.message}</Text>
                  <Text style={styles.chatTime}>{new Date(m.created_at).toLocaleTimeString()}</Text>
                </View>
              ))}
            </View>
          )}

          <View style={styles.chatComposer}>
            <TextInput
              value={messageText}
              onChangeText={setMessageText}
              placeholder="Type a message..."
              placeholderTextColor={colors.text.muted}
              style={styles.chatInput}
            />
            <TouchableOpacity
              style={[styles.chatSendBtn, sending && { opacity: 0.6 }]}
              onPress={sendMessage}
              disabled={sending}
              activeOpacity={0.9}
            >
              <Text style={styles.chatSendText}>Send</Text>
            </TouchableOpacity>
          </View>
        </Card>
      </ScrollView>
    </ThemedScreen>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F6F7FB' },
  content: { flex: 1 },
  scrollContent: { padding: spacing[20], paddingTop: spacing[16], paddingBottom: spacing[40] },
  card: { marginBottom: spacing[12] },
  mapWrap: { height: 280, borderRadius: 16, overflow: 'hidden', marginTop: spacing[12], borderWidth: 1, borderColor: '#E2E8F0' },
  map: { flex: 1 },
  label: { fontSize: typography.size.xs, fontWeight: typography.weight.semibold, color: colors.text.secondary },
  value: { marginTop: spacing[6], fontSize: typography.size.md, fontWeight: typography.weight.bold, color: colors.text.primary },
  mono: { marginTop: spacing[6], fontSize: typography.size.sm, color: colors.text.primary },
  hint: { marginTop: spacing[10], fontSize: typography.size.xs, color: colors.text.muted },
  chatList: { marginTop: spacing[12], gap: spacing[10] },
  chatBubble: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 12, padding: spacing[12] },
  chatText: { fontSize: typography.size.sm, color: colors.text.primary },
  chatTime: { marginTop: spacing[8], fontSize: 11, color: colors.text.muted },
  chatComposer: { flexDirection: 'row', gap: spacing[8], alignItems: 'center', marginTop: spacing[12] },
  chatInput: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    fontSize: typography.size.sm,
    color: colors.text.primary,
  },
  chatSendBtn: { backgroundColor: colors.brand.sky, borderRadius: 12, paddingVertical: 10, paddingHorizontal: 14 },
  chatSendText: { color: colors.text.onDark, fontSize: 13, fontWeight: '800' },
});
