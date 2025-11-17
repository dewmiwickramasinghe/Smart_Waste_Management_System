# 🚀 MongoDB Atlas Setup - Step by Step

Since MongoDB is not installed locally, let's use MongoDB Atlas (cloud) - it's free and takes 5 minutes!

## 📝 Step-by-Step Guide

### Step 1: Create Account (2 minutes)
1. Go to **https://www.mongodb.com/cloud/atlas**
2. Click **"Try Free"** or **"Sign Up"**
3. You can sign up with:
   - Google account (fastest)
   - Email address
   - GitHub account

### Step 2: Create a Free Cluster (2 minutes)
1. After login, you'll see **"Build a Database"**
2. Choose **"M0 FREE"** tier
3. Select a cloud provider (AWS recommended)
4. Choose a region closest to you
5. Leave cluster name as default or change it
6. Click **"Create"**
7. Wait 1-3 minutes for cluster creation

### Step 3: Create Database User (1 minute)
1. You'll see a popup: **"Security Quickstart"**
2. Under **"How would you like to authenticate your connection?"**
3. Choose **"Username and Password"**
4. Enter:
   - Username: `wastemanager` (or any name you like)
   - Password: Click "Autogenerate Secure Password" or create your own
   - **IMPORTANT:** Click the copy button to save your password!
5. Click **"Create User"**

### Step 4: Add Your IP Address (30 seconds)
1. Still in the popup, scroll down to **"Where would you like to connect from?"**
2. Choose **"My Local Environment"**
3. Click **"Add My Current IP Address"**
4. Or choose **"Allow Access from Anywhere"** (easier for development)
5. Click **"Finish and Close"**

### Step 5: Get Connection String (1 minute)
1. Click **"Connect"** button on your cluster
2. Choose **"Drivers"**
3. Select:
   - Driver: **Node.js**
   - Version: **5.5 or later**
4. Copy the connection string - it looks like:
   ```
   mongodb+srv://wastemanager:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```

### Step 6: Update Your .env File (1 minute)
1. **Open your backend/.env file:**
   ```bash
   cd backend
   nano .env
   # or use VSCode: code .env
   # or use any text editor
   ```

2. **Find this line:**
   ```
   MONGODB_URI=mongodb://localhost:27017/smart-waste-db
   ```

3. **Replace it with your Atlas connection string:**
   ```
   MONGODB_URI=mongodb+srv://wastemanager:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/smart-waste-db?retryWrites=true&w=majority
   ```

   **Important Changes:**
   - Replace `<password>` with your actual password (the one you copied)
   - Add `/smart-waste-db` after `.net/` and before the `?`

4. **Example:**
   ```
   # Before (what you might copy from Atlas):
   mongodb+srv://wastemanager:<password>@cluster0.abc123.mongodb.net/?retryWrites=true&w=majority

   # After (what you should have in .env):
   MONGODB_URI=mongodb+srv://wastemanager:MySecurePass123@cluster0.abc123.mongodb.net/smart-waste-db?retryWrites=true&w=majority
   ```

5. **Save the file**

### Step 7: Restart Backend (30 seconds)
1. Go to your backend terminal
2. Press `Ctrl + C` to stop the server (if running)
3. Start it again:
   ```bash
   npm run dev
   ```

4. **Look for success message:**
   ```
   MongoDB Connected: cluster0-shard-00-00.xxxxx.mongodb.net
   Server running in development mode on port 5000
   ```

## ✅ Verification Checklist

- [ ] Created MongoDB Atlas account
- [ ] Created free cluster (M0)
- [ ] Created database user with password
- [ ] Added IP address to whitelist
- [ ] Copied connection string
- [ ] Updated backend/.env file
- [ ] Replaced `<password>` with actual password
- [ ] Added `/smart-waste-db` to connection string
- [ ] Restarted backend server
- [ ] Saw "MongoDB Connected" message

## 🎉 Success!

Once you see **"MongoDB Connected"**, your database is ready!

Now you can:
1. ✅ Keep backend running
2. ✅ Start frontend in another terminal: `cd frontend && npm run dev`
3. ✅ Visit http://localhost:3000
4. ✅ Register your first user
5. ✅ Start using the application!

## 🔍 Viewing Your Data

You can see your data in MongoDB Atlas:
1. Go to your cluster in Atlas
2. Click **"Browse Collections"**
3. You'll see your database `smart-waste-db`
4. Collections will appear as you use the app:
   - `users` - Registered users
   - `bintags` - QR tags
   - `collectionrequests` - Collection schedules
   - `bills` - Generated bills
   - `payments` - Payment records

## 🆘 Troubleshooting

### Error: "Authentication failed"
- **Issue:** Wrong password in connection string
- **Solution:** Double-check your password, ensure no special characters need URL encoding

### Error: "Not authorized on admin to execute command"
- **Issue:** User doesn't have correct permissions
- **Solution:** In Atlas, go to Database Access → Edit your user → Give "Atlas admin" role

### Error: "IP not whitelisted"
- **Issue:** Your IP address is not allowed
- **Solution:** In Atlas, go to Network Access → Add your current IP or "Allow from Anywhere"

### Error: "Connection string is invalid"
- **Issue:** Formatting error in MONGODB_URI
- **Solution:** Make sure format is exact:
  ```
  mongodb+srv://username:password@cluster.mongodb.net/smart-waste-db?retryWrites=true&w=majority
  ```

## 💡 Tips

- **Keep your password safe** - Don't commit .env to Git
- **Free tier limits** - 512MB storage (plenty for development)
- **Cluster auto-pauses** - After 60 days of inactivity (free tier)
- **Use MongoDB Compass** - Download the GUI tool to view data visually

## 🔗 Useful Links

- **Atlas Dashboard:** https://cloud.mongodb.com/
- **MongoDB Compass:** https://www.mongodb.com/products/compass
- **Documentation:** https://docs.atlas.mongodb.com/
