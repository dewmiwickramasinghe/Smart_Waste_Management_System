# Smart Waste Management System - Setup Guide

## 🚀 Quick Start

### 1. Environment Setup

Create a `.env` file in the `backend` directory with the following content:

```env
# Server Configuration
NODE_ENV=development
PORT=5000

# Database Configuration
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/smart-waste-db

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here_make_it_long_and_secure
JWT_EXPIRE=7d

# Stripe Configuration (for payments)
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key_here
STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key_here

# Cloudinary Configuration (for file uploads)
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

# Email Configuration (for notifications)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
```

### 2. Database Setup

#### Option A: MongoDB Atlas (Recommended)
1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free account and cluster
3. Get your connection string
4. Replace the `MONGODB_URI` in your `.env` file

#### Option B: Local MongoDB
1. Install MongoDB locally
2. Start MongoDB service
3. Use `MONGODB_URI=mongodb://localhost:27017/smart-waste-db`

### 3. Payment Setup (Optional for testing)

1. Go to [Stripe Dashboard](https://dashboard.stripe.com/)
2. Get your test API keys
3. Update the Stripe keys in your `.env` file

### 4. Running the Application

#### Start Backend Server
```bash
cd backend
npm run dev
```

#### Start Frontend Server (in a new terminal)
```bash
cd frontend
npm run dev
```

### 5. Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **API Health Check**: http://localhost:5000/api/health

## 🔐 Default Admin Account

To create an admin account, you can either:

1. **Register normally** and then update the user role in the database
2. **Use MongoDB Compass** to manually update a user's role to "admin"

## 🧪 Testing the Application

### 1. User Registration
- Go to http://localhost:3000/register
- Create a new account
- Download your QR tag

### 2. Schedule Collection
- Login and go to "Schedule Collection"
- Fill out the form and submit

### 3. Admin Features
- Login with an admin account
- Access admin dashboard at http://localhost:3000/admin

## 🛠️ Troubleshooting

### Common Issues:

1. **Database Connection Error**
   - Check your MongoDB URI
   - Ensure MongoDB is running
   - Verify network connectivity

2. **CORS Errors**
   - Make sure backend is running on port 5000
   - Check frontend proxy configuration in vite.config.js

3. **JWT Errors**
   - Ensure JWT_SECRET is set in .env
   - Check token expiration settings

4. **Payment Errors**
   - Verify Stripe keys are correct
   - Use test keys for development

## 📱 Features Overview

### For Users:
- ✅ User Registration & Login
- ✅ QR Tag Generation & Download
- ✅ Waste Collection Scheduling
- ✅ Bill Management & Payments
- ✅ Payment History
- ✅ Personal Dashboard

### For Admins:
- ✅ Admin Dashboard with Analytics
- ✅ Collection Management
- ✅ Bill Management
- ✅ User Management
- ✅ Reports & Export
- ✅ Driver Assignment

## 🔧 Development Notes

- The application uses JWT for authentication
- All sensitive data is stored in environment variables
- QR codes are generated server-side and stored as PDFs
- Stripe integration is ready for production use
- The app is fully responsive and mobile-friendly

## 🚀 Production Deployment

### Backend (Render/Heroku):
1. Connect GitHub repository
2. Set environment variables
3. Deploy with automatic builds

### Frontend (Vercel/Netlify):
1. Connect GitHub repository
2. Set build command: `npm run build`
3. Set output directory: `dist`

### Database:
- Use MongoDB Atlas for production
- Configure proper security groups
- Set up backups and monitoring
