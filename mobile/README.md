# PunchDesk Mobile (React Native + Expo + TypeScript)

Production-ready mobile client for the PunchDesk multi-tenant SaaS platform. Connects directly to the deployed Next.js + MongoDB backend.

## ✨ Features

### 🔐 Auth & Roles
- JWT authentication with secure token persistence (`AsyncStorage`)
- Role-based bottom-tab navigation: **SuperAdmin · Admin · Manager · Employee**

### 👨‍🔧 Employee
- 🟢 **Punch In / Punch Out** with native GPS + selfie capture
- 📍 **Submit Visit Logs** with camera photo + GPS pinpoint
- 🏖️ **Apply Leave** with date + reason
- 📡 **Foreground location tracking** while clocked in (every 60s, persistent yellow notification)
  - Auto-starts on punch-in, auto-stops on punch-out
- 🔔 Live push notifications for leave approval/rejection

### 👨‍💼 Manager
- **Dashboard** — team stats (employees, today's attendance, total visits)
- 🗺️ **Native Live Map** (`react-native-maps`) — see all team members in real-time on a dark Google Maps style map with custom yellow pins, auto-fit to bounds, callout popups (battery, last-ping)
- 🔔 Push notifications when team members punch in/out, log visits, or request leave

### 🏢 Admin
- **Dashboard** — company stats, recent visits, live employee tracker
- 🗺️ **Live Map** (full company-wide)
- 🔔 Push notifications for all company activity

### 👑 SuperAdmin
- Platform-wide stats: total companies, users, revenue
- Companies list with active/suspended status

### 🎨 UI / UX
- **Yellow + Dark + Glassmorphism** design language matching the web
- Bottom tab navigation with animated focus states
- LinearGradient headers, blur effects, custom map markers
- Pull-to-refresh on every data view
- Toast notifications for all actions
- Smooth transitions

---

## 🛠️ Tech Stack

| Capability | Library |
|---|---|
| Framework | Expo SDK 51 + React Native 0.74 + TypeScript |
| Navigation | `@react-navigation/native` + `bottom-tabs` + `native-stack` |
| Maps | `react-native-maps` (Google Maps provider) |
| Push notifications | `expo-notifications` (via Expo Push API) |
| Location tracking | `expo-location` + `expo-task-manager` (foreground service) |
| Camera | `expo-image-picker` |
| Storage | `@react-native-async-storage/async-storage` |
| HTTP | `axios` with JWT interceptor |
| Toast | `react-native-toast-message` |
| Visual | `expo-linear-gradient` + `expo-blur` |

---

## 📦 Setup

```bash
cd mobile
yarn install
```

---

## ▶️ Run in development

### A) Expo Go (no APK build, fastest)
> ⚠️ Some native features (full background location, custom Google Maps key, push notifications via Expo project ID) require a **dev build** instead of Expo Go. Basic flow works fine in Expo Go though.

```bash
npx expo start
```
Scan QR with Expo Go (Android) or Camera (iOS).

### B) Dev client build (recommended for full features)
```bash
npx expo install expo-dev-client
eas build --profile development --platform android
```
Install the resulting APK; run `npx expo start --dev-client` and connect.

---

## 📱 Build production APK

### 🚀 Option 1: EAS Cloud Build (no Android Studio needed)

```bash
npm install -g eas-cli
eas login
cd mobile
eas build:configure          # one-time, fills in projectId
eas build -p android --profile preview
```
Wait ~10–15 min → you get a downloadable APK URL. Install on any Android device.

For Play Store `.aab`:
```bash
eas build -p android --profile production
```

### 🔨 Option 2: Local build (Android Studio required)
```bash
npx expo prebuild -p android --clean
cd android && ./gradlew assembleRelease
# APK: android/app/build/outputs/apk/release/app-release.apk
```

---

## 🔑 Required API Keys

### 1. Google Maps API Key (for `react-native-maps` on Android)
- Get one at https://console.cloud.google.com/google/maps-apis
- Enable **Maps SDK for Android** (and **Maps SDK for iOS** if shipping iOS)
- Replace in `app.json`:
  ```json
  "android": { "config": { "googleMaps": { "apiKey": "YOUR_KEY" } } },
  "ios":     { "config": { "googleMapsApiKey": "YOUR_KEY" } }
  ```

> 💡 In Expo Go on iOS, Apple Maps is used (no key needed).
> 💡 In Expo Go on Android, a dev fallback is used (markers may look different until you build).

### 2. Expo Project ID (for push notifications)
- Run `eas build:configure` (creates an Expo project automatically) OR create manually at https://expo.dev
- The `extra.eas.projectId` in `app.json` will be filled in
- Push tokens are registered to **your** Expo project → backend forwards via `https://exp.host/--/api/v2/push/send`

---

## 🔔 Push Notifications

The app automatically:
1. Requests permission on login
2. Generates an Expo Push Token via `expo-notifications`
3. Sends the token to backend (`POST /api/me/push-token`)
4. Backend stores it on the user document

Backend dispatches push when:
| Event | Recipients |
|---|---|
| Employee punches IN | Admins + Managers of company |
| Employee punches OUT | Admins + Managers (with hours worked) |
| Employee submits visit | Admins + Managers (with client name) |
| Employee requests leave | Admins + Managers |
| Admin approves/rejects leave | Requesting employee |

> ⚠️ Push notifications **don't work in Expo Go** — you must use a dev build or production APK.

---

## 📡 Foreground Location Tracking

When an employee taps **Punch In**:
1. App requests `ACCESS_FINE_LOCATION` permission
2. Starts an Android foreground service (`expo-location` + `expo-task-manager`)
3. Persistent yellow notification: *"PunchDesk — Tracking Active"*
4. Sends a location ping to `POST /api/employee/ping` every 60 seconds (or 50m movement)
5. Manager/Admin live maps update in real-time

When **Punch Out** is tapped → tracking stops + notification disappears.

You can also manually stop tracking from the **Profile** tab.

---

## 🔑 Demo Login (after seeding the backend)

All demo accounts use password: `Admin@123`

| Role | Email |
|---|---|
| SuperAdmin | superadmin@punchdesk.tech |
| Admin | admin@demo.com |
| Manager | sales.manager@demo.com |
| Employee | rahul@demo.com |

Seed the backend if needed:
```bash
curl -X POST https://employee-punch-5.preview.emergentagent.com/api/seed
```

---

## 📂 Project Structure

```
mobile/
├── App.tsx                              # Root: providers + Toast
├── app.json                             # Expo config + permissions + maps + notifications
├── eas.json                             # 3 build profiles
├── package.json
├── tsconfig.json
├── build.sh                             # ./build.sh {install|dev|apk|local-apk}
├── assets/                              # icon, splash, adaptive-icon, favicon
└── src/
    ├── api/client.ts                    # Axios + JWT + all endpoints
    ├── contexts/AuthContext.tsx         # Auth + auto push registration
    ├── theme/index.ts                   # Yellow/dark tokens
    ├── components/
    │   ├── Button.tsx
    │   ├── Card.tsx
    │   ├── Input.tsx
    │   └── Chip.tsx
    ├── services/
    │   ├── notifications.ts             # Expo push registration
    │   └── locationTracking.ts          # Foreground service task
    ├── navigation/AppNavigator.tsx      # Role-based bottom tabs + stacks
    └── screens/
        ├── LoginScreen.tsx              # Yellow logo + quick demo login
        ├── EmployeeHomeScreen.tsx       # Today status + actions + history
        ├── PunchScreen.tsx              # GPS + selfie + start/stop tracking
        ├── VisitScreen.tsx              # Form + camera + GPS submit
        ├── LeaveScreen.tsx              # Date range request
        ├── ManagerHomeScreen.tsx        # Team stats + active list
        ├── AdminHomeScreen.tsx          # Company stats + recent activity
        ├── SuperAdminHomeScreen.tsx     # Platform stats + all companies
        ├── LiveMapScreen.tsx            # Native Google Maps + custom markers + bottom employee carousel
        └── ProfileScreen.tsx            # Yellow card + tracking status + push status + logout
```

---

## 🔧 Configuration

### Change Backend URL
Edit `app.json`:
```json
"extra": { "apiBaseUrl": "https://your-backend.com" }
```

### Customize App Identity
Edit `app.json`:
- `expo.name` — display name
- `expo.android.package` / `expo.ios.bundleIdentifier` — must be unique on Play Store / App Store
- `expo.version` / `expo.android.versionCode` — bump for each release

### Replace Icons
Drop your branded PNGs in `assets/`:
- `icon.png` (1024×1024)
- `splash.png` (1242×2436)
- `adaptive-icon.png` (1024×1024)

---

## 🧪 End-to-end Demo Flow

1. **Build APK** with `eas build -p android --profile preview` and install on a phone
2. **On phone**: open app → tap Employee quick-login (`rahul@demo.com / Admin@123`)
3. App registers push token + asks for camera/location permissions
4. Tap **Punch In** → captures GPS + (optional) selfie → location tracking starts → persistent notification
5. **On a second device or laptop**: open the web app at `https://employee-punch-5.preview.emergentagent.com` → log in as `admin@demo.com / Admin@123`
6. You'll see the punch-in toast appear instantly + the employee marker on the **Live Map** updating every 60s
7. Submit a visit log from the phone → admin gets a push notification + new entry on the web
8. Apply leave from phone → admin web gets push → admin approves → employee phone gets approval push

---

## 📜 License

MIT — © PunchDesk 2025
