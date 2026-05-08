import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Alert, ScrollView, RefreshControl, TextInput, TouchableOpacity, Linking } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { apiFetch } from '@/lib/api';
import { Card } from '@/components/Card';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { ThemedScreen } from '@/components/ThemedScreen';
import { ThemedHeader } from '@/components/ThemedHeader';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { ChatMessage } from '@/types/database';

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

export default function TrackingScreenWeb() {
  const { sosId } = useLocalSearchParams<{ sosId: string }>();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [payload, setPayload] = useState<TrackingResponse['data'] | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [messageText, setMessageText] = useState('');
  const [sending, setSending] = useState(false);

  const load = async () => {
    if (!sosId) return;
    const res = (await apiFetch(`/tracking/sos/${sosId}`)) as TrackingResponse;
    setPayload(res.data);
  };

  const loadChat = async () => {
    if (!sosId) return;
    const res = (await apiFetch(`/chat/sos/${sosId}`)) as ChatResponse;
    setMessages((res?.data?.messages || []) as ChatMessage[]);
  };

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

  const openInMaps = async (lat?: any, lng?: any) => {
    if (lat == null || lng == null) return;
    const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(Number(lat))},${encodeURIComponent(Number(lng))}`;
    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert('Error', 'Unable to open Google Maps');
    }
  };

  if (loading) return <LoadingSpinner message="Loading tracking..." />;

  const sos = payload?.sos;
  const victimUser = payload?.victim_user;
  const victimLive = payload?.victim_location;
  const rescue = payload?.rescue_location;
  const rescueUser = payload?.rescue_user;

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
        </Card>

        <Card style={styles.card}>
          <Text style={styles.label}>Assigned Rescue</Text>
          {!rescueUser ? (
            <Text style={styles.hint}>Not assigned yet</Text>
          ) : (
            <>
              <Text style={styles.value}>{String(rescueUser.fullName || rescueUser.full_name || 'Rescue Team')}</Text>
              <Text style={[styles.hint, { marginTop: spacing[8] }]}>Phone: {String(rescueUser.phoneNumber || rescueUser.phone_number || '-')}</Text>
            </>
          )}
        </Card>

        <Card style={styles.card}>
          <Text style={styles.label}>Victim Live Location</Text>
          <Text style={styles.mono}>
            {victimLive
              ? `${Number(victimLive.latitude).toFixed(5)}, ${Number(victimLive.longitude).toFixed(5)}`
              : sos
                ? `${Number(sos.latitude).toFixed(5)}, ${Number(sos.longitude).toFixed(5)} (initial)`
                : 'Not available'}
          </Text>
          <TouchableOpacity
            style={[styles.mapsBtn, { marginTop: spacing[12] }]}
            onPress={() => openInMaps(victimLive?.latitude ?? sos?.latitude, victimLive?.longitude ?? sos?.longitude)}
            activeOpacity={0.9}
          >
            <Text style={styles.mapsBtnText}>Open Victim in Google Maps</Text>
          </TouchableOpacity>

          <Text style={[styles.label, { marginTop: spacing[12] }]}>Rescue Location</Text>
          <Text style={styles.mono}>
            {rescue
              ? `${Number(rescue.latitude).toFixed(5)}, ${Number(rescue.longitude).toFixed(5)}`
              : 'Not sharing yet'}
          </Text>
          <TouchableOpacity
            style={[styles.mapsBtn, { marginTop: spacing[12] }]}
            onPress={() => openInMaps(rescue?.latitude, rescue?.longitude)}
            activeOpacity={0.9}
            disabled={!rescue?.latitude || !rescue?.longitude}
          >
            <Text style={styles.mapsBtnText}>Open Rescue in Google Maps</Text>
          </TouchableOpacity>

          <Text style={[styles.hint, { marginTop: spacing[10] }]}>Map is not available on web in this build.</Text>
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
  label: { fontSize: typography.size.xs, fontWeight: typography.weight.semibold, color: colors.text.secondary },
  value: { marginTop: spacing[6], fontSize: typography.size.md, fontWeight: typography.weight.bold, color: colors.text.primary },
  mono: { marginTop: spacing[6], fontSize: typography.size.sm, color: colors.text.primary },
  hint: { marginTop: spacing[10], fontSize: typography.size.xs, color: colors.text.muted },
  mapsBtn: {
    backgroundColor: colors.brand.sky,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mapsBtnText: { color: colors.text.onDark, fontSize: 13, fontWeight: '800' },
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
