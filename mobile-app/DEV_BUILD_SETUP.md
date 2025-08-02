# Development Build Setup for iOS Physical Device Testing

## Problem
Expo Go on physical iOS devices cannot connect to your backend server at `192.168.1.134:3000` due to iOS App Transport Security (ATS) restrictions. Expo Go is a pre-built app that cannot be customized to allow HTTP requests to custom IP addresses.

## Solution: Create a Development Build

A development build allows you to customize the iOS configuration (Info.plist) to allow HTTP connections to your backend server.

### Step 1: Install Expo Dev Client

```bash
cd /Users/habtamu/Documents/MTA\ Easy\ Go/mobile-app
npx expo install expo-dev-client
```

### Step 2: Create iOS Development Build

```bash
# This will create a custom iOS app with your configuration
npx expo run:ios
```

### Step 3: Configure ATS Exception (After Build Creation)

Once the build is created, you'll need to edit the iOS configuration:

1. Open the project in Xcode:
   ```bash
   open ios/MtaEasyGo.xcworkspace
   ```

2. Navigate to your app target → Info tab (or edit `ios/MtaEasyGo/Info.plist`)

3. Add this ATS exception under the `<dict>` section:

```xml
<key>NSAppTransportSecurity</key>
<dict>
  <key>NSAllowsArbitraryLoads</key>
  <true/>
  <key>NSExceptionDomains</key>
  <dict>
    <key>192.168.1.134</key>
    <dict>
      <key>NSIncludesSubdomains</key>
      <true/>
      <key>NSExceptionAllowsInsecureHTTPLoads</key>
      <true/>
      <key>NSExceptionRequiresForwardSecrecy</key>
      <false/>
    </dict>
    <key>localhost</key>
    <dict>
      <key>NSIncludesSubdomains</key>
      <true/>
      <key>NSExceptionAllowsInsecureHTTPLoads</key>
      <true/>
      <key>NSExceptionRequiresForwardSecrecy</key>
      <false/>
    </dict>
  </dict>
</dict>
```

### Step 4: Update API Configuration for Dev Build

Update `config/api.js` to use your machine's IP for the development build:

```javascript
} else if (Platform.OS === 'ios') {
  // For development build, use your machine's IP
  console.log('📱 Using iOS dev build configuration: 192.168.1.134:3000');
  return 'http://192.168.1.134:3000/api/v1';
```

### Step 5: Build and Install on Device

```bash
# Rebuild with ATS configuration
npx expo run:ios --device
```

### Step 6: Test the Connection

1. Ensure your backend is running: `npm run start` in backend directory
2. Ensure both device and computer are on the same WiFi network
3. Test in device browser: Open Safari and visit `http://192.168.1.134:3000/api/v1/trips/suggestions?q=775`
4. If JSON loads, the network is working
5. Launch your dev build app and test autocomplete

## Alternative: Test with iOS Simulator

If you want to test immediately without creating a dev build:

```bash
# Start iOS simulator (works with localhost)
npx expo run:ios --simulator
```

The simulator can connect to `localhost:3000` without ATS restrictions.

## Production Considerations

- Remove `NSAllowsArbitraryLoads: true` before App Store submission
- Use HTTPS in production to avoid ATS issues
- Consider using ngrok or similar for HTTPS tunneling during development

## Troubleshooting

1. **Firewall Issues**: Temporarily disable macOS firewall or allow port 3000
2. **Network Issues**: Ensure same WiFi network, no VPN
3. **IP Changes**: Update IP address if your machine's IP changes
4. **Build Issues**: Clean build with `npx expo run:ios --clear`

## Current Status

- ✅ Backend server running on port 3000
- ✅ API configuration updated for platform detection
- ✅ Fallback suggestions enhanced for offline testing
- ⏳ Development build required for physical device testing
- ✅ iOS Simulator testing works with localhost
