import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Card } from './Card';
import { DisasterAlert } from '@/types/database';
import { AlertTriangle, Flame, Droplets, Wind, Car } from 'lucide-react-native';

interface DisasterAlertCardProps {
  alert: DisasterAlert;
  onPress?: () => void;
}

export function DisasterAlertCard({ alert, onPress }: DisasterAlertCardProps) {
  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return '#C62828';
      case 'high':
        return '#D32F2F';
      case 'medium':
        return '#F57C00';
      case 'low':
        return '#FBC02D';
      default:
        return '#757575';
    }
  };

  const getCategoryIcon = (category: string) => {
    const iconProps = { size: 24, color: '#fff' };
    switch (category) {
      case 'fire':
        return <Flame {...iconProps} />;
      case 'flood':
        return <Droplets {...iconProps} />;
      case 'storm':
        return <Wind {...iconProps} />;
      case 'accident':
        return <Car {...iconProps} />;
      default:
        return <AlertTriangle {...iconProps} />;
    }
  };

  const content = (
    <Card style={styles.card}>
      <View style={styles.header}>
        <View
          style={[
            styles.iconContainer,
            { backgroundColor: getSeverityColor(alert.severity) },
          ]}
        >
          {getCategoryIcon(alert.category)}
        </View>
        <View style={styles.headerText}>
          <Text style={styles.title}>{alert.title}</Text>
          <Text style={styles.category}>
            {alert.category.toUpperCase()} • {alert.severity.toUpperCase()}
          </Text>
        </View>
      </View>
      <Text style={styles.description} numberOfLines={2}>
        {alert.description}
      </Text>
      <View style={styles.footer}>
        <Text style={styles.status}>{alert.status.toUpperCase()}</Text>
        <Text style={styles.time}>
          {new Date(alert.created_at).toLocaleDateString()}
        </Text>
      </View>
    </Card>
  );

  if (onPress) {
    return <TouchableOpacity onPress={onPress}>{content}</TouchableOpacity>;
  }

  return content;
}

const styles = StyleSheet.create({
  card: {
    marginBottom: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
    marginBottom: 4,
  },
  category: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
  },
  description: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 12,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  status: {
    fontSize: 12,
    fontWeight: '600',
    color: '#2E7D32',
  },
  time: {
    fontSize: 12,
    color: '#999',
  },
});
