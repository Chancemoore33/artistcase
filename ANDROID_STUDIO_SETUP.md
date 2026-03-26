# Android Studio Setup Guide - Artistcase

## ⚠️ Android Studio Not Installed

To work with the Android version of your app, you need to install Android Studio first.

## Step 1: Install Android Studio

1. **Download**: https://developer.android.com/studio
2. **Install** the .dmg file
3. **Launch Android Studio**
4. **Complete the setup wizard** (it will download Android SDK)

## Step 2: Open Your Project

After installing, run:

```bash
cd ~/artistcase
npx cap open android
```

Or manually:
1. Open Android Studio
2. File → Open
3. Navigate to `~/artistcase/android`
4. Click "Open"

## Step 3: Configure Signing (REQUIRED for Release)

1. **Build → Generate Signed Bundle / APK**
2. **Select "Android App Bundle"**
3. **Create new keystore** (save this securely - you'll need it for updates!)
4. **Set alias and passwords**
5. **Build the bundle**

## Step 4: Add App Icons

1. **Go to**: `android/app/src/main/res`
2. **Add icons** to these folders:
   - `mipmap-mdpi` (48x48)
   - `mipmap-hdpi` (72x72)
   - `mipmap-xhdpi` (96x96)
   - `mipmap-xxhdpi` (144x144)
   - `mipmap-xxxhdpi` (192x192)

## Step 5: Test on Emulator

1. **Tools → Device Manager**
2. **Create Virtual Device**
3. **Select a device** (e.g., Pixel 5)
4. **Click Play** to launch emulator
5. **Run the app** (green play button)

## Step 6: Build Release

1. **Build → Generate Signed Bundle / APK**
2. **Select your keystore**
3. **Build the AAB file**
4. **Location**: `android/app/release/app-release.aab`

## Quick Commands

```bash
# After making changes to your web app:
cd ~/artistcase
npm run build
npx cap sync android

# Then in Android Studio, sync and rebuild
```

## Important Notes

- **Keystore**: Save your keystore file securely! You'll need it for all future updates.
- **Package Name**: Currently set to `com.artistcase.app`
- **Min SDK**: Set to 22 (Android 5.1)

Good luck! 🤖
