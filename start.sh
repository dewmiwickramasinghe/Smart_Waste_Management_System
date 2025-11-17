#!/bin/bash

echo "🚀 Starting Smart Waste Management System..."
echo "============================================="

# Check if .env file exists
if [ ! -f "backend/.env" ]; then
    echo "⚠️  No .env file found in backend directory"
    echo "📝 Creating .env template..."
    
    cat > backend/.env << EOF
# Server Configuration
NODE_ENV=development
PORT=5000

# Database Configuration (Update with your MongoDB URI)
MONGODB_URI=mongodb://localhost:27017/smart-waste-db

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here_make_it_long_and_secure_$(date +%s)
JWT_EXPIRE=7d

# Stripe Configuration (Optional - for payments)
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key_here
STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key_here

# Cloudinary Configuration (Optional - for file uploads)
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

# Email Configuration (Optional - for notifications)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
EOF
    
    echo "✅ Created .env file with default values"
    echo "🔧 Please update the MongoDB URI and other settings as needed"
    echo ""
fi

# Install dependencies if node_modules doesn't exist
if [ ! -d "backend/node_modules" ]; then
    echo "📦 Installing backend dependencies..."
    cd backend && npm install && cd ..
fi

if [ ! -d "frontend/node_modules" ]; then
    echo "📦 Installing frontend dependencies..."
    cd frontend && npm install && cd ..
fi

echo "🎯 Starting servers..."
echo ""

# Start backend in background
echo "🖥️  Starting backend server (port 5000)..."
cd backend
npm run dev &
BACKEND_PID=$!
cd ..

# Wait a moment for backend to start
sleep 3

# Start frontend in background
echo "🌐 Starting frontend server (port 3000)..."
cd frontend
npm run dev &
FRONTEND_PID=$!
cd ..

echo ""
echo "🎉 Smart Waste Management System is starting up!"
echo ""
echo "📱 Access your application:"
echo "   Frontend: http://localhost:3000"
echo "   Backend API: http://localhost:5000"
echo "   Health Check: http://localhost:5000/api/health"
echo ""
echo "🛑 To stop the servers, run:"
echo "   kill $BACKEND_PID $FRONTEND_PID"
echo ""
echo "📚 For setup help, see setup.md"
echo ""

# Save PIDs to file for easy cleanup
echo "$BACKEND_PID $FRONTEND_PID" > .server_pids

# Wait for user input to stop
echo "Press Ctrl+C to stop all servers..."
wait
