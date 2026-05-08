import React, { createContext, useContext, useEffect, useState } from 'react';
import { apiFetch, getAuthToken, setAuthToken } from '@/lib/api';
import { UserRole } from '@/types/database';

interface Profile {
  id: string;
  email: string;
  full_name: string;
  phone_number?: string;
  role: UserRole;
  avatar_url?: string;
  city?: string;
  headquarters?: string;
  base_latitude?: number;
  base_longitude?: number;
  service_types?: string[];
  created_at: string;
  updated_at: string;
}

interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  phoneNumber?: string;
  role: UserRole;
  avatarUrl?: string;
  city?: string;
  headquarters?: string;
  baseLatitude?: number;
  baseLongitude?: number;
  serviceTypes?: string[];
  created_at: string;
  updated_at: string;
}

interface RescueTeamSignupMeta {
  city?: string;
  headquarters?: string;
  base_latitude?: number;
  base_longitude?: number;
  service_types?: string[];
}

interface AuthContextType {
  session: null;
  user: AuthUser | null;
  profile: Profile | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, fullName: string, phone: string, role: string, meta?: RescueTeamSignupMeta) => Promise<void>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session] = useState<null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const toProfile = (u: AuthUser): Profile => ({
    id: u.id,
    email: u.email,
    full_name: u.fullName,
    phone_number: u.phoneNumber,
    role: u.role,
    avatar_url: u.avatarUrl,
    city: u.city,
    headquarters: u.headquarters,
    base_latitude: u.baseLatitude,
    base_longitude: u.baseLongitude,
    service_types: u.serviceTypes,
    created_at: u.created_at,
    updated_at: u.updated_at,
  });

  useEffect(() => {
    (async () => {
      try {
        const token = await getAuthToken();
        if (!token) {
          setUser(null);
          setProfile(null);
          return;
        }

        const res = await apiFetch('/auth/me');
        const u = res?.user as AuthUser;
        setUser(u);
        setProfile(toProfile(u));
      } catch (error) {
        await setAuthToken(null);
        setUser(null);
        setProfile(null);
        console.error('Error restoring session:', error);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const loadProfile = async (userId: string) => {
    try {
      const res = await apiFetch('/auth/me');
      const u = res?.user as AuthUser;
      if (!u || u.id !== userId) {
        throw new Error('Profile mismatch');
      }
      setUser(u);
      setProfile(toProfile(u));
    } catch (error) {
      console.error('Error loading profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const signIn = async (email: string, password: string) => {
    const res = await apiFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    const token = res?.token as string;
    const u = res?.user as AuthUser;
    await setAuthToken(token);
    setUser(u);
    setProfile(toProfile(u));
  };

  const signUp = async (
    email: string,
    password: string,
    fullName: string,
    phone: string,
    role: string,
    meta?: RescueTeamSignupMeta
  ) => {
    const res = await apiFetch('/auth/signup', {
      method: 'POST',
      body: JSON.stringify({
        email,
        password,
        full_name: fullName,
        phone_number: phone,
        role,
        ...(meta || {}),
      }),
    });

    const token = res?.token as string;
    const u = res?.user as AuthUser;
    await setAuthToken(token);
    setUser(u);
    setProfile(toProfile(u));
  };

  const signOut = async () => {
    await setAuthToken(null);
    setUser(null);
    setProfile(null);
  };

  const refreshProfile = async () => {
    if (user) {
      await loadProfile(user.id);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        profile,
        loading,
        signIn,
        signUp,
        signOut,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
