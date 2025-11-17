# 🚀 Quick Start Guide

## 📋 Current Status

✅ **Backend & Frontend** - Fully implemented
✅ **Dependencies** - Installed
✅ **`.env` file** - Created
⚠️  **Database** - Needs configuration

## ⚡ Start in 3 Steps

### Step 1: Configure Database
Choose ONE option:

**Option A - MongoDB Atlas (Cloud, Easy):**
```bash
# 1. Sign up at https://www.mongodb.com/cloud/atlas
# 2. Create a free cluster
# 3. Get your connection string
# 4. Edit backend/.env and update MONGODB_URI
```

**Option B - Local MongoDB (If installed):**
```bash
# If you have MongoDB installed locally:
brew services start mongodb-community@7.0  # macOS
# or
sudo systemctl start mongodb  # Linux

# The .env file is already configured for local MongoDB!
```

### Step 2: Start Backend
```bash
cd backend
npm run dev
```

**Expected Output:**
```
MongoDB Connected: your-host
Server running in development mode on port 5000
```

### Step 3: Start Frontend (New Terminal)
```bash
cd frontend
npm run dev
```

**Expected Output:**
```
VITE ready in XXX ms
➜  Local:   http://localhost:3000/
```

## 🌐 Access Your Application

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:5000
- **Health Check:** http://localhost:5000/api/health

## 🎯 First Time Usage

### 1. Register a New User
- Go to http://localhost:3000/register
- Fill in your details
- Click "Create Account"
- You'll get a unique QR tag!

### 2. Download Your QR Tag
- Navigate to "QR Tag" in the sidebar
- Click "Download QR Tag PDF"
- Print and attach to your waste bin

### 3. Schedule a Collection
- Click "Schedule Collection"
- Select waste type and quantity
- Choose preferred date and time
- Submit the request

### 4. View Your Bills
- Click "My Bills"
- See automatically generated bills
- Pay online using the payment system

### 5. Admin Access (Optional)
To create an admin account:
- Register normally first
- Use MongoDB Compass or Atlas to update your user
- Change `role` field from "resident" to "admin"
- Refresh and access admin features at `/admin`

## 🔧 Common Issues & Solutions

### Issue: Backend won't start
**Error:** `uri parameter must be a string`
```bash
# Solution: Update backend/.env with your MongoDB URI
cd backend
nano .env  # Edit MONGODB_URI line
```

### Issue: MongoDB connection failed
**Error:** `connect ECONNREFUSED`
```bash
# Solution: Start MongoDB service
brew services start mongodb-community@7.0  # macOS
# or use MongoDB Atlas (cloud option)
```

### Issue: Port already in use
**Error:** `Port 5000 is already in use`
```bash
# Solution: Kill the process or change port in .env
lsof -ti:5000 | xargs kill -9
```

### Issue: Frontend shows connection error
**Solution:** Make sure backend is running on port 5000

## 📚 Documentation Files

- **`README.md`** - Complete project documentation
- **`DATABASE_SETUP.md`** - Detailed database setup guide
- **`setup.md`** - Full setup instructions
- **`PROJECT_STATUS.md`** - Project overview and features

## 🎨 Demo Credentials

Since this is a new installation, you need to:
1. Register your first account
2. That account can be used for testing

To create an admin account:
- Register normally
- Manually update the `role` field in the database to "admin"

## ⚡ Quick Commands

```bash
# Start everything (if you want to use the script)
./start.sh

# Start backend only
cd backend && npm run dev

# Start frontend only
cd frontend && npm run dev

# Install dependencies
cd backend && npm install
cd frontend && npm install

# Check backend health
curl http://localhost:5000/api/health
```

## 📱 Features Overview

### User Features:
- ✅ Registration & Login
- ✅ QR Tag Download
- ✅ Schedule Collections
- ✅ View Bills & Pay Online
- ✅ Payment History
- ✅ Personal Dashboard

### Admin Features:
- ✅ System Analytics Dashboard
- ✅ Manage All Collections
- ✅ View All Bills
- ✅ User Management
- ✅ Export Reports
- ✅ Assign Drivers

## 🆘 Need Help?

1. **Check terminal output** for error messages
2. **Read `DATABASE_SETUP.md`** for database issues
3. **Verify `.env` file** has correct settings
4. **Make sure MongoDB is running**
5. **Check that ports 3000 and 5000 are available**

## ✅ Success Checklist

- [ ] MongoDB is running (or Atlas is configured)
- [ ] `.env` file has correct MONGODB_URI
- [ ] Backend starts without errors
- [ ] Frontend starts without errors
- [ ] Can access http://localhost:3000
- [ ] Can register a new user
- [ ] Can download QR tag

Once all checked, you're ready to go! 🎉
