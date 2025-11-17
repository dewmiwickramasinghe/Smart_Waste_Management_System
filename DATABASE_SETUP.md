# 🗄️ Database Setup Guide

The backend server needs MongoDB to run. You have two options:

## Option 1: MongoDB Atlas (Cloud - Recommended) ☁️

### Steps:
1. **Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)**
2. **Create a free account** (if you don't have one)
3. **Create a new cluster** (free tier available)
4. **Create a database user:**
   - Click on "Database Access" in the left sidebar
   - Click "Add New Database User"
   - Choose "Password" authentication
   - Set username and password
   - Grant "Read and write to any database" privileges

5. **Whitelist your IP:**
   - Click on "Network Access" in the left sidebar
   - Click "Add IP Address"
   - Choose "Allow Access from Anywhere" (for development)
   - Or add your specific IP address

6. **Get your connection string:**
   - Click on "Database" in the left sidebar
   - Click "Connect" on your cluster
   - Choose "Connect your application"
   - Copy the connection string
   - It will look like: `mongodb+srv://username:password@cluster.mongodb.net/`

7. **Update your `.env` file:**
   ```bash
   cd backend
   nano .env  # or use any text editor
   ```
   
   Replace this line:
   ```
   MONGODB_URI=mongodb://localhost:27017/smart-waste-db
   ```
   
   With your Atlas connection string:
   ```
   MONGODB_URI=mongodb+srv://yourusername:yourpassword@cluster0.xxxxx.mongodb.net/smart-waste-db?retryWrites=true&w=majority
   ```
   
   Make sure to:
   - Replace `yourusername` with your database user
   - Replace `yourpassword` with your database password
   - Add `/smart-waste-db` before the query parameters

8. **Save the file and restart your backend server**

---

## Option 2: Local MongoDB (For Development) 💻

### For macOS:

1. **Install MongoDB using Homebrew:**
   ```bash
   brew tap mongodb/brew
   brew install mongodb-community@7.0
   ```

2. **Start MongoDB service:**
   ```bash
   brew services start mongodb-community@7.0
   ```

3. **Verify it's running:**
   ```bash
   mongo --version
   ```

4. **Your `.env` file is already configured for local MongoDB:**
   ```
   MONGODB_URI=mongodb://localhost:27017/smart-waste-db
   ```

5. **Just restart your backend server!**

### For Windows:

1. **Download MongoDB:**
   - Go to [MongoDB Download Center](https://www.mongodb.com/try/download/community)
   - Download the Windows installer
   - Run the installer and follow the setup wizard

2. **Start MongoDB:**
   - MongoDB should start automatically as a Windows Service
   - Or run manually: `mongod` in Command Prompt

3. **Your connection string:**
   ```
   MONGODB_URI=mongodb://localhost:27017/smart-waste-db
   ```

### For Linux:

1. **Install MongoDB:**
   ```bash
   # Ubuntu/Debian
   sudo apt-get install mongodb
   
   # Or follow official guide for your distribution
   ```

2. **Start MongoDB service:**
   ```bash
   sudo systemctl start mongodb
   sudo systemctl enable mongodb
   ```

3. **Use the local connection string in `.env`**

---

## 🧪 Testing Your Database Connection

After setting up your database, test the connection:

1. **Restart your backend server:**
   ```bash
   cd backend
   npm run dev
   ```

2. **Look for this message:**
   ```
   MongoDB Connected: <your-host>
   Server running in development mode on port 5000
   ```

3. **If you see an error:**
   - Check your connection string in `.env`
   - Make sure MongoDB is running
   - Verify your username/password (for Atlas)
   - Check your IP whitelist (for Atlas)

---

## 📊 Viewing Your Database

### MongoDB Compass (GUI Tool)

1. **Download [MongoDB Compass](https://www.mongodb.com/products/compass)**
2. **Install and open it**
3. **Connect using your connection string:**
   - For local: `mongodb://localhost:27017`
   - For Atlas: Your Atlas connection string

4. **Browse your database:**
   - You'll see `smart-waste-db` database
   - Collections: users, bintags, collectionrequests, bills, payments

---

## 🔧 Quick Troubleshooting

### Error: "uri parameter must be a string"
- **Solution:** Make sure your `.env` file exists and MONGODB_URI is set

### Error: "connect ECONNREFUSED"
- **Solution:** MongoDB service is not running. Start it using the commands above

### Error: "Authentication failed"
- **Solution:** Check username/password in your connection string

### Error: "Network timeout"
- **Solution:** Check your IP whitelist in MongoDB Atlas

### Error: "Invalid connection string"
- **Solution:** Make sure you replaced `<password>` with your actual password in Atlas string

---

## ✅ Current Status

Your `.env` file has been created with:
- **Default:** Local MongoDB (`mongodb://localhost:27017/smart-waste-db`)
- **To use Atlas:** Update the MONGODB_URI in `backend/.env`

Once your database is connected, the backend will automatically:
- ✅ Create database collections
- ✅ Set up indexes
- ✅ Be ready to accept requests

---

## 🚀 Next Steps

1. Choose your database option (Atlas or Local)
2. Follow the setup steps above
3. Update your `.env` file if needed
4. Restart your backend server
5. Start using the application!

Need help? Check the terminal output for specific error messages!
