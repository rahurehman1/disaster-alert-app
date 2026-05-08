# Setup Instructions

## Step 1: Environment Configuration

1. Create a `.env` file in the project root.
2. Point the mobile app to your API server:
   ```
   EXPO_PUBLIC_API_URL=http://localhost:4000
   ```

## Step 2: Backend (MongoDB) Setup

1. Ensure MongoDB is running (local or hosted).
2. In `server/`, create a `.env` file (copy from `server/.env.example` if present).
3. Configure MongoDB connection and JWT secret in `server/.env`.

## Step 3: Install Dependencies

```bash
npm install
```

The project includes:
- React Native & Expo
- lucide-react-native for icons
- expo-location for GPS
- expo-notifications for alerts
- And all other required packages

## Step 4: Run the Application

### Run the backend

From the `server/` folder:

```bash
npm install
npm run dev
```

### Run the mobile app

```bash
npm run dev
```

This will start the Expo development server. You can then:
- Scan the QR code with Expo Go app on your phone
- Open in web browser at `http://localhost:8081`
- Emulate on iOS/Android (requires additional setup)

## Step 5: Test the Application

### Create Test Accounts

1. **Public User Account:**
   - Sign up with email/password
   - Select "Public User" role
   - Access home screen to view disaster alerts
   - Use SOS button to send emergency requests

2. **Rescue Team Account:**
   - Sign up with email/password
   - Select "Rescue Team" role
   - Access dashboard to see SOS requests
   - Accept and manage emergency calls

3. **Admin Account (Manual Creation):**
   - Create via Supabase dashboard or update existing user's role to 'admin'
   - Access admin panel from profile menu
   - Create disaster alerts and manage system

### Test Features

**Disaster Alerts:**
- Home screen displays sample alerts
- Tap alert to see full details
- Alerts show location, severity, category

**SOS Emergency:**
- Public users can tap SOS button
- Specify danger type and location
- Request appears on rescue team dashboard

**Rescue Dashboard:**
- Rescue teams see all pending SOS requests
- Accept to mark as in_progress
- Complete to mark as rescued
- View victim location

**Admin Panel:**
- Create new disaster alerts
- Manage existing alerts
- View team members
- See analytics dashboard

## Step 6: Database Tips

### Adding / Viewing Data

Use MongoDB Compass or your preferred MongoDB client to view and edit collections used by the backend.

## Troubleshooting

### Issue: Can't connect to backend
**Solution:**
- Verify `EXPO_PUBLIC_API_URL` in root `.env`
- Ensure `server/` is running
- Ensure internet connection
- Restart with cleared cache: `npx expo start -c`

### Issue: Location permission denied
**Solution:**
- Grant location permission in app settings
- Restart the app
- On Android, check location services enabled
- On iOS, check Privacy settings

### Issue: No sample data visible
**Solution:**
- Run backend seed (if provided) or create data in MongoDB
- Refresh app or clear cache
- Check backend logs for errors

### Issue: Can't sign in
**Solution:**
- Verify email/password are correct
- Check internet connection
- Check backend logs

## Development Tips

### File Organization
- Screens go in `/app` directory (auto-routed)
- Reusable components go in `/components`
- Shared context in `/contexts`
- Types in `/types`
- Utilities in `/lib`

### Adding New Screens

1. Create file in `/app` following Expo Router conventions
2. Export default React component
3. Add route to layout if needed
4. Use `useRouter` from 'expo-router' for navigation

### Database Changes

1. Create migration in Supabase dashboard
2. Run migration to apply schema changes
3. Update TypeScript types in `/types/database.ts`
4. Update components to use new fields

### Styling

- Use StyleSheet.create() for all styles
- Color scheme: Red (#D32F2F), Blue (#1565C0)
- 8px spacing system
- Consistent padding/margins
- Safe area considerations for iOS notch

## Next Steps

1. Customize the app name in `app.json`
2. Update icons in `assets/images/`
3. Add your branding colors
4. Implement backend file upload service
5. Set up push notifications
6. Deploy to Expo's managed service

## Resources

- [Expo Documentation](https://docs.expo.dev)
- [React Native Docs](https://reactnative.dev)
- [Expo Router Guide](https://docs.expo.dev/routing/introduction/)

## Support

Refer to the main README.md for more information about features and architecture.
