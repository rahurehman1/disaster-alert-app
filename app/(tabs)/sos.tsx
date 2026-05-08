import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, Modal, Pressable, TouchableOpacity } from 'react-native';
import * as Location from 'expo-location';
import { useAuth } from '@/contexts/AuthContext';
import { apiFetch } from '@/lib/api';
import { Input } from '@/components/Input';
import { SOSButton } from '@/components/SOSButton';
import { Card } from '@/components/Card';
import { AlertCircle, MapPin } from 'lucide-react-native';
import { ThemedScreen } from '@/components/ThemedScreen';
import { ThemedHeader } from '@/components/ThemedHeader';
import { useRouter } from 'expo-router';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';

export default function SOSScreen() {
  const router = useRouter();
  const { profile } = useAuth();
  const [dangerType, setDangerType] = useState('');
  const [description, setDescription] = useState('');
  const [sending, setSending] = useState(false);
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [hasPermission, setHasPermission] = useState(false);
  const [dangerModalOpen, setDangerModalOpen] = useState(false);

  const cityOptions = useMemo(() => ['Karachi', 'Hyderabad', 'Lahore', 'Islamabad'], []);
  const [city, setCity] = useState(cityOptions[1]);
  const [cityModalOpen, setCityModalOpen] = useState(false);

  const dangerOptions = useMemo(
    () =>
      [
        { label: 'Rescue 1122', value: 'Rescue 1122' },
        { label: 'Pakistan Police (15)', value: 'Pakistan Police (15)' },
        { label: 'Fire Brigade (16)', value: 'Fire Brigade (16)' },
        { label: 'Edhi Foundation (115)', value: 'Edhi Foundation (115)' },
        { label: 'Chhipa Welfare Association (1020)', value: 'Chhipa Welfare Association (1020)' },
        { label: 'Motorway Police (130)', value: 'Motorway Police (130)' },
        { label: 'Pakistan Railway Police (1333)', value: 'Pakistan Railway Police (1333)' },
      ],
    []
  );

  useEffect(() => {
    requestLocationPermission();
  }, []);

  const requestLocationPermission = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      setHasPermission(status === 'granted');
      if (status === 'granted') {
        const currentLocation = await Location.getCurrentPositionAsync({});
        setLocation(currentLocation);
      }
    } catch (error) {
      console.error('Error requesting location permission:', error);
    }
  };

  const sendSOS = async () => {
    if (!dangerType) {
      Alert.alert('Error', 'Please specify the type of danger');
      return;
    }

    if (!hasPermission || !location) {
      Alert.alert('Location Required', 'Please enable location services to send SOS');
      return;
    }

    Alert.alert(
      'Send SOS Alert',
      'Are you sure you want to send an emergency SOS?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Send SOS',
          style: 'destructive',
          onPress: confirmSendSOS,
        },
      ]
    );
  };

  const confirmSendSOS = async () => {
    if (!profile || !location) return;
    setSending(true);
    try {
      const res = await apiFetch('/sos', {
        method: 'POST',
        body: JSON.stringify({
          danger_type: dangerType,
          description,
          city,
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
          phone_number: profile.phone_number || '',
          priority: 'high',
        }),
      });

      const createdId = res?.data?.id;

      Alert.alert('SOS Sent Successfully', 'Help is on the way!', [
        {
          text: 'Track',
          onPress: () => {
            setDangerType('');
            setDescription('');
            if (createdId) {
              router.push({ pathname: '/tracking/[sosId]', params: { sosId: String(createdId) } });
            }
          },
        },
      ]);
    } catch (error: any) {
      Alert.alert('Error', 'Failed to send SOS');
    } finally {
      setSending(false);
    }
  };

  return (
    <ThemedScreen variant="plain" style={styles.container}>
      <ThemedHeader
        icon={<AlertCircle size={22} color={colors.text.onDark} />}
        title="Emergency SOS"
        subtitle="Tap button to request help"
      />

      <ScrollView style={styles.content} contentContainerStyle={styles.scrollContent}>
        <Card style={styles.sosCard}>
          <View style={styles.sosButtonContainer}>
            <SOSButton onPress={sendSOS} />
          </View>
          <Text style={styles.sosText}>Press SOS for Emergency</Text>
        </Card>

        <Card style={styles.formCard}>
          <Text style={styles.formTitle}>Emergency Details</Text>

          <Text style={styles.fieldLabel}>City *</Text>
          <TouchableOpacity
            style={styles.dropdownButton}
            onPress={() => setCityModalOpen(true)}
            activeOpacity={0.9}
          >
            <Text style={styles.dropdownText}>{city}</Text>
          </TouchableOpacity>

          <Modal
            visible={cityModalOpen}
            transparent
            animationType="fade"
            onRequestClose={() => setCityModalOpen(false)}
          >
            <Pressable style={styles.modalBackdrop} onPress={() => setCityModalOpen(false)}>
              <Pressable style={styles.modalCard} onPress={() => {}}>
                <Text style={styles.modalTitle}>Select City</Text>
                <ScrollView style={styles.modalList} contentContainerStyle={styles.modalListContent}>
                  {cityOptions.map((opt) => (
                    <TouchableOpacity
                      key={opt}
                      style={styles.modalOption}
                      onPress={() => {
                        setCity(opt);
                        setCityModalOpen(false);
                      }}
                    >
                      <Text style={styles.modalOptionText}>{opt === city ? `✓ ${opt}` : opt}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </Pressable>
            </Pressable>
          </Modal>

          <Text style={styles.fieldLabel}>Type of Emergency Service *</Text>
          <TouchableOpacity
            style={styles.dropdownButton}
            onPress={() => setDangerModalOpen(true)}
            activeOpacity={0.9}
          >
            <Text style={[styles.dropdownText, !dangerType && styles.dropdownPlaceholder]}>
              {dangerType || 'Select service (1122, 15, 16...)'}
            </Text>
          </TouchableOpacity>

          <Modal
            visible={dangerModalOpen}
            transparent
            animationType="fade"
            onRequestClose={() => setDangerModalOpen(false)}
          >
            <Pressable style={styles.modalBackdrop} onPress={() => setDangerModalOpen(false)}>
              <Pressable style={styles.modalCard} onPress={() => {}}>
                <Text style={styles.modalTitle}>Select Emergency Service</Text>
                <ScrollView style={styles.modalList} contentContainerStyle={styles.modalListContent}>
                  {dangerOptions.map((opt) => (
                    <TouchableOpacity
                      key={opt.value}
                      style={styles.modalOption}
                      onPress={() => {
                        setDangerType(opt.value);
                        setDangerModalOpen(false);
                      }}
                    >
                      <Text style={styles.modalOptionText}>{opt.label}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </Pressable>
            </Pressable>
          </Modal>

          <Input
            label="Additional Details"
            placeholder="Describe the situation..."
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={4}
            style={styles.textArea}
          />
          {location && (
            <View style={styles.locationInfo}>
              <MapPin size={20} color={colors.text.secondary} />
              <Text style={styles.locationText}>
                Location: {location.coords.latitude.toFixed(4)}, {location.coords.longitude.toFixed(4)}
              </Text>
            </View>
          )}
        </Card>
      </ScrollView>
    </ThemedScreen>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F6F7FB' },
  content: { flex: 1 },
  scrollContent: { padding: spacing[20], paddingTop: spacing[16] },
  sosCard: { alignItems: 'center', paddingVertical: spacing[32], marginBottom: spacing[20] },
  sosButtonContainer: { marginBottom: spacing[16] },
  sosText: { fontSize: typography.size.md, fontWeight: typography.weight.semibold, color: colors.brand.red },
  formCard: { marginBottom: spacing[20] },
  formTitle: { fontSize: typography.size.lg, fontWeight: typography.weight.bold, color: colors.text.primary, marginBottom: spacing[16] },
  fieldLabel: { fontSize: typography.size.xs, fontWeight: typography.weight.semibold, color: colors.text.secondary, marginBottom: spacing[8] },
  dropdownButton: {
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingVertical: spacing[12],
    paddingHorizontal: spacing[12],
  },
  dropdownText: { fontSize: typography.size.sm, color: colors.text.primary },
  dropdownPlaceholder: { color: colors.text.muted },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    padding: spacing[20],
    justifyContent: 'center',
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: spacing[16],
    paddingHorizontal: spacing[16],
    maxHeight: '80%',
  },
  modalTitle: { fontSize: typography.size.md, fontWeight: typography.weight.bold, color: colors.text.primary, marginBottom: spacing[12] },
  modalList: { flexGrow: 0 },
  modalListContent: { paddingBottom: spacing[8] },
  modalOption: {
    paddingVertical: spacing[12],
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  modalOptionText: { fontSize: typography.size.sm, color: colors.text.primary },
  textArea: { height: 100, textAlignVertical: 'top' },
  locationInfo: { flexDirection: 'row', alignItems: 'center', gap: spacing[8], marginTop: spacing[12] },
  locationText: { fontSize: typography.size.xs, color: colors.text.secondary, flex: 1 },
});
