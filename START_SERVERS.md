# 🚀 Quick Start Guide - IoT Device System

## ✅ Test Devices Created!

Three IoT devices are now available in your database:

### Available Devices:

**Device 1:**
- Device ID: `WB-001`
- QR Code: `WASTE-BIN-WB-001-1234567890`

**Device 2:**
- Device ID: `WB-002`
- QR Code: `WASTE-BIN-WB-002-1234567891`

**Device 3:**
- Device ID: `WB-003`
- QR Code: `WASTE-BIN-WB-003-1234567892`

---

## 🔧 Starting the Application

### Terminal 1 - Backend Server

```bash
cd backend
npm start
```

**Expected Output:**
```
Server running in development mode on port 5003
MongoDB connected
```

### Terminal 2 - Frontend Server

```bash
cd frontend
npm run dev
```

**Expected Output:**
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:3000/
```

---

## 🧪 Testing Device Binding

### Option 1: Enter QR Code Manually

1. Open browser: `http://localhost:3000`
2. Login to your account
3. Navigate to "My Device" or `/device-setup`
4. Click **"Enter QR Code"**
5. Type: `WASTE-BIN-WB-001-1234567890`
6. Optional: Give it a name like "Kitchen Bin"
7. Click **"Link Device"**
8. ✅ Success! Device is now linked

### Option 2: Enter Device ID

1. Go to device setup page
2. Click **"Enter Device ID"**
3. Type: `WB-001`
4. Optional: Give it a name
5. Click **"Link Device"**
6. ✅ Success!

### Option 3: Scan with Camera

1. Go to device setup page
2. Click **"Scan with Camera"**
3. Allow camera access
4. Generate QR code online (e.g., qr-code-generator.com)
   - Input text: `WASTE-BIN-WB-001-1234567890`
5. Show QR code to camera
6. Auto-scanned!
7. Click **"Link Device"**
8. ✅ Success!

---

## 🎮 Testing Device Features

After linking a device, go to **"My Device"** page to:

### Volume Controls (Mock IoT)
- Click **+5%** or **+10%** to increase waste level
- Click **-5%** or **-10%** to decrease waste level
- Watch the progress bar change color:
  - 🟢 Green (0-70%): Low/Medium
  - 🟡 Yellow (70-90%): High
  - 🔴 Red (90-100%): Full

### Alerts
- Increase volume to 80% or more
- Alert automatically appears
- Click **"Resolve"** to dismiss

### Settings
- Click **"Settings"** button
- Change device name
- Adjust alert threshold (50-100%)
- Enable auto collection request
- Toggle notifications
- Click **"Save Settings"**

### Device Status
- View battery level
- Check signal strength
- See last sync time

### Volume History
- View recent activity
- See timestamps
- Check source (manual/iot/system)

---

## 🔥 Troubleshooting

### 404 Error on Device Binding

**Problem:** `POST http://localhost:3000/api/devices/bind 404 (Not Found)`

**Solutions:**
1. ✅ Make sure backend server is running on port 5003
2. ✅ Make sure frontend is running on port 3000
3. ✅ Check both terminals are active
4. ✅ Hard refresh browser (Ctrl+Shift+R or Cmd+Shift+R)

### Device Already Bound

**Problem:** Error says device is already bound

**Solution:**
1. Go to "My Device"
2. Click "Unbind" button
3. Try binding again
4. Or use a different device (WB-002 or WB-003)

### Camera Not Working

**Problem:** Camera fails to scan QR code

**Solutions:**
1. Grant camera permission when browser asks
2. Check HTTPS (required for camera access)
3. Try manual QR code entry instead
4. Or use device ID entry

---

## 📝 Summary

**✅ What You Have:**
- 3 test IoT devices in database
- Complete device binding system
- Camera QR scanning
- Manual entry options
- Device management dashboard
- Volume tracking and controls
- Alert system
- Settings panel

**🚀 What To Do:**
1. Start backend server (Terminal 1)
2. Start frontend server (Terminal 2)
3. Login to your account
4. Link a device using any method
5. Test volume controls
6. Explore device features

**🎯 Test Credentials:**

Use any of these QR codes/Device IDs:
- `WASTE-BIN-WB-001-1234567890` or `WB-001`
- `WASTE-BIN-WB-002-1234567891` or `WB-002`
- `WASTE-BIN-WB-003-1234567892` or `WB-003`

---

## 🎉 Enjoy Testing!

Your IoT device system is fully set up and ready to test!

