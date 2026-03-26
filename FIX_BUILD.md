# Fix Build Issues

## Issue: CocoaPods Dependencies Missing

The build is failing because CocoaPods dependencies aren't installed.

### Solution 1: Install CocoaPods (Recommended)

```bash
sudo gem install cocoapods
```

Then:
```bash
cd ~/artistcase/ios/App
pod install
```

### Solution 2: Use Xcode (Easier)

Xcode will handle CocoaPods automatically:

1. **Open Xcode** (should be open)
2. **Wait for Xcode to index** (may take a minute)
3. **Xcode will prompt** to install pods - click "Install"
4. **Or manually**: In Xcode, go to File → Packages → Resolve Package Versions

### Solution 3: Let Capacitor Handle It

```bash
cd ~/artistcase
npx cap sync ios
```

This should install pods automatically.

---

## After Fixing

1. **In Xcode**: Select iPhone simulator
2. **Click Play (▶️)**
3. **App should build and run!**

---

## If Still Having Issues

The easiest way is to use Xcode's GUI:
1. Open the project
2. Let Xcode handle dependencies
3. Click Play button

Xcode is better at handling these setup issues automatically.
