import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Modal,
  Pressable,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import { apiFetch } from '@/lib/api';
import { Input } from '@/components/Input';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { ArrowLeft, Plus } from 'lucide-react-native';
import { ThemedScreen } from '@/components/ThemedScreen';
import { ThemedHeader } from '@/components/ThemedHeader';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';

const CATEGORIES = ['flood', 'earthquake', 'fire', 'accident', 'storm', 'other'];
const SEVERITIES = ['low', 'medium', 'high', 'critical'];
const CITIES = ['Karachi', 'Hyderabad', 'Lahore', 'Islamabad'];

export default function CreateAlertScreen() {
  const router = useRouter();
  const { profile } = useAuth();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [city, setCity] = useState(CITIES[1]);
  const [cityModalOpen, setCityModalOpen] = useState(false);
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [severity, setSeverity] = useState(SEVERITIES[2]);
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [radius, setRadius] = useState('5');
  const [loading, setLoading] = useState(false);

  const handleCreateAlert = async () => {
    if (!title || !description || !city || !latitude || !longitude) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    setLoading(true);
    try {
      await apiFetch('/alerts', {
        method: 'POST',
        body: JSON.stringify({
          title,
          description,
          city,
          category,
          severity,
          latitude: parseFloat(latitude),
          longitude: parseFloat(longitude),
          radius_km: parseFloat(radius),
          status: 'active',
        }),
      });

      Alert.alert('Success', 'Disaster alert created successfully!', [
        {
          text: 'OK',
          onPress: () => {
            router.back();
          },
        },
      ]);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to create alert');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ThemedScreen variant="plain" style={styles.container}>
      <ThemedHeader
        leftAccessory={
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <ArrowLeft size={22} color={colors.text.onDark} />
          </TouchableOpacity>
        }
        icon={<Plus size={22} color={colors.text.onDark} />}
        title="Create Alert"
        subtitle="Issue a new disaster alert"
      />

      <KeyboardAvoidingView
        style={styles.keyboardAvoid}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView style={styles.content} contentContainerStyle={styles.scrollContent}>
          <Card>
          <Input
            label="Alert Title *"
            placeholder="e.g., Major Flood Warning"
            value={title}
            onChangeText={setTitle}
          />

          <Text style={styles.label}>City *</Text>
          <TouchableOpacity style={styles.cityBtn} onPress={() => setCityModalOpen(true)} activeOpacity={0.9}>
            <Text style={styles.cityBtnText}>{city}</Text>
          </TouchableOpacity>

          <Modal visible={cityModalOpen} transparent animationType="fade" onRequestClose={() => setCityModalOpen(false)}>
            <Pressable style={styles.modalBackdrop} onPress={() => setCityModalOpen(false)}>
              <Pressable style={styles.modalCard} onPress={() => {}}>
                <Text style={styles.modalTitle}>Select City</Text>
                <ScrollView>
                  {CITIES.map((c) => (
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

          <Input
            label="Description *"
            placeholder="Describe the disaster situation..."
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={4}
            style={styles.textArea}
          />

          <Text style={styles.label}>Category *</Text>
          <View style={styles.buttonGrid}>
            {CATEGORIES.map((cat) => (
              <TouchableOpacity
                key={cat}
                style={[
                  styles.categoryButton,
                  category === cat && styles.categoryButtonActive,
                ]}
                onPress={() => setCategory(cat)}
              >
                <Text
                  style={[
                    styles.categoryButtonText,
                    category === cat &&
                      styles.categoryButtonTextActive,
                  ]}
                >
                  {cat.charAt(0).toUpperCase() + cat.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>Severity *</Text>
          <View style={styles.buttonGrid}>
            {SEVERITIES.map((sev) => (
              <TouchableOpacity
                key={sev}
                style={[
                  styles.severityButton,
                  severity === sev && styles.severityButtonActive,
                ]}
                onPress={() => setSeverity(sev)}
              >
                <Text
                  style={[
                    styles.severityButtonText,
                    severity === sev &&
                      styles.severityButtonTextActive,
                  ]}
                >
                  {sev.charAt(0).toUpperCase() + sev.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Input
            label="Latitude *"
            placeholder="e.g., 28.6139"
            value={latitude}
            onChangeText={setLatitude}
            keyboardType="decimal-pad"
          />

          <Input
            label="Longitude *"
            placeholder="e.g., 77.2090"
            value={longitude}
            onChangeText={setLongitude}
            keyboardType="decimal-pad"
          />

          <Input
            label="Affected Radius (km)"
            placeholder="e.g., 5"
            value={radius}
            onChangeText={setRadius}
            keyboardType="decimal-pad"
          />

          <Button
            title="Create Alert"
            onPress={handleCreateAlert}
            loading={loading}
            style={styles.button}
          />
          </Card>
        </ScrollView>
      </KeyboardAvoidingView>
    </ThemedScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F6F7FB',
  cityBtn: {
    backgroundColor: colors.bg.surface,
    borderWidth: 2,
    borderColor: colors.border.light,
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 12,
    marginBottom: spacing[16],
  },
  cityBtnText: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.semibold,
    color: colors.text.primary,
  },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', padding: spacing[20], justifyContent: 'center' },
  modalCard: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: spacing[16], maxHeight: '80%' },
  modalTitle: { fontSize: typography.size.md, fontWeight: typography.weight.bold, color: colors.text.primary, marginBottom: spacing[12] },
  modalOption: { paddingVertical: spacing[12], borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  modalOptionText: { fontSize: typography.size.sm, color: colors.text.primary },
  },
  keyboardAvoid: { flex: 1 },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing[20],
    paddingTop: spacing[16],
  },
  label: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.semibold,
    color: colors.text.primary,
    marginBottom: spacing[12],
    marginTop: spacing[8],
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  buttonGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[8],
    marginBottom: spacing[16],
  },
  categoryButton: {
    flex: 1,
    minWidth: '45%',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: colors.border.light,
    backgroundColor: colors.bg.surface,
  },
  categoryButtonActive: {
    borderColor: colors.brand.red,
    backgroundColor: 'rgba(211,47,47,0.08)',
  },
  categoryButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.text.secondary,
    textAlign: 'center',
  },
  categoryButtonTextActive: {
    color: colors.brand.red,
  },
  severityButton: {
    flex: 1,
    minWidth: '45%',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: colors.border.light,
    backgroundColor: colors.bg.surface,
  },
  severityButtonActive: {
    borderColor: colors.brand.amber,
    backgroundColor: 'rgba(245,158,11,0.10)',
  },
  severityButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.text.secondary,
    textAlign: 'center',
  },
  severityButtonTextActive: {
    color: colors.brand.amber,
  },
  button: {
    marginTop: 16,
  },
});
