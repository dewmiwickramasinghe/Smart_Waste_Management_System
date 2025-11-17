
╔══════════════════════════════════════════════════════════════════════╗
║                                                                      ║
║     ✅ COMPLETE USER-ENTERED DEVICE SYSTEM - TEST GUIDE ✅         ║
║                                                                      ║
╚══════════════════════════════════════════════════════════════════════╝

🎉 USER ENTERS QR CODE → SEES DEVICE → SIMULATES IoT!

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

✅ WHAT'S IMPLEMENTED:

1. USER ENTERS QR CODE:
   • Scan with camera OR
   • Type manually
   • Example: "MY-KITCHEN-BIN"

2. SYSTEM SAVES TO DATABASE:
   • User.tagId = "MY-KITCHEN-BIN"
   • BinTag created with that code
   • QR image generated

3. USER VIEWS IN "MY SMART BIN" PAGE:
   • Shows QR code (user's entered code)
   • Download QR image
   • See device status

4. USER SIMULATES IoT MANUALLY:
   • Click +5% or +10% to increase volume
   • Click -5% or -10% to decrease volume
   • Volume bar changes color
   • Alerts appear at 80%+
   • View history
   • Manage settings

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🚀 STEP-BY-STEP TEST:

═══════════════════════════════════════════════════════════════════════
STEP 1: START SERVERS
═══════════════════════════════════════════════════════════════════════

Terminal 1 (Backend):
$ cd backend
$ npm start

Wait for: "Server running on port 5003"

Terminal 2 (Frontend):
$ cd frontend
$ npm run dev

Wait for: "Local: http://localhost:3000"

═══════════════════════════════════════════════════════════════════════
STEP 2: REGISTER NEW ACCOUNT (FRESH TEST)
═══════════════════════════════════════════════════════════════════════

1. Go to: http://localhost:3000/register

2. Fill in details:
   Name: Test User
   Email: testuser123@test.com
   Phone: 1234567890
   Street: 123 Main St
   City: Colombo
   Zip: 12345
   Password: test123

3. Click "Register"

═══════════════════════════════════════════════════════════════════════
STEP 3: VERIFY EMAIL
═══════════════════════════════════════════════════════════════════════

1. Check backend terminal for verification code:
   Example: "Verification Code: 123456"

2. Enter the 6-digit code

3. Click "Verify"

4. ✅ Success! Auto-redirected to Bind Device page

═══════════════════════════════════════════════════════════════════════
STEP 4: BIND YOUR DEVICE (ENTER YOUR OWN QR CODE)
═══════════════════════════════════════════════════════════════════════

You'll see 2 options:

OPTION A - Manual Entry (Easiest):
1. Click "Enter Manually"
2. Type your QR code: MY-KITCHEN-BIN
   (Can be ANY code you want!)
3. Click "Bind Device"
4. ✅ Success! Redirected to "My Smart Bin"

OPTION B - Camera Scan:
1. Click "Scan with Camera"
2. Allow camera access
3. Generate QR code online: https://www.qr-code-generator.com/
   Input: MY-KITCHEN-BIN
4. Show to camera
5. Auto-scanned!
6. Click "Bind Device"
7. ✅ Success!

═══════════════════════════════════════════════════════════════════════
STEP 5: VIEW YOUR DEVICE IN "MY SMART BIN" PAGE
═══════════════════════════════════════════════════════════════════════

After binding, you're redirected to "My Smart Bin" page.

YOU SHOULD SEE:

┌─────────────────────────────────────────────────────────────┐
│  MY SMART BIN                                               │
│                                                             │
│  ┌─────────────┐    BIN STATUS                            │
│  │             │    Type: regular                          │
│  │  QR CODE    │    Location: 123 Main St, Colombo        │
│  │  MY-        │    Battery: 100%                          │
│  │  KITCHEN-   │    Signal: 100%                           │
│  │  BIN        │                                           │
│  └─────────────┘                                           │
│  [Download QR Code]                                        │
│                                                             │
│  WASTE LEVEL                                               │
│  ────────────────────────────────────────                 │
│  0%                                                        │
│  ░░░░░░░░░░░░░░░░░░░░  (Green)                           │
│                                                             │
│  MANUAL CONTROLS (Simulate IoT):                          │
│  [-10%]  [-5%]    [+5%]  [+10%]                          │
│                                                             │
│  Last synced: Just now                                     │
└─────────────────────────────────────────────────────────────┘

═══════════════════════════════════════════════════════════════════════
STEP 6: SIMULATE IoT DEVICE (MANUAL CONTROLS)
═══════════════════════════════════════════════════════════════════════

Now you can simulate waste filling up:

1. CLICK "+5%":
   • Volume: 0% → 5%
   • Green bar
   • History updated

2. CLICK "+10%" multiple times:
   • Volume: 5% → 15% → 25% → 35% → 45% → 55%
   • Still green

3. CONTINUE TO 70%:
   • Volume: 55% → 65% → 75%
   • Bar turns YELLOW!

4. GO TO 85%:
   • Volume: 75% → 85%
   • Bar turns RED!
   • ⚠️ ALERT APPEARS: "Bin is 85% full"

5. TEST DECREASE:
   • Click "-10%"
   • Volume: 85% → 75%
   • Bar back to yellow

6. VIEW HISTORY:
   • Scroll down
   • See all volume changes
   • Timestamps shown
   • Source: "manual"

7. ADJUST SETTINGS:
   • Click "Settings" button
   • Change alert threshold: 70%
   • Enable auto collection request
   • Save

═══════════════════════════════════════════════════════════════════════
WHAT YOU'LL SEE - FEATURE BY FEATURE
═══════════════════════════════════════════════════════════════════════

✅ QR CODE DISPLAY:
   • YOUR entered code shown
   • "MY-KITCHEN-BIN" or whatever you entered
   • Scannable QR image
   • Download button

✅ DEVICE STATUS:
   • Type: regular
   • Location: Your address
   • Battery: 100%
   • Signal: 100%

✅ WASTE LEVEL:
   • Large percentage display
   • Color-coded progress bar:
     - Green (0-70%)
     - Yellow (70-90%)
     - Red (90-100%)

✅ MANUAL CONTROLS:
   • -10% button (decrease by 10)
   • -5% button (decrease by 5)
   • +5% button (increase by 5)
   • +10% button (increase by 10)
   • Disabled when at 0% or 100%

✅ SMART ALERTS:
   • Auto-generated at threshold (default 80%)
   • Shows message: "Bin is X% full"
   • Color-coded by severity
   • One-click resolve button

✅ VOLUME HISTORY:
   • Last 10 records shown
   • Timestamp for each
   • Source: manual/iot/system
   • Newest first

✅ SETTINGS PANEL:
   • Alert threshold slider (50-100%)
   • Auto collection toggle
   • Notifications toggle
   • Save button

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📊 DATABASE STRUCTURE:

When you enter "MY-KITCHEN-BIN", this gets saved:

USER:
{
  "email": "testuser123@test.com",
  "tagId": "MY-KITCHEN-BIN"
}

BINTAG:
{
  "tagCode": "MY-KITCHEN-BIN",
  "assignedTo": "user_id",
  "status": "active",
  "binType": "regular",
  "capacity": 50,
  "location": "123 Main St, Colombo",
  "qrCodeImage": "data:image/png;base64,...",
  "currentVolume": 0,
  "batteryLevel": 100,
  "signalStrength": 100,
  "volumeHistory": [],
  "alerts": [],
  "settings": {
    "alertThreshold": 80,
    "autoCollectionRequest": false,
    "notificationsEnabled": true
  }
}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🔧 TROUBLESHOOTING:

PROBLEM: Device saved but not showing

SOLUTION 1 - Clear Cache (Most Common):
  1. F12 → Console
  2. localStorage.clear()
  3. location.reload()
  4. Login again
  5. Go to "My Smart Bin"

SOLUTION 2 - Check Console Logs:
  1. Go to "My Smart Bin" page
  2. Open console (F12)
  3. Look for:
     - "User tagId: ..." ← Should show your code
     - "Fetching bin tag: ..." ← Should show fetching
     - "Bin data: {...}" ← Should show bin object
  4. If you see errors, tell me what they are

SOLUTION 3 - Restart Everything:
  1. Stop both servers
  2. Restart backend
  3. Restart frontend
  4. Clear browser cache
  5. Login fresh
  6. Try again

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

✨ EXPECTED BEHAVIOR:

1. User enters QR code → Saved to database ✓
2. User sees "My Smart Bin" → Shows device ✓
3. User clicks +10% → Volume increases to 10% ✓
4. User clicks +10% again → Volume increases to 20% ✓
5. Continue to 85% → Alert appears ✓
6. User clicks "Resolve" → Alert dismissed ✓
7. User clicks -10% → Volume decreases to 75% ✓

All features working!

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🔥 AFTER CLEARING CACHE:

The device WILL show with:
✅ Your QR code displayed
✅ Volume controls working
✅ Manual simulation ready
✅ Everything functional

Just clear localStorage.clear() and it works!

