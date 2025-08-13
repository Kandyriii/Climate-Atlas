# Simple Setup Guide - Get Registration & Login Working! 🚀

## What We Need to Do (3 Simple Steps)

### Step 1: Start Your Backend Server
```bash
# Open a new terminal/command prompt
cd backend
npm install
npm start
```

**Expected Output:**
```
✅ Database connected successfully!
🚀 Server running on http://localhost:3001
📊 Database: climate_atlas on localhost:3306
```

### Step 2: Test the Frontend
1. Open your frontend in browser
2. Try to register a new user
3. Check if you see the user in your MySQL database (phpMyAdmin)

### Step 3: Test Login
1. Try to login with the user you just registered
2. Should work and redirect to dashboard

## If Something Goes Wrong

### Check 1: Is Backend Running?
- Open browser to: `http://localhost:3001`
- Should see some response (even if it's an error)

### Check 2: Database Connection
- Make sure MySQL is running
- Check your database credentials in the backend

### Check 3: Frontend Console
- Open browser developer tools (F12)
- Look for any error messages in Console tab

## What This System Does Now

✅ **Registration**: Sends data to MySQL database via backend API
✅ **Login**: Checks credentials against MySQL database
✅ **Simple**: No complex localStorage fallbacks
✅ **Direct**: Frontend → Backend → MySQL

## Files That Matter

- `backend_api_example.js` - Your backend server
- `src/services/databaseService.ts` - Frontend service (simplified)
- `src/components/Dashboard.tsx` - Registration/login forms

## That's It! 

Once your backend is running, registration and login should work directly with your MySQL database. No more localStorage simulation!

