#!/bin/bash

echo "🚀 Setting up Cybersecurity Resource Platform"

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js v14 or higher."
    exit 1
fi

echo "✅ Node.js is installed"

# Check if MongoDB is running
if ! command -v mongod &> /dev/null; then
    echo "⚠️  MongoDB is not installed or not in PATH."
    echo "Please install MongoDB or use MongoDB Atlas."
    read -p "Do you want to continue with setup? (y/n): " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
else
    # Try to check if MongoDB is running
    if pgrep -x "mongod" > /dev/null; then
        echo "✅ MongoDB is running"
    else
        echo "⚠️  MongoDB is installed but not running"
        echo "Please start MongoDB before running the application"
    fi
fi

# Install backend dependencies
echo "📦 Installing backend dependencies..."
cd "$(dirname "$0")"
npm install

# Create uploads directory
echo "📁 Creating uploads directory..."
mkdir -p uploads

# Copy environment file
if [ ! -f .env ]; then
    echo "📄 Creating .env file from template..."
    cp .env.example .env
    echo "⚠️  Please update the .env file with your configuration"
fi

# Install frontend dependencies
echo "📦 Installing frontend dependencies..."
cd client
npm install

# Create frontend environment file
if [ ! -f .env ]; then
    echo "📄 Creating frontend .env file..."
    echo "REACT_APP_API_URL=http://localhost:5000/api" > .env
fi

cd ..

echo ""
echo "🎉 Setup completed!"
echo ""
echo "To start the application:"
echo ""
echo "1. Start MongoDB (if using local):"
echo "   - macOS: brew services start mongodb-community"
echo "   - Ubuntu: sudo systemctl start mongod"
echo "   - Windows: net start MongoDB"
echo ""
echo "2. Start the backend server:"
echo "   npm start"
echo "   or for development: npm run dev"
echo ""
echo "3. Start the frontend (in a new terminal):"
echo "   cd client && npm start"
echo ""
echo "4. Open your browser and navigate to:"
echo "   - Frontend: http://localhost:3000"
echo "   - Backend API: http://localhost:5000"
echo ""
echo "📚 For more details, check the README.md file"