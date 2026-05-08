# Disaster Alert & Rescue App

Disaster Alert & Rescue is a full-stack mobile application built with **React Native (Expo)**. It provides real-time disaster alerts, SOS emergency requests, live location tracking, and communication between victims, rescue teams, and administrators.

This repository contains:
- The **mobile app** (Expo Router) in the project root
- An optional **local API server** in `server/` (Express + MongoDB)

## Features

### Core Functionality

**Public Users (Victims)**
- User authentication with email/password
- Receive real-time disaster alerts
- Send one-tap SOS emergency requests with GPS location
- View nearby rescue centers on map
- Live location tracking during emergencies
- Communication with rescue teams

**Rescue Teams**
- Dashboard to view all active SOS requests
- Real-time victim location tracking
- Mark SOS requests as In-Progress, Rescued, or Cancelled
- Filter and manage emergency requests
- Direct communication with victims

**Administrators**
- Create, edit, and delete disaster alerts
- Monitor active disasters on map
- Manage rescue teams and centers
- View comprehensive analytics
- Assign rescue teams to victims

### Technical Features

- Real-time Supabase database integration
- Row-Level Security (RLS) policies for data protection
- Role-based access control
- Location services integration
- Push notifications ready
- Modern UI with responsive design
- Smooth animations and transitions
- Clean code architecture

## Tech Stack

- **Mobile**: React Native, Expo, Expo Router, TypeScript
- **Maps/Location**: `react-native-maps`, `expo-location`
- **Backend (primary)**: Supabase (Auth + Database + Realtime)
- **Backend (optional/local)**: Express, MongoDB, Mongoose (`server/`)

## Project Structure

```
project/
├── app/                          # Expo Router app directory
│   ├── (tabs)/                   # Main tabbed navigation
│   │   ├── index.tsx            # Home - Disaster alerts
│   │   ├── map.tsx              # Map view - Rescue centers
│   │   ├── sos.tsx              # SOS emergency button
│   │   ├── dashboard.tsx        # Rescue team dashboard
│   │   ├── profile.tsx          # User profile
│   │   └── _layout.tsx          # Tab layout config
│   ├── auth/                     # Authentication routes
│   │   ├── login.tsx            # Login screen
│   │   └── signup.tsx           # Registration screen
│   ├── admin/                    # Admin panel routes
│   │   ├── index.tsx            # Admin home
│   │   ├── create-alert.tsx     # Create disaster alert
│   │   ├── alerts.tsx           # Manage alerts
│   │   ├── teams.tsx            # Manage rescue teams
│   │   └── analytics.tsx        # View analytics
│   └── _layout.tsx              # Root layout with auth provider
│
├── components/                   # Reusable React Native components
│   ├── Button.tsx               # Custom button component
│   ├── Card.tsx                 # Card wrapper
│   ├── Input.tsx                # Text input field
│   ├── LoadingSpinner.tsx       # Loading indicator
│   ├── DisasterAlertCard.tsx    # Disaster alert display
│   └── SOSButton.tsx            # Emergency SOS button
│
├── contexts/                     # React context providers
│   └── AuthContext.tsx          # Authentication state management
│
├── lib/                          # Utility libraries
│   ├── supabase.ts              # Supabase client initialization
│   └── seedData.ts              # Sample data seeding
│
├── types/                        # TypeScript type definitions
│   └── database.ts              # Database schema types
│
├── hooks/                        # Custom React hooks
│   └── useFrameworkReady.ts     # Framework initialization hook
│
└── assets/                       # Images and static files
    └── images/
        ├── icon.png
        └── favicon.png
```

## Getting Started

### Prerequisites

- Node.js (LTS recommended) and npm
- Expo Go app (for running on a physical device) or Android/iOS emulator
- Supabase account + project (for Auth/DB/Realtime)
- (Optional) MongoDB (only if you want to run `server/`)

### Installation

1. Install dependencies:
```bash
npm install
```

2. Configure environment variables (mobile app):
   - Create a `.env` file in the project root.
   - Add your Supabase credentials:
```bash
EXPO_PUBLIC_SUPABASE_URL=your_supabase_project_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

3. Start the app:
```bash
npm run dev
```

4. Open on device/emulator:
- Scan the QR code using **Expo Go**
- Or run on an emulator (Android Studio/Xcode setup required)

For a more detailed setup guide (including Supabase migrations/seed), see `SETUP.md`.

### (Optional) Run the local backend (`server/`)

If you want to run the local API backend (Express + MongoDB):

1. Install server dependencies:
```bash
npm install
```

2. Create `server/.env` (copy from `server/.env.example` if present) and start MongoDB.

3. Run the server:
```bash
npm run dev
```

Default API base URL: `http://localhost:4000`

## Database Schema

The application uses 8 main tables in Supabase:

### `profiles`
- User profile information (id, email, full_name, phone_number, role, avatar_url)
- Extends Supabase auth.users

### `disaster_alerts`
- Active disaster alerts (title, description, category, severity, location, radius)
- Categories: flood, earthquake, fire, accident, storm
- Severities: low, medium, high, critical

### `sos_requests`
- Emergency SOS requests from victims
- Fields: user_id, danger_type, description, location, phone, status, assigned_to

### `location_tracking`
- Real-time GPS location updates for active SOS requests
- Fields: sos_request_id, user_id, latitude, longitude, accuracy, timestamp

### `volunteers`
- Volunteer registration and skills
- Fields: user_id, skills[], availability, verified

### `rescue_centers`
- Physical rescue facilities and safe zones
- Fields: name, type, location, phone, capacity, occupancy, status

### `chat_messages`
- Communication between victims and rescue teams
- Fields: sos_request_id, sender_id, message, created_at

### `notifications`
- Push notification log
- Fields: user_id, title, body, type, data, read status

## Authentication

The app uses Supabase email/password authentication with three roles:

- **public_user**: Regular users who can send SOS requests
- **rescue_team**: Team members who respond to SOS requests
- **admin**: Administrators who manage alerts and teams

## Key Features Implementation

### Real-Time Disaster Alerts
- Automatic display of active alerts
- Real-time updates using Supabase subscriptions
- Color-coded severity levels
- Map location display

### SOS Emergency System
- One-tap emergency button
- Automatic GPS location capture
- Location history tracking
- Real-time rescue team notifications
- Status updates (pending, in_progress, rescued)

### Rescue Team Dashboard
- Live SOS request list
- Quick status updates
- Victim location tracking
- Request filtering

### Admin Panel
- Create disaster alerts with categories and severity
- Manage all SOS requests
- Team management interface
- Analytics dashboard with real-time statistics

## Security

- Row-Level Security (RLS) policies enforce data access controls
- Users can only access their own data
- Rescue teams can only view assigned SOS requests
- Admins have full system access
- All sensitive operations verified through RLS policies

## Sample Data

The app automatically seeds sample data on first load:
- 5 disaster alerts across different categories and severities
- 6 rescue centers with operational status
- Test locations in Delhi region

Test credentials can be created by signing up with the app.

## Development

### Adding New Features

1. Create components in `/components` directory
2. Add types to `/types/database.ts`
3. Create screens in `/app` directory following Expo Router conventions
4. Use AuthContext for authentication state

### Database Migrations

Database schema migrations are managed through Supabase migrations.
Apply migrations from the Supabase dashboard.

### Styling

- StyleSheet.create() used for all styling
- Color scheme: Red (#D32F2F), Blue (#1565C0)
- Responsive design with safe area insets
- Consistent 8px spacing system

## Performance Considerations

- Lazy loading of screens
- Optimized re-renders with React hooks
- Real-time subscriptions only for active screens
- Efficient location tracking with configurable intervals

## Known Limitations

- Web preview may have limited geolocation support depending on the browser/permissions
- File uploads require backend service configuration
- Push notifications require Firebase Cloud Messaging setup

## Future Enhancements

1. Interactive map with Google Maps API
2. Photo/video upload during SOS requests
3. Advanced analytics with charts
4. Volunteer skill-based assignment
5. Multi-language support
6. Offline data caching
7. WebRTC for video calls between teams
8. Integration with weather APIs

## Troubleshooting

**Location permission denied:**
- Check device settings
- Restart the app after granting permission

**Unable to connect to Supabase:**
- Verify environment variables
- Check Supabase project status
- Ensure internet connectivity

**Typecheck errors:**
- Run: `npm install @types/node`
- Clear Expo cache and restart: `npx expo start -c`

## Scripts

### Mobile (project root)

- `npm run dev` - start Expo dev server
- `npm run start` - same as `dev`
- `npm run build:web` - export web build
- `npm run lint` - lint
- `npm run typecheck` - TypeScript typecheck

### Backend (`server/`)

- `npm run dev` - start Express server
- `npm run start` - start Express server

## License

No license has been specified yet. If you plan to publish on GitHub, add a `LICENSE` file (for example, MIT) and update this section accordingly.

## Support

If something doesn’t work as expected:
- Check `SETUP.md`
- Open a GitHub issue with steps to reproduce

