# Connect Apple Developer Account in Xcode - Step by Step

## 🎯 Exact Steps to Connect Your Account

### Step 1: Open Xcode Settings

1. **In Xcode** (should be open with your project)
2. **Menu bar at top**: Click **"Xcode"**
3. **Click "Settings"** (or "Preferences" on older versions)
   - Keyboard shortcut: `Cmd + ,` (Command + Comma)

### Step 2: Go to Accounts Tab

1. **In Settings window**, click **"Accounts" tab** (at the top)
2. **You'll see** a list of accounts (probably empty if first time)

### Step 3: Add Your Apple ID

1. **Click the "+" button** (bottom left of the Accounts window)
2. **A menu appears** with options:
   - Apple ID
   - Enterprise
3. **Click "Apple ID"**

### Step 4: Sign In

1. **A dialog box appears** asking for:
   - **Apple ID**: Enter your email (the one associated with your Apple Developer account)
   - **Password**: Enter your password
2. **Click "Sign In"**
3. **If you have 2FA enabled**: Enter the verification code sent to your device
4. **Click "Next"** or "Continue"

### Step 5: Verify Connection

1. **You should see** your account appear in the list
2. **It will show**:
   - Your name/email
   - Your team name (if you have a developer account)
   - Status: "Active" or similar
3. **Close Settings window** (click the red X or press Cmd + W)

---

## ✅ Success!

Your Apple Developer account is now connected to Xcode!

---

## 🎯 Next: Configure Signing in Your Project

Now that your account is connected:

1. **In Xcode**, click **"App"** in left sidebar (blue icon)
2. **Select "App"** under TARGETS (not PROJECTS)
3. **Click "Signing & Capabilities" tab**
4. **Check "Automatically manage signing"**
5. **Click "Team" dropdown**
6. **Select your Apple Developer account** (should now appear in the list!)
7. **You should see**: ✅ Green checkmark "Signing certificate: Apple Development"

---

## ⚠️ Troubleshooting

### "No accounts available"
- Make sure you completed Step 4 (signed in)
- Check that your Apple Developer account is active
- Try signing out and back in

### "Invalid credentials"
- Double-check your email and password
- Make sure you're using the Apple ID associated with your Developer account
- If you have 2FA, make sure to enter the code

### "Account not a developer"
- Make sure your Apple ID has an active Apple Developer Program membership
- Check at: https://developer.apple.com/account

### Account appears but no Team
- Your account might not have a Developer Program membership
- Or you need to accept a team invitation
- Check your email for team invitations

---

## 📝 Quick Reference

**Keyboard shortcut to open Settings**: `Cmd + ,`

**Path in Xcode**: Xcode → Settings → Accounts → + → Apple ID

**What you need**:
- Apple ID email
- Password
- 2FA code (if enabled)

---

## ✅ After Connecting

Once connected, you can:
- Configure signing automatically
- Archive your app
- Upload to App Store Connect
- Test on devices

**You're almost there!** 🚀
