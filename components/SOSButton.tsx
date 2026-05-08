import React from 'react';
import { TouchableOpacity, Text, StyleSheet, View } from 'react-native';
import { AlertCircle } from 'lucide-react-native';

interface SOSButtonProps {
  onPress: () => void;
}

export function SOSButton({ onPress }: SOSButtonProps) {
  return (
    <TouchableOpacity
      style={styles.button}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <View style={styles.pulse} />
      <View style={styles.content}>
        <AlertCircle size={32} color="#fff" />
        <Text style={styles.text}>SOS</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#D32F2F',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#D32F2F',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  pulse: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    borderRadius: 40,
    backgroundColor: '#D32F2F',
    opacity: 0.3,
  },
  content: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '800',
    marginTop: 4,
  },
});
