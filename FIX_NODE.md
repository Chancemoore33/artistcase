# Fix Node.js Compatibility Issue

## Problem
Your Node.js was built for macOS 13.5, but your system is running macOS 10.15 (Catalina). This causes a compatibility error.

## Solutions

### Option 1: Install Node.js via Homebrew (Recommended)
Homebrew will install a compatible version:

```bash
# Install Homebrew if needed
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Install Node.js (will get compatible version)
brew install node
```

### Option 2: Download Compatible Node.js Version
1. Go to: https://nodejs.org/dist/
2. Download Node.js v18.x.x or v20.x.x for macOS 10.15
3. Look for files like: `node-v18.20.0-darwin-x64.tar.gz`
4. Extract and install

### Option 3: Use nvm (Node Version Manager)
This allows you to install and switch Node.js versions:

```bash
# Install nvm
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash

# Restart terminal, then:
source ~/.bashrc

# Install Node.js LTS (compatible with macOS 10.15)
nvm install 18
nvm use 18
```

### Option 4: Update macOS (if possible)
If your Mac supports it, updating to macOS 11+ would resolve the compatibility issue.

## After Fixing

Verify Node.js works:
```bash
node --version
npm --version
```

Then run the setup script:
```bash
cd ~/artistcase
./scripts/setup-native.sh
```

## Recommended: Use Homebrew
Homebrew is the easiest way to get a compatible Node.js version for your macOS.
