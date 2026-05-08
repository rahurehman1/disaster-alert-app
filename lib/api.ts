import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

const TOKEN_KEY = 'auth_token';

export async function setAuthToken(token: string | null) {
  if (!token) {
    await AsyncStorage.removeItem(TOKEN_KEY);
    return;
  }
  await AsyncStorage.setItem(TOKEN_KEY, token);
}

export async function getAuthToken() {
  return AsyncStorage.getItem(TOKEN_KEY);
}

function getBaseUrl() {
  const base = process.env.EXPO_PUBLIC_API_URL;
  if (!base) {
    throw new Error('EXPO_PUBLIC_API_URL is not set');
  }

  const normalized = base.replace(/\/$/, '');

  // Expo Go on a physical device cannot reach your computer via "localhost".
  // If the configured base URL is localhost on native, attempt to use the Expo host IP.
  if (Platform.OS !== 'web' && /(localhost|127\.0\.0\.1)/i.test(normalized)) {
    const hostUri = Constants.expoConfig?.hostUri;
    const ip = hostUri ? hostUri.split(':')[0] : null;
    if (ip) {
      try {
        const u = new URL(normalized);
        return `${u.protocol}//${ip}:${u.port || '4000'}`;
      } catch {
        return `http://${ip}:4000`;
      }
    }
  }

  return normalized;
}

export async function apiFetch(path: string, init: RequestInit = {}) {
  const token = await getAuthToken();
  const headers = new Headers(init.headers);
  headers.set('Content-Type', 'application/json');
  if (token) headers.set('Authorization', `Bearer ${token}`);

  const res = await fetch(`${getBaseUrl()}${path.startsWith('/') ? '' : '/'}${path}`, {
    ...init,
    headers,
  });

  const text = await res.text();
  let json: any = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = null;
  }

  if (!res.ok) {
    const msg = json?.message || json?.error || res.statusText || 'Request failed';
    const err: any = new Error(msg);
    err.status = res.status;
    err.body = json;
    throw err;
  }

  return json;
}
