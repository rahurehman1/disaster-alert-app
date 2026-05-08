export type UserRole = 'public_user' | 'rescue_team' | 'admin';

export type DisasterCategory = 'flood' | 'earthquake' | 'fire' | 'accident' | 'storm' | 'other';
export type DisasterSeverity = 'low' | 'medium' | 'high' | 'critical';
export type DisasterStatus = 'active' | 'resolved' | 'monitoring';

export type SOSStatus = 'pending' | 'in_progress' | 'rescued' | 'cancelled';
export type SOSPriority = 'low' | 'medium' | 'high' | 'critical';

export type VolunteerSkill = 'medical' | 'fire_support' | 'evacuation' | 'food_distribution';

export type RescueCenterType = 'hospital' | 'fire_station' | 'police_station' | 'shelter';
export type RescueCenterStatus = 'operational' | 'full' | 'closed';

export type NotificationType = 'disaster_alert' | 'sos_update' | 'assignment' | 'general';

export interface Profile {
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

export interface DisasterAlert {
  id: string;
  title: string;
  description: string;
  city: string;
  category: DisasterCategory;
  severity: DisasterSeverity;
  latitude: number;
  longitude: number;
  radius_km: number;
  status: DisasterStatus;
  created_by?: string;
  created_at: string;
  updated_at: string;
}

export interface SOSRequest {
  id: string;
  user_id: string;
  danger_type: string;
  description?: string;
  city?: string;
  latitude: number;
  longitude: number;
  address?: string;
  phone_number: string;
  photo_url?: string;
  video_url?: string;
  status: SOSStatus;
  assigned_to?: string;
  priority: SOSPriority;
  created_at: string;
  updated_at: string;
}

export interface LocationTracking {
  id: string;
  sos_request_id: string;
  user_id: string;
  latitude: number;
  longitude: number;
  accuracy?: number;
  timestamp: string;
}

export interface RescueLocation {
  id: string;
  user_id: string;
  latitude: number;
  longitude: number;
  accuracy?: number;
  heading?: number;
  speed?: number;
  updated_at: string;
  created_at: string;
}

export interface RescueUserPublic {
  id: string;
  fullName: string;
  phoneNumber?: string;
  city?: string;
  headquarters?: string;
  serviceTypes?: string[];
}

export interface Volunteer {
  id: string;
  user_id: string;
  skills: VolunteerSkill[];
  availability: boolean;
  verified: boolean;
  created_at: string;
}

export interface RescueCenter {
  id: string;
  name: string;
  type: RescueCenterType;
  city: string;
  latitude: number;
  longitude: number;
  address: string;
  phone_number: string;
  capacity: number;
  current_occupancy: number;
  status: RescueCenterStatus;
  created_at: string;
}

export interface ChatMessage {
  id: string;
  sos_request_id: string;
  sender_id: string;
  message: string;
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  body: string;
  type: NotificationType;
  data: any;
  read: boolean;
  created_at: string;
}
