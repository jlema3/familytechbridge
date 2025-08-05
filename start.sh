#!/bin/bash

# Family Tech Bridge MVP Startup Script

echo "🌉  Family Tech Bridge MVP Setup"
echo "=================================="

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed."
    echo "Please install Node.js (v16 or higher) from https://nodejs.org/"
    echo ""
    echo "On macOS, you can install it using:"
    echo "brew install node"
    echo ""
    echo "Or download from: https://nodejs.org/en/download/"
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node --version | cut -d'v' -f2)
echo "✅ Node.js version: $NODE_VERSION"

# Navigate to backend directory
cd backend

# Install dependencies if node_modules doesn't exist
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
    if [ $? -ne 0 ]; then
        echo "❌ Failed to install dependencies"
        exit 1
    fi
    echo "✅ Dependencies installed successfully"
else
    echo "✅ Dependencies already installed"
fi

# Create .env file if it doesn't exist
if [ ! -f ".env" ]; then
    echo "⚙️  Creating environment configuration..."
    cp .env.example .env
    echo "📝 Please edit backend/.env with your configuration"
fi

echo ""
echo "🚀 Starting Family Tech Bridge MVP..."
echo "Visit http://localhost:3000 to view the application"
echo "Press Ctrl+C to stop the server"
echo ""

# Start the server
npm run dev
