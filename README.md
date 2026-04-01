# Habit Tracker

An iOS habit tracking app built with Expo, TypeScript, Supabase, and NativeWind. Users can create daily habits, track completion streaks, receive push notification reminders, and unlock premium features through an in-app subscription.

## Architecture

- **Authentication**: Apple Sign-In via Supabase Auth with secure token storage (expo-secure-store)
- **Database**: Supabase PostgreSQL with row-level security policies, server-side streak calculations, and automatic profile creation via database triggers
- **Notifications**: expo-notifications for local daily reminders per habit, with push token registration for server-triggered notifications
- **Subscriptions**: RevenueCat integration for paywall management, purchase handling, and entitlement verification
- **Styling**: NativeWind (Tailwind CSS) for consistent, responsive UI
- **Data layer**: React Query for caching, background refetching, and optimistic updates
- **Routing**: Expo Router with file-based navigation, auth guards, and onboarding flow

## Setup

1. Clone the repo and install dependencies:
   ```
   npm install
   ```

2. Copy `.env.example` to `.env.local` and fill in your Supabase, RevenueCat, and Expo project credentials.

3. Run the Supabase migrations in `supabase/migrations/` against your project.

4. Start the development server:
   ```
   npx expo start
   ```

## Project Structure

```
app/                    File-based routing (Expo Router)
  (auth)/               Sign-in screen
  (tabs)/               Main tab navigator (Home, Stats, Profile)
  onboarding/           Post-signup onboarding flow
src/
  components/           Reusable UI components
  hooks/                React Query hooks for data operations
  lib/                  Service integrations (Supabase, notifications, RevenueCat)
  providers/            React context providers (auth state)
  types/                TypeScript type definitions
supabase/
  migrations/           SQL migrations for tables, triggers, and functions
```
