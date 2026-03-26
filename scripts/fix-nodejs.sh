#!/bin/bash

echo "🔧 Fixing Node.js Compatibility Issue..."
echo ""

# Check current Node.js
echo "Current Node.js location:"
which node 2>/dev/null || echo "Node.js not in PATH"
echo ""

# Install nvm (Node Version Manager)
echo "📦 Installing nvm (Node Version Manager)..."
export NVM_DIR="$HOME/.nvm"

if [ ! -d "$NVM_DIR" ]; then
    curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
    
    # Load nvm
    [ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"
    [ -s "$HOME/.bash_profile" ] && \. "$HOME/.bash_profile"
    
    echo "✅ nvm installed"
else
    echo "✅ nvm already installed"
    # Load nvm
    [ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"
fi

echo ""

# Install Node.js LTS (compatible with macOS 11)
echo "📥 Installing Node.js v18 LTS (compatible with macOS 11)..."
nvm install 18
nvm use 18
nvm alias default 18

echo ""
echo "✅ Node.js v18 installed and set as default"
echo ""

# Verify installation
echo "🔍 Verifying installation..."
node --version
npm --version

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Node.js is working!"
    echo ""
    echo "📝 Note: You may need to restart your terminal or run:"
    echo "   source ~/.bash_profile"
    echo ""
    echo "Then you can run the setup script:"
    echo "   cd ~/artistcase"
    echo "   ./scripts/setup-native.sh"
else
    echo ""
    echo "❌ Installation verification failed"
    echo "Please restart your terminal and try again"
fi
