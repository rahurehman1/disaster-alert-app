import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  Dimensions,
  Animated,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import { Input } from '@/components/Input';
import { Button } from '@/components/Button';
import { AlertTriangle, Shield, Eye, EyeOff, Flame, Droplets, Wind, Zap } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { TouchableOpacity } from 'react-native-gesture-handler';

const { width, height } = Dimensions.get('window');

export default function LoginScreen() {
  const router = useRouter();
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Animation values
  const fadeAnim = useState(new Animated.Value(0))[0];
  const slideAnim = useState(new Animated.Value(30))[0];
  
  // Disaster icon animations
  const fireAnim = useRef(new Animated.Value(0)).current;
  const waterAnim = useRef(new Animated.Value(0)).current;
  const windAnim = useRef(new Animated.Value(0)).current;
  const zapAnim = useRef(new Animated.Value(0)).current;
  const boomAnim = useRef(new Animated.Value(0)).current;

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

  }, []);

  const getReadableErrorMessage = (error: any) => {
    const raw = String(error?.message ?? error);
    if (raw.includes('Failed to fetch')) {
      return 'Network error: Please check your internet connection/DNS and try again.';
    }
    return error?.message || 'Invalid credentials';
  };

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      await signIn(email, password);
      router.replace('/(tabs)');
    } catch (error: any) {
      Alert.alert('Login Failed', getReadableErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  // Background disaster elements component
  const DisasterBackground = () => {
    // Fire icons (multiple positions)
    const firePositions = [
      { top: '10%', left: '5%', size: 40, color: '#EF4444', delay: 0 },
      { top: '15%', right: '8%', size: 32, color: '#F97316', delay: 200 },
      { bottom: '20%', left: '12%', size: 36, color: '#DC2626', delay: 400 },
    ];

    // Water droplets
    const waterPositions = [
      { top: '25%', right: '15%', size: 28, color: '#3B82F6', delay: 0 },
      { bottom: '30%', right: '10%', size: 24, color: '#60A5FA', delay: 300 },
      { top: '40%', left: '20%', size: 32, color: '#2563EB', delay: 600 },
    ];

    // Wind swirls
    const windPositions = [
      { top: '5%', left: '20%', size: 44, color: '#94A3B8', delay: 0 },
      { bottom: '15%', right: '25%', size: 36, color: '#64748B', delay: 400 },
      { top: '60%', left: '30%', size: 40, color: '#475569', delay: 800 },
    ];

    // Boom explosions
    const boomPositions = [
      { top: '45%', right: '5%', size: 56, color: '#F59E0B', delay: 0 },
      { bottom: '10%', left: '25%', size: 48, color: '#F97316', delay: 500 },
      { top: '70%', right: '20%', size: 52, color: '#DC2626', delay: 1000 },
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
                bottom: pos.bottom,
                left: pos.left,
                right: pos.right,
                opacity: fireAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.3, 1],
                }),
                transform: [
                  {
                    scale: fireAnim.interpolate({
                      inputRange: [0, 0.5, 1],
                      outputRange: [0.8, 1.2, 0.8],
                    }),
                  },
                  {
                    rotate: fireAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: ['-5deg', '5deg'],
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
                bottom: pos.bottom,
                left: pos.left,
                right: pos.right,
                opacity: waterAnim.interpolate({
                  inputRange: [0, 0.5, 1],
                  outputRange: [0.2, 0.8, 0.2],
                }),
                transform: [
                  {
                    translateY: waterAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0, 20],
                    }),
                  },
                  {
                    translateX: waterAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0, 10],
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
                bottom: pos.bottom,
                left: pos.left,
                right: pos.right,
                opacity: 0.6,
                transform: [
                  {
                    translateX: windAnim.interpolate({
                      inputRange: [-1, 1],
                      outputRange: [-30, 30],
                    }),
                  },
                  {
                    rotate: windAnim.interpolate({
                      inputRange: [-1, 1],
                      outputRange: ['-10deg', '10deg'],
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
                bottom: pos.bottom,
                left: pos.left,
                right: pos.right,
                opacity: boomAnim,
                transform: [
                  {
                    scale: boomAnim.interpolate({
                      inputRange: [0.3, 1],
                      outputRange: [1, 1.8],
                    }),
                  },
                  {
                    rotate: boomAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: ['0deg', '45deg'],
                    }),
                  },
                ],
              },
            ]}
          >
            <View style={styles.boomContainer}>
              <Zap size={pos.size} color={pos.color} />
              <View style={[styles.boomRing, { borderColor: pos.color }]} />
            </View>
          </Animated.View>
        ))}

        {/* Additional small particles */}
        {[...Array(8)].map((_, i) => (
          <Animated.View
            key={`particle-${i}`}
            style={[
              styles.particle,
              {
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                backgroundColor: ['#EF4444', '#3B82F6', '#F59E0B', '#94A3B8'][i % 4],
                opacity: zapAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.1, 0.4],
                }),
                transform: [
                  {
                    scale: zapAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [1, 1.5],
                    }),
                  },
                ],
              },
            ]}
          />
        ))}
      </View>
    );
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

      {/* Main content */}
      <KeyboardAvoidingView
        style={styles.keyboardAvoid}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <Animated.View 
            style={[
              styles.content,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }]
              }
            ]}
          >
            {/* Header Section */}
            <View style={styles.header}>
              <LinearGradient
                colors={['#F59E0B', '#D97706']}
                style={styles.iconContainer}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <Shield size={42} color="#FFFFFF" />
              </LinearGradient>
              
              <Text style={styles.title}>SafeGuard</Text>
              <Text style={styles.subtitle}>Emergency Response System</Text>
              
              <View style={styles.welcomeContainer}>
                <Text style={styles.welcomeTitle}>Welcome Back</Text>
                <Text style={styles.welcomeSubtitle}>
                  Sign in to access emergency alerts and resources
                </Text>
              </View>
            </View>

            {/* Form Section */}
            <View style={styles.form}>
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Email Address</Text>
                <Input
                  placeholder="Enter your email"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  style={styles.input}
                  placeholderTextColor="#94A3B8"
                />
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Password</Text>
                <View style={styles.passwordContainer}>
                  <Input
                    placeholder="Enter your password"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!showPassword}
                    style={[styles.input, styles.passwordInput]}
                    placeholderTextColor="#94A3B8"
                  />
                  <TouchableOpacity 
                    style={styles.eyeIcon}
                    onPress={togglePasswordVisibility}
                  >
                    {showPassword ? (
                      <EyeOff size={20} color="#64748B" />
                    ) : (
                      <Eye size={20} color="#64748B" />
                    )}
                  </TouchableOpacity>
                </View>
              </View>

              {/* Login Button */}
              <TouchableOpacity 
                style={styles.loginButton}
                onPress={handleLogin}
                disabled={loading}
              >
                <LinearGradient
                  colors={loading ? ['#94A3B8', '#64748B'] : ['#F59E0B', '#D97706']}
                  style={styles.loginGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                >
                  {loading ? (
                    <Text style={styles.loginButtonText}>Signing In...</Text>
                  ) : (
                    <>
                      <Shield size={20} color="#FFFFFF" />
                      <Text style={styles.loginButtonText}>Sign In</Text>
                    </>
                  )}
                </LinearGradient>
              </TouchableOpacity>

              {/* Divider */}
              <View style={styles.divider}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>or</Text>
                <View style={styles.dividerLine} />
              </View>

              {/* Sign Up Button */}
              <TouchableOpacity 
                style={styles.signupButton}
                onPress={() => router.push('/auth/signup')}
              >
                <Text style={styles.signupButtonText}>Create New Account</Text>
              </TouchableOpacity>

              {/* Footer Text */}
              <Text style={styles.footerText}>
                By continuing, you agree to our Terms of Service and Privacy Policy
              </Text>
            </View>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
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
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 40,
  },
  content: {
    width: '100%',
    maxWidth: 400,
    alignSelf: 'center',
    zIndex: 2,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  iconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#F59E0B',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 10,
  },
  title: {
    fontSize: 36,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 8,
    textShadowColor: 'rgba(0,0,0,0.2)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#E2E8F0',
    fontWeight: '500',
    marginBottom: 24,
  },
  welcomeContainer: {
    alignItems: 'center',
    marginTop: 16,
  },
  welcomeTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  welcomeSubtitle: {
    fontSize: 14,
    color: '#CBD5E1',
    textAlign: 'center',
    lineHeight: 20,
  },
  form: {
    width: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 24,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.2,
    shadowRadius: 24,
    elevation: 12,
  },
  inputContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
    marginLeft: 4,
  },
  input: {
    backgroundColor: '#F8FAFC',
    borderWidth: 2,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: '#1E293B',
  },
  passwordContainer: {
    position: 'relative',
  },
  passwordInput: {
    paddingRight: 56,
  },
  eyeIcon: {
    position: 'absolute',
    right: 10,
    top: 0,
    bottom: 0,
    width: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loginButton: {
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
  loginGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
    gap: 12,
  },
  loginButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 20,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#E2E8F0',
  },
  dividerText: {
    marginHorizontal: 16,
    color: '#64748B',
    fontWeight: '600',
    fontSize: 14,
  },
  signupButton: {
    borderWidth: 2,
    borderColor: '#E2E8F0',
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 24,
    alignItems: 'center',
    marginBottom: 16,
    backgroundColor: '#FFFFFF',
  },
  signupButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#475569',
  },
  footerText: {
    fontSize: 12,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 16,
  },
  // New styles for disaster animations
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
    width: 8,
    height: 8,
    borderRadius: 4,
    zIndex: 1,
  },
});