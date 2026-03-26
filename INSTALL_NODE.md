# Install Node.js First

Node.js is required to build and run the Artistcase app. Here's how to install it:

## Option 1: Install via Homebrew (Recommended for macOS)

```bash
# Install Homebrew if you don't have it
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Install Node.js
brew install node
```

## Option 2: Download from Official Website

1. Go to: https://nodejs.org/
2. Download the LTS (Long Term Support) version
3. Run the installer
4. Follow the installation wizard

## Option 3: Use nvm (Node Version Manager)

```bash
# Install nvm
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash

# Restart terminal or run:
source ~/.bashrc

# Install Node.js
nvm install --lts
nvm use --lts
```

## Verify Installation

After installing, verify it works:

```bash
node --version
npm --version
```

You should see version numbers like:
- Node.js: v20.x.x or higher
- npm: 10.x.x or higher

## After Installing Node.js

Once Node.js is installed, run the setup script again:

```bash
cd ~/artistcase
./scripts/setup-native.sh
```

Or manually:

```bash
cd ~/artistcase
npm install
npx cap init "Artistcase" "com.artistcase.app" --web-dir=out
npx cap add ios
npx cap add android
npm run build
npx cap sync
```

## Troubleshooting

**If you get permission errors:**
```bash
sudo npm install -g npm
```

**If Homebrew is not found:**
Install Homebrew first: https://brew.sh

**If you need to update Node.js:**
```bash
brew upgrade node
# or
nvm install --lts
```
