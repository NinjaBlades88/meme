#!/bin/bash

echo "🔧 Killing old processes and starting fresh..."
echo ""

# Kill any process using port 3000
echo "Killing processes on port 3000..."
lsof -ti:3000 | xargs kill -9 2>/dev/null
sleep 1

# Kill any process using port 3001
echo "Killing processes on port 3001..."
lsof -ti:3001 | xargs kill -9 2>/dev/null
sleep 1

# Kill any process using port 3002
echo "Killing processes on port 3002..."
lsof -ti:3002 | xargs kill -9 2>/dev/null
sleep 1

# Kill any nodemon/vite processes
echo "Killing nodemon and vite..."
pkill -f nodemon 2>/dev/null
pkill -f vite 2>/dev/null
sleep 1

echo ""
echo "✅ All old processes killed"
echo ""
echo "Starting app..."
echo ""

npm run dev
