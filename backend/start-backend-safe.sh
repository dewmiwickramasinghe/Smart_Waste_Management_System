#!/bin/bash

# Start backend with crash protection

echo "╔══════════════════════════════════════════════════════════════════════╗"
echo "║                                                                      ║"
echo "║           🛡️  STARTING BACKEND WITH CRASH PROTECTION 🛡️            ║"
echo "║                                                                      ║"
echo "╚══════════════════════════════════════════════════════════════════════╝"
echo ""

cd backend

# Kill any existing node processes
echo "🔄 Checking for existing processes..."
pkill -f "node.*server.js" || true
sleep 1

# Start backend with auto-restart on crash
echo "🚀 Starting backend with auto-restart..."
echo "✅ If backend crashes, it will auto-restart"
echo "✅ Press Ctrl+C to stop"
echo ""

while true; do
  npm start
  EXIT_CODE=$?
  echo ""
  echo "⚠️  Backend stopped with exit code: $EXIT_CODE"
  echo "🔄 Restarting in 2 seconds..."
  echo ""
  sleep 2
done
