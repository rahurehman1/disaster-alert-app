import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  TouchableOpacity,
  Dimensions,
  TextInput,
  Modal,
  Pressable,
  Animated,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import { 
  Shield, 
  User, 
  Phone, 
  Mail, 
  Lock, 
  ArrowLeft,
  Flame,
  Droplets,
  Wind,
  Zap,
  AlertTriangle,
  MapPin,
} from 'lucide-react-native';
import * as Location from 'expo-location';
import { LinearGradient } from 'expo-linear-gradient';

const { width, height } = Dimensions.get('window');

export default function SignupScreen() {
  const router = useRouter();
  const { signUp } = useAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState<'public_user' | 'rescue_team'>('public_user');
  const [loading, setLoading] = useState(false);

  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  
  // Disaster icon animations
  const fireAnim = useRef(new Animated.Value(0)).current;
  const waterAnim = useRef(new Animated.Value(0)).current;
  const windAnim = useRef(new Animated.Value(0)).current;
  const zapAnim = useRef(new Animated.Value(0)).current;
  const boomAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;

  const CITIES = ['Karachi', 'Hyderabad', 'Lahore', 'Islamabad', 'Quetta', 'Peshawar'];
  const [city, setCity] = useState(CITIES[1]);
  const [cityModalOpen, setCityModalOpen] = useState(false);
  const [headquarters, setHeadquarters] = useState('');
  const [baseLatitude, setBaseLatitude] = useState<number | null>(null);
  const [baseLongitude, setBaseLongitude] = useState<number | null>(null);
  const [servicesModalOpen, setServicesModalOpen] = useState(false);
  const [serviceTypes, setServiceTypes] = useState<string[]>([]);

  const serviceOptions = [
    'Rescue 1122',
    'Pakistan Police (15)',
    'Fire Brigade (16)',
    'Edhi Foundation (115)',
    'Chhipa Welfare Association (1020)',
    'Motorway Police (130)',
    'Pakistan Railway Police (1333)',
  ];

  // Rotation interpolation
  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg']
  });

  useEffect(() => {
    // Main content fade in
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      })
    ]).start();

    // Fire animation (pulsing and flickering)
    Animated.loop(
      Animated.sequence([
        Animated.timing(fireAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(fireAnim, {
          toValue: 0.5,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(fireAnim, {
          toValue: 0.8,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(fireAnim, {
          toValue: 0.3,
          duration: 200,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Water animation (flowing)
    Animated.loop(
      Animated.sequence([
        Animated.timing(waterAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(waterAnim, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Wind animation (swaying)
    Animated.loop(
      Animated.sequence([
        Animated.timing(windAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(windAnim, {
          toValue: -1,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Zap animation (quick flashes)
    Animated.loop(
      Animated.sequence([
        Animated.timing(zapAnim, {
          toValue: 1,
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.timing(zapAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(zapAnim, {
          toValue: 1,
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.timing(zapAnim, {
          toValue: 0,
          duration: 500,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Boom animation (explosions)
    Animated.loop(
      Animated.sequence([
        Animated.timing(boomAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(boomAnim, {
          toValue: 0.3,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.delay(2000),
      ])
    ).start();

    // Continuous rotation
    Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 10000,
        useNativeDriver: true,
      })
    ).start();

  }, []);

  // Background disaster elements component
  const DisasterBackground = () => {
    // Fire icons positions
    const firePositions = [
      { top: '5%', left: '2%', size: 36, color: '#EF4444' },
      { top: '12%', right: '5%', size: 28, color: '#F97316' },
      { bottom: '15%', left: '8%', size: 32, color: '#DC2626' },
      { top: '45%', right: '10%', size: 24, color: '#F59E0B' },
    ];

    // Water droplets positions
    const waterPositions = [
      { top: '18%', right: '12%', size: 24, color: '#3B82F6' },
      { bottom: '25%', right: '15%', size: 20, color: '#60A5FA' },
      { top: '35%', left: '15%', size: 28, color: '#2563EB' },
      { bottom: '40%', left: '20%', size: 22, color: '#1E40AF' },
    ];

    // Wind swirls positions
    const windPositions = [
      { top: '8%', left: '25%', size: 40, color: '#94A3B8' },
      { bottom: '20%', right: '20%', size: 32, color: '#64748B' },
      { top: '55%', left: '35%', size: 36, color: '#475569' },
      { bottom: '60%', right: '5%', size: 28, color: '#334155' },
    ];

    // Boom explosions positions
    const boomPositions = [
      { top: '30%', right: '8%', size: 48, color: '#F59E0B' },
      { bottom: '12%', left: '30%', size: 44, color: '#F97316' },
      { top: '70%', right: '25%', size: 52, color: '#DC2626' },
      { bottom: '50%', left: '5%', size: 40, color: '#EA580C' },
    ];

    return (
      <View style={StyleSheet.absoluteFill}>
        {/* Fire animations */}
        {firePositions.map((pos, index) => (
          <Animated.View
            key={`fire-${index}`}
            style={[
              styles.disasterIcon,
              {
                top: pos.top,
                left: pos.left,
                right: pos.right,
                bottom: pos.bottom,
                opacity: fireAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.2, 0.6],
                }),
                transform: [
                  {
                    scale: fireAnim.interpolate({
                      inputRange: [0, 0.5, 1],
                      outputRange: [0.8, 1.3, 0.8],
                    }),
                  },
                  {
                    rotate: fireAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: ['-8deg', '8deg'],
                    }),
                  },
                ],
              },
            ]}
          >
            <Flame size={pos.size} color={pos.color} />
          </Animated.View>
        ))}

        {/* Water animations */}
        {waterPositions.map((pos, index) => (
          <Animated.View
            key={`water-${index}`}
            style={[
              styles.disasterIcon,
              {
                top: pos.top,
                left: pos.left,
                right: pos.right,
                bottom: pos.bottom,
                opacity: waterAnim.interpolate({
                  inputRange: [0, 0.5, 1],
                  outputRange: [0.2, 0.6, 0.2],
                }),
                transform: [
                  {
                    translateY: waterAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0, 25],
                    }),
                  },
                  {
                    translateX: waterAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0, 15],
                    }),
                  },
                ],
              },
            ]}
          >
            <Droplets size={pos.size} color={pos.color} />
          </Animated.View>
        ))}

        {/* Wind animations */}
        {windPositions.map((pos, index) => (
          <Animated.View
            key={`wind-${index}`}
            style={[
              styles.disasterIcon,
              {
                top: pos.top,
                left: pos.left,
                right: pos.right,
                bottom: pos.bottom,
                opacity: 0.4,
                transform: [
                  {
                    translateX: windAnim.interpolate({
                      inputRange: [-1, 1],
                      outputRange: [-40, 40],
                    }),
                  },
                  {
                    rotate: windAnim.interpolate({
                      inputRange: [-1, 1],
                      outputRange: ['-15deg', '15deg'],
                    }),
                  },
                ],
              },
            ]}
          >
            <Wind size={pos.size} color={pos.color} />
          </Animated.View>
        ))}

        {/* Boom/Explosion animations */}
        {boomPositions.map((pos, index) => (
          <Animated.View
            key={`boom-${index}`}
            style={[
              styles.disasterIcon,
              {
                top: pos.top,
                left: pos.left,
                right: pos.right,
                bottom: pos.bottom,
                opacity: boomAnim,
                transform: [
                  {
                    scale: boomAnim.interpolate({
                      inputRange: [0.3, 1],
                      outputRange: [1, 2],
                    }),
                  },
                  {
                    rotate: boomAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: ['0deg', '60deg'],
                    }),
                  },
                ],
              },
            ]}
          >
            <View style={styles.boomContainer}>
              <Zap size={pos.size} color={pos.color} />
              <Animated.View 
                style={[
                  styles.boomRing, 
                  { 
                    borderColor: pos.color,
                    transform: [
                      {
                        scale: boomAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [1, 2],
                        }),
                      },
                    ],
                    opacity: boomAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0.3, 0],
                    }),
                  }
                ]} 
              />
            </View>
          </Animated.View>
        ))}

        {/* Rotating Alert Icons */}
        <Animated.View style={[styles.emergencyCorner, { transform: [{ rotate: spin }] }]}>
          <AlertTriangle size={24} color="#EF4444" />
        </Animated.View>

        <Animated.View style={[styles.emergencyCorner2, { transform: [{ rotate: spin }] }]}>
          <AlertTriangle size={20} color="#F59E0B" />
        </Animated.View>

        {/* Floating particles */}
        {[...Array(12)].map((_, i) => (
          <Animated.View
            key={`particle-${i}`}
            style={[
              styles.particle,
              {
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                backgroundColor: [
                  '#EF4444', '#3B82F6', '#F59E0B', '#94A3B8', 
                  '#DC2626', '#2563EB', '#D97706', '#64748B'
                ][i % 8],
                opacity: zapAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.1, 0.3],
                }),
              },
            ]}
          />
        ))}
      </View>
    );
  };

  const getReadableErrorMessage = (error: any) => {
    const raw = String(error?.message ?? error);
    if (raw.includes('Failed to fetch')) {
      return 'Network error: Please check your internet connection/DNS and try again.';
    }
    return error?.message || 'Could not create account';
  };

  const handleSignup = async () => {
    if (!fullName || !email || !phone || !password || !confirmPassword) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    if (role === 'rescue_team') {
      if (!city.trim() || !headquarters.trim()) {
        Alert.alert('Error', 'Please provide your city and headquarters');
        return;
      }
      if (!baseLatitude || !baseLongitude) {
        Alert.alert('Error', 'Please set your base location (Use Current Location)');
        return;
      }
      if (!serviceTypes.length) {
        Alert.alert('Error', 'Please select at least 1 service type');
        return;
      }
    }

    if (password !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }

    if (password.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    
    // Pulse animation when loading
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.1,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
      ])
    ).start();

    try {
      await signUp(email, password, fullName, phone, role, role === 'rescue_team'
        ? {
            city: city.trim(),
            headquarters: headquarters.trim(),
            base_latitude: baseLatitude ?? undefined,
            base_longitude: baseLongitude ?? undefined,
            service_types: serviceTypes,
          }
        : undefined);
      Alert.alert('Success', 'Account created successfully!', [
        { text: 'OK', onPress: () => router.replace('/auth/login') },
      ]);
    } catch (error: any) {
      Alert.alert('Signup Failed', getReadableErrorMessage(error));
      pulseAnim.setValue(1);
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient
      colors={['#0C4A6E', '#0369A1', '#0284C7']}
      style={styles.container}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
    >
      {/* Disaster background animations */}
      <DisasterBackground />

      <KeyboardAvoidingView
        style={styles.keyboardAvoid}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Back Button with animation */}
          <Animated.View style={{ opacity: fadeAnim }}>
            <TouchableOpacity 
              style={styles.backButton}
              onPress={() => router.back()}
            >
              <ArrowLeft size={24} color="#FFFFFF" />
            </TouchableOpacity>
          </Animated.View>

          {/* Header Section with animation */}
          <Animated.View 
            style={[
              styles.header,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }]
              }
            ]}
          >
            <View style={styles.logoContainer}>
              <LinearGradient
                colors={['#F59E0B', '#D97706']}
                style={styles.logoBackground}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <Shield size={48} color="#FFFFFF" />
              </LinearGradient>
            </View>
            
            <Text style={styles.title}>Join SafeGuard</Text>
            <Text style={styles.subtitle}>Create your emergency response account</Text>
          </Animated.View>

          {/* Form Section with animation */}
          <Animated.View 
            style={[
              styles.form,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }]
              }
            ]}
          >
            {/* Full Name Input */}
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Full Name</Text>
              <View style={styles.inputWrapper}>
                <View style={styles.iconContainer}>
                  <User size={20} color="#FFFFFF" />
                </View>
                <TextInput
                  placeholder="Enter your full name"
                  placeholderTextColor="#94A3B8"
                  style={styles.input}
                  value={fullName}
                  onChangeText={setFullName}
                  autoCapitalize="words"
                />
              </View>
            </View>

            {/* Email Input */}
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Email Address</Text>
              <View style={styles.inputWrapper}>
                <View style={styles.iconContainer}>
                  <Mail size={20} color="#FFFFFF" />
                </View>
                <TextInput
                  placeholder="Enter your email"
                  placeholderTextColor="#94A3B8"
                  style={styles.input}
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>
            </View>

            {/* Phone Input */}
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Phone Number</Text>
              <View style={styles.inputWrapper}>
                <View style={styles.iconContainer}>
                  <Phone size={20} color="#FFFFFF" />
                </View>
                <TextInput
                  placeholder="Enter your phone number"
                  placeholderTextColor="#94A3B8"
                  style={styles.input}
                  value={phone}
                  onChangeText={setPhone}
                  keyboardType="phone-pad"
                  autoCorrect={false}
                />
              </View>
            </View>

            {/* Password Input */}
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Password</Text>
              <View style={styles.inputWrapper}>
                <View style={styles.iconContainer}>
                  <Lock size={20} color="#FFFFFF" />
                </View>
                <TextInput
                  placeholder="Enter your password"
                  placeholderTextColor="#94A3B8"
                  style={styles.input}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>
            </View>

            {/* Confirm Password Input */}
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Confirm Password</Text>
              <View style={styles.inputWrapper}>
                <View style={styles.iconContainer}>
                  <Lock size={20} color="#FFFFFF" />
                </View>
                <TextInput
                  placeholder="Confirm your password"
                  placeholderTextColor="#94A3B8"
                  style={styles.input}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>
            </View>

            {/* Account Type Selection */}
            <View style={styles.roleSection}>
              <Text style={styles.roleLabel}>Account Type</Text>
              <View style={styles.roleContainer}>
                <TouchableOpacity
                  style={[
                    styles.roleOption,
                    role === 'public_user' && styles.roleOptionActive,
                  ]}
                  onPress={() => setRole('public_user')}
                >
                  <Animated.View style={{ transform: [{ scale: role === 'public_user' ? pulseAnim : 1 }] }}>
                    <View style={styles.roleIconContainer}>
                      <User size={24} color={role === 'public_user' ? '#F59E0B' : '#FFFFFF'} />
                    </View>
                  </Animated.View>
                  <Text
                    style={[
                      styles.roleText,
                      role === 'public_user' && styles.roleTextActive,
                    ]}
                  >
                    Public User
                  </Text>
                  <Text style={styles.roleDescription}>
                    Receive alerts and send SOS
                  </Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={[
                    styles.roleOption,
                    role === 'rescue_team' && styles.roleOptionActive,
                  ]}
                  onPress={() => setRole('rescue_team')}
                >
                  <Animated.View style={{ transform: [{ scale: role === 'rescue_team' ? pulseAnim : 1 }] }}>
                    <View style={styles.roleIconContainer}>
                      <Shield size={24} color={role === 'rescue_team' ? '#F59E0B' : '#FFFFFF'} />
                    </View>
                  </Animated.View>
                  <Text
                    style={[
                      styles.roleText,
                      role === 'rescue_team' && styles.roleTextActive,
                    ]}
                  >
                    Rescue Team
                  </Text>
                  <Text style={styles.roleDescription}>
                    Respond to emergencies
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {role === 'rescue_team' && (
              <>
                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>City</Text>
                  <TouchableOpacity
                    style={[styles.inputWrapper, styles.selectWrapper]}
                    onPress={() => setCityModalOpen(true)}
                    activeOpacity={0.9}
                  >
                    <View style={styles.iconContainer}>
                      <MapPin size={20} color="#FFFFFF" />
                    </View>
                    <Text style={styles.selectText} numberOfLines={1}>
                      {city}
                    </Text>
                  </TouchableOpacity>
                </View>

                <Modal
                  visible={cityModalOpen}
                  transparent
                  animationType="fade"
                  onRequestClose={() => setCityModalOpen(false)}
                >
                  <Pressable style={styles.modalBackdrop} onPress={() => setCityModalOpen(false)}>
                    <View style={styles.modalCard}>
                      <Text style={styles.modalTitle}>Select City</Text>
                      {CITIES.map((opt) => (
                        <TouchableOpacity
                          key={opt}
                          style={[styles.modalOption, opt === city && styles.modalOptionSelected]}
                          onPress={() => {
                            setCity(opt);
                            setCityModalOpen(false);
                          }}
                        >
                          <Text style={styles.modalOptionText}>
                            {opt === city ? `✓ ${opt}` : opt}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </Pressable>
                </Modal>

                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>Headquarters / Base Name</Text>
                  <View style={styles.inputWrapper}>
                    <View style={styles.iconContainer}>
                      <MapPin size={20} color="#FFFFFF" />
                    </View>
                    <TextInput
                      placeholder="e.g. Rescue 1122 HQ"
                      placeholderTextColor="#94A3B8"
                      style={styles.input}
                      value={headquarters}
                      onChangeText={setHeadquarters}
                      autoCapitalize="words"
                    />
                  </View>
                </View>

                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>Services You Handle</Text>
                  <TouchableOpacity
                    style={[styles.inputWrapper, styles.selectWrapper]}
                    onPress={() => setServicesModalOpen(true)}
                    activeOpacity={0.9}
                  >
                    <View style={styles.iconContainer}>
                      <Shield size={20} color="#FFFFFF" />
                    </View>
                    <Text style={styles.selectText} numberOfLines={2}>
                      {serviceTypes.length ? serviceTypes.join(', ') : 'Select services'}
                    </Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>Base Location</Text>
                  <View style={styles.baseRow}>
                    <View style={[styles.inputWrapper, styles.baseCoord]}>
                      <View style={styles.iconContainer}>
                        <MapPin size={20} color="#FFFFFF" />
                      </View>
                      <Text style={styles.baseCoordText}>
                        {baseLatitude && baseLongitude
                          ? `${baseLatitude.toFixed(5)}, ${baseLongitude.toFixed(5)}`
                          : 'Not set'}
                      </Text>
                    </View>
                    <TouchableOpacity
                      style={styles.baseBtn}
                      onPress={async () => {
                        try {
                          const { status } = await Location.requestForegroundPermissionsAsync();
                          if (status !== 'granted') {
                            Alert.alert('Permission Required', 'Please allow location access to set base location');
                            return;
                          }
                          const loc = await Location.getCurrentPositionAsync({});
                          setBaseLatitude(loc.coords.latitude);
                          setBaseLongitude(loc.coords.longitude);
                        } catch {
                          Alert.alert('Error', 'Could not fetch current location');
                        }
                      }}
                    >
                      <Text style={styles.baseBtnText}>Use Current</Text>
                    </TouchableOpacity>
                  </View>
                </View>

                <Modal
                  visible={servicesModalOpen}
                  transparent
                  animationType="fade"
                  onRequestClose={() => setServicesModalOpen(false)}
                >
                  <Pressable style={styles.modalBackdrop} onPress={() => setServicesModalOpen(false)}>
                    <View style={[styles.modalCard, styles.modalCardLarge]}>
                      <Text style={styles.modalTitle}>Select Services</Text>
                      <ScrollView style={styles.modalScroll}>
                        {serviceOptions.map((opt) => {
                          const selected = serviceTypes.includes(opt);
                          return (
                            <TouchableOpacity
                              key={opt}
                              style={[styles.modalOption, selected && styles.modalOptionSelected]}
                              onPress={() => {
                                setServiceTypes((prev) =>
                                  prev.includes(opt) ? prev.filter((x) => x !== opt) : [...prev, opt]
                                );
                              }}
                            >
                              <Text style={styles.modalOptionText}>
                                {selected ? `✓ ${opt}` : opt}
                              </Text>
                            </TouchableOpacity>
                          );
                        })}
                      </ScrollView>
                      <TouchableOpacity
                        style={styles.modalDone}
                        onPress={() => setServicesModalOpen(false)}
                      >
                        <Text style={styles.modalDoneText}>Done</Text>
                      </TouchableOpacity>
                    </View>
                  </Pressable>
                </Modal>
              </>
            )}

            {/* Create Account Button with animation */}
            <Animated.View style={{ transform: [{ scale: loading ? pulseAnim : 1 }] }}>
              <TouchableOpacity 
                style={[styles.primaryButton, loading && styles.primaryButtonDisabled]}
                onPress={handleSignup}
                disabled={loading}
              >
                <LinearGradient
                  colors={loading ? ['#94A3B8', '#64748B'] : ['#F59E0B', '#D97706']}
                  style={styles.buttonGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                >
                  {loading ? (
                    <Text style={styles.primaryButtonText}>Creating Account...</Text>
                  ) : (
                    <>
                      <Shield size={20} color="#FFFFFF" />
                      <Text style={styles.primaryButtonText}>Create Account</Text>
                    </>
                  )}
                </LinearGradient>
              </TouchableOpacity>
            </Animated.View>

            {/* Sign In Link */}
            <TouchableOpacity 
              style={styles.signinLink}
              onPress={() => router.push('/auth/login')}
            >
              <Text style={styles.signinText}>
                Already have an account? <Text style={styles.signinHighlight}>Sign In</Text>
              </Text>
            </TouchableOpacity>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Emergency Footer Banner */}
      <Animated.View 
        style={[
          styles.emergencyBanner,
          {
            opacity: fadeAnim,
            transform: [
              {
                translateY: waterAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0, -5],
                }),
              },
            ],
          },
        ]}
      >
        <AlertTriangle size={16} color="#FFFFFF" />
        <Text style={styles.emergencyText}>24/7 Emergency Support: 911</Text>
      </Animated.View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardAvoid: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 40,
  },
  backButton: {
    position: 'absolute',
    top: 0,
    left: 0,
    zIndex: 10,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
    marginTop: 20,
  },
  logoContainer: {
    marginBottom: 20,
  },
  logoBackground: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#F59E0B',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 10,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 8,
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#E2E8F0',
    fontWeight: '500',
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  form: {
    width: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 24,
    padding: 24,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  inputContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 8,
    marginLeft: 4,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.25)',
    borderRadius: 12,
    overflow: 'hidden',
  },
  iconContainer: {
    paddingLeft: 16,
    paddingRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    paddingVertical: 14,
    paddingRight: 16,
    fontSize: 16,
    color: '#FFFFFF',
  },
  roleSection: {
    marginBottom: 30,
  },
  roleLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 12,
    marginLeft: 4,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  roleContainer: {
    gap: 12,
  },
  roleOption: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 16,
    padding: 20,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
  roleOptionActive: {
    borderColor: '#F59E0B',
    backgroundColor: 'rgba(245, 158, 11, 0.2)',
  },
  roleIconContainer: {
    marginBottom: 12,
  },
  roleText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  roleTextActive: {
    color: '#F59E0B',
  },
  roleDescription: {
    fontSize: 12,
    color: '#CBD5E1',
    fontWeight: '500',
  },
  primaryButton: {
    borderRadius: 16,
    overflow: 'hidden',
    marginTop: 8,
    marginBottom: 20,
    shadowColor: '#F59E0B',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  primaryButtonDisabled: {
    opacity: 0.7,
  },
  buttonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
    gap: 12,
  },
  primaryButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  signinLink: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  signinText: {
    fontSize: 16,
    color: '#CBD5E1',
    fontWeight: '500',
  },
  signinHighlight: {
    color: '#F59E0B',
    fontWeight: '700',
  },
  selectWrapper: {
    paddingVertical: 0,
    paddingHorizontal: 0,
  },
  selectText: {
    flex: 1,
    fontSize: 16,
    color: '#FFFFFF',
    paddingVertical: 14,
    paddingRight: 16,
  },
  baseRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
  },
  baseCoord: {
    flex: 1,
    paddingVertical: 0,
    paddingHorizontal: 0,
  },
  baseCoordText: {
    flex: 1,
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: '600',
    paddingVertical: 14,
    paddingRight: 16,
  },
  baseBtn: {
    backgroundColor: '#F59E0B',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderWidth: 2,
    borderColor: '#D97706',
  },
  baseBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    padding: 20,
    justifyContent: 'center',
  },
  modalCard: {
    backgroundColor: '#0B3B57',
    borderRadius: 16,
    padding: 20,
    borderWidth: 2,
    borderColor: '#F59E0B',
    maxHeight: '80%',
  },
  modalCardLarge: {
    maxHeight: '70%',
  },
  modalScroll: {
    maxHeight: 400,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 16,
    textAlign: 'center',
  },
  modalOption: {
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  modalOptionSelected: {
    backgroundColor: 'rgba(245, 158, 11, 0.2)',
    borderRadius: 10,
  },
  modalOptionText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
  modalDone: {
    backgroundColor: '#F59E0B',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 20,
  },
  modalDoneText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
  // Animation styles
  disasterIcon: {
    position: 'absolute',
    zIndex: 1,
  },
  boomContainer: {
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  boomRing: {
    position: 'absolute',
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 2,
    opacity: 0.3,
  },
  particle: {
    position: 'absolute',
    width: 6,
    height: 6,
    borderRadius: 3,
    zIndex: 1,
  },
  emergencyCorner: {
    position: 'absolute',
    top: 20,
    right: 20,
    zIndex: 2,
    opacity: 0.3,
  },
  emergencyCorner2: {
    position: 'absolute',
    bottom: 80,
    left: 20,
    zIndex: 2,
    opacity: 0.2,
  },
  emergencyBanner: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(239, 68, 68, 0.9)',
    borderRadius: 30,
    paddingVertical: 12,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: '#EF4444',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    zIndex: 10,
  },
  emergencyText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
});