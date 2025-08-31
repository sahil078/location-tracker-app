# Location Tracker

## 2. Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn
- Expo CLI (`npm install -g expo-cli`)
- Android Studio (for Android emulator) or Xcode (for iOS simulator)
- A physical device or emulator with location services enabled

### Steps to Build and Run the Application
1. **Clone the Repository:**
   ```bash
   git clone <repository-url>
   cd LocationTracker
   ```

2. **Install Dependencies:**
   ```bash
   npm install
   ```

3. **Set Up API Keys:**
   - **Google Maps API Key:**
     - Add your API key in:
       - `android/app/src/main/AndroidManifest.xml`:
         ```xml
         <meta-data
           android:name="com.google.android.geo.API_KEY"
           android:value="YOUR_API_KEY_HERE" />
         ```
       - `ios/LocationTracker/AppDelegate.m` or `AppDelegate.swift`:
         ```objective-c
         [GMSServices provideAPIKey:@"YOUR_API_KEY_HERE"];
         ```

4. **Run the Application:**
   - For Android:
     ```bash
     expo run:android
     ```
   - For iOS:
     ```bash
     expo run:ios
     ```

5. **Test on Physical Device:**
   - Install the Expo Go app on your device.
   - Run:
     ```bash
     expo start
     ```
   - Scan the QR code with the Expo Go app.

---

## 3. Architecture Documentation

### App Structure
The application is structured as follows:
```
src/
├── components/         # Reusable UI components
├── hooks/              # Custom hooks (e.g., location tracking)
├── screens/            # Screen components (e.g., TrackingScreen)
├── services/           # Service modules (e.g., database, location)
├── utils/              # Utility functions (e.g., location calculations)
```

### Key Technical Decisions
1. **React Native with Expo:**
   - Chosen for cross-platform development and ease of setup.
   - Expo simplifies access to native device features like location services.

2. **Google Maps Integration:**
   - Used `react-native-maps` for map rendering.
   - Google Maps API for accurate location tracking.

3. **Custom Hooks:**
   - `useLocationTracking` encapsulates location tracking logic, ensuring separation of concerns.

4. **State Management:**
   - React's `useState` and `useEffect` hooks manage state and side effects.

5. **Battery Optimization:**
   - Location updates are fetched with high accuracy only when tracking is active.
   - Background location updates are minimized.

---

## 4. Battery Optimization Notes

### Strategies Used
1. **High Accuracy Only When Needed:**
   - The app uses `Location.Accuracy.Highest` only during active tracking to minimize unnecessary battery drain.

2. **Foreground Location Permissions:**
   - The app requests foreground location permissions to avoid continuous background location updates.

3. **Efficient State Updates:**
   - Location updates are batched and processed efficiently to reduce computation overhead.

4. **Map Rendering Optimization:**
   - The map region updates only when the location changes significantly, reducing unnecessary re-renders.

5. **User Control:**
   - Users can start and stop tracking manually, ensuring location services are not running unnecessarily.

---

## License
This project is licensed under the MIT License. See the LICENSE file for details.