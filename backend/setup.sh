#!/bin/bash

# MTA Easy Go Backend Setup Script
echo "🚇 Setting up MTA Easy Go Backend..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js not found. Installing Node.js..."
    
    # Install Homebrew if not present
    if ! command -v brew &> /dev/null; then
        echo "📦 Installing Homebrew..."
        /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
        
        # Add Homebrew to PATH for Apple Silicon Macs
        if [[ $(uname -m) == 'arm64' ]]; then
            echo 'eval "$(/opt/homebrew/bin/brew shellenv)"' >> ~/.zshrc
            eval "$(/opt/homebrew/bin/brew shellenv)"
        else
            echo 'eval "$(/usr/local/bin/brew shellenv)"' >> ~/.zshrc
            eval "$(/usr/local/bin/brew shellenv)"
        fi
    fi
    
    # Install Node.js
    echo "📦 Installing Node.js..."
    brew install node
else
    echo "✅ Node.js is already installed: $(node --version)"
fi

# Install dependencies
echo "📦 Installing project dependencies..."
npm install

# Generate Prisma client
echo "🗄️ Generating Prisma client..."
npx prisma generate

# Create database (SQLite for development)
echo "🗄️ Setting up database..."
npx prisma db push

echo ""
echo "🎉 Setup complete! You can now start the server with:"
echo "   npm run start:dev"
echo ""
echo "📚 API Documentation will be available at:"
echo "   http://localhost:3000/api/docs"
echo ""
