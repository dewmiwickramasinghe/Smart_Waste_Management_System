#!/bin/bash

echo "🔄 Restarting Frontend with Cache Clear..."
echo ""

# Kill any existing Vite processes
echo "1. Stopping existing frontend server..."
pkill -f "vite" 2>/dev/null || echo "   No frontend server running"

# Clear Vite cache
echo ""
echo "2. Clearing Vite cache..."
cd frontend
rm -rf .vite dist node_modules/.vite 2>/dev/null
echo "   ✅ Cache cleared"

# Clear browser cache instructions
echo ""
echo "3. Now do this in your browser:"
echo "   • Open DevTools (F12 or Cmd+Option+I)"
echo "   • Right-click the refresh button"
echo "   • Select 'Empty Cache and Hard Reload'"
echo "   • Or just clear Local Storage:"
echo "     DevTools → Application → Local Storage → Clear All"

# Start fresh
echo ""
echo "4. Starting frontend server..."
npm run dev

