# 🔧 Troubleshooting Guide

## Fixed Issues

### ✅ Port Mismatch Issue (FIXED)
**Problem:** Frontend trying to connect to port 3001 instead of 5000  
**Solution:** Created custom axios configuration with proper baseURL

**What was done:**
- Created `frontend/src/utils/axios.js` with proper configuration
- Updated all components to use the custom axios instance
- Configured axios interceptor to automatically add auth tokens
- All API calls now use relative paths (e.g., `/auth/login` instead of `/api/auth/login`)

## Common Issues & Solutions

### Backend Issues

#### 1. MongoDB Connection Error
**Error:** `uri parameter to openUri() must be a string`  
**Solution:**
```bash
# Make sure backend/.env exists and has MONGODB_URI set
cd backend
cat .env | grep MONGODB_URI
# Should show: MONGODB_URI=mongodb://...
```

#### 2. Port Already in Use
**Error:** `Port 5000 is already in use`  
**Solution:**
```bash
# Kill the process using port 5000
lsof -ti:5000 | xargs kill -9
# Or change PORT in backend/.env
```

#### 3. Module Not Found
**Error:** `Cannot find module 'xyz'`  
**Solution:**
```bash
cd backend
npm install
```

### Frontend Issues

#### 1. Vite Build Error
**Error:** Various build errors  
**Solution:**
```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
npm run dev
```

#### 2. API Connection Failed
**Error:** `Network Error` or `Failed to fetch`  
**Solution:**
- Make sure backend is running on port 5000
- Check that Vite proxy is configured (vite.config.js)
- Restart frontend server

#### 3. CORS Error
**Error:** `Access-Control-Allow-Origin`  
**Solution:**
- Backend CORS is already configured for localhost:3000
- Make sure you're accessing frontend at http://localhost:3000
- Not http://127.0.0.1:3000

### Registration/Login Issues

#### 1. 403 Forbidden on Register
**Cause:** Usually database connection issue  
**Solution:**
- Check MongoDB is connected (backend logs should show "MongoDB Connected")
- Verify .env file has correct MONGODB_URI
- Check MongoDB Atlas IP whitelist (if using Atlas)

#### 2. JWT Token Issues
**Error:** `Not authorized` or `Token invalid`  
**Solution:**
- Clear browser localStorage: `localStorage.clear()`
- Make sure JWT_SECRET is set in backend/.env
- Try logging in again

#### 3. User Already Exists
**Error:** `User already exists with this email`  
**Solution:**
- Use a different email
- Or delete the user from MongoDB

## Verification Steps

### 1. Check Backend is Running
```bash
curl http://localhost:5000/api/health
# Should return: {"success":true,"message":"Server is running",...}
```

### 2. Check Frontend is Running
```bash
curl http://localhost:3000
# Should return HTML content
```

### 3. Test API Endpoint
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"wrong"}'
# Should return 401 error (expected for wrong credentials)
```

## Quick Fixes

### Reset Everything
```bash
# Stop all servers
pkill -f "node.*vite"
pkill -f "node.*nodemon"

# Clear caches
cd frontend
rm -rf node_modules .vite
npm install

cd ../backend
rm -rf node_modules
npm install

# Restart
cd backend && npm run dev &
cd frontend && npm run dev &
```

### Clear Browser Data
1. Open DevTools (F12)
2. Application tab → Local Storage → Clear
3. Refresh page (Ctrl+R or Cmd+R)

## Still Having Issues?

1. **Check console logs** - Both browser and terminal
2. **Verify environment** - Make sure .env file has all required variables
3. **Check MongoDB** - Connection must be successful
4. **Restart servers** - Sometimes a clean restart helps
5. **Check ports** - 3000 (frontend) and 5000 (backend) should be available

## Configuration Checklist

- [ ] MongoDB is running or Atlas is configured
- [ ] backend/.env file exists with MONGODB_URI
- [ ] Backend server starts without errors
- [ ] Frontend server starts without errors
- [ ] Can access http://localhost:3000
- [ ] Backend shows "MongoDB Connected" message
- [ ] No CORS errors in browser console
