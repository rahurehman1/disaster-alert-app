# Setup Instructions

## Step 1: Environment Configuration

1. Create a `.env` file in the project root (copy from `.env.example`)
2. Add your Supabase credentials:
   ```
   EXPO_PUBLIC_SUPABASE_URL=your_supabase_project_url
   EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

## Step 2: Supabase Database Setup

1. Go to your Supabase project dashboard
2. Open the SQL editor
3. Run the migration files in order:
   - `001_create_disaster_alert_schema` - Creates all tables and indexes
   - `002_create_rls_policies` - Sets up Row Level Security
   - `003_seed_sample_data` - Populates sample data

## Step 3: Install Dependencies

```bash
npm install
```

The project includes:
- React Native & Expo
- @supabase/supabase-js for database
- lucide-react-native for icons
- expo-location for GPS
- expo-notifications for alerts
- And all other required packages

## Step 4: Run the Application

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

### Adding Custom Data

Use Supabase dashboard SQL editor to insert test data:

```sql
INSERT INTO disaster_alerts (title, description, category, severity, latitude, longitude, radius_km)
VALUES ('Test Alert', 'Test description', 'fire', 'high', 28.6139, 77.2090, 5);
```

### Viewing Data

Check Supabase dashboard Table Editor to:
- View all records
- Edit or delete entries
- Monitor RLS enforcement
- Check authentication logs

## Troubleshooting

### Issue: Can't connect to Supabase
**Solution:**
- Verify credentials in `.env`
- Check Supabase project is active
- Ensure internet connection
- Clear cache: `rm -rf .expo`

### Issue: Location permission denied
**Solution:**
- Grant location permission in app settings
- Restart the app
- On Android, check location services enabled
- On iOS, check Privacy settings

### Issue: No sample data visible
**Solution:**
- Run seed migration in Supabase
- Refresh app or clear cache
- Check RLS policies allow selection

### Issue: Can't sign in
**Solution:**
- Verify email/password are correct
- Check internet connection
- Ensure profile was created during signup
- Check Supabase auth logs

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
- [Supabase Docs](https://supabase.com/docs)
- [Expo Router Guide](https://docs.expo.dev/routing/introduction/)

## Support

Refer to the main README.md for more information about features and architecture.
