# Echo - Setup Guide

## Quick Start (Local Development)

### 1. Install PostgreSQL

**macOS (using Homebrew):**
```bash
brew install postgresql@15
brew services start postgresql@15
```

**Alternative - Use Postgres.app:**
- Download from [postgresapp.com](https://postgresapp.com/)
- Easy GUI for managing PostgreSQL on macOS

**Linux:**
```bash
sudo apt-get install postgresql postgresql-contrib
sudo service postgresql start
```

### 2. Create Database

```bash
# Connect to PostgreSQL
psql postgres

# In psql prompt:
CREATE DATABASE echo_dev;
\q
```

### 3. Run Database Migration

```bash
# From the Echo project directory
psql echo_dev < server/db/schema.sql
```

### 4. Install Node Dependencies

```bash
npm install
```

### 5. Configure Environment

The `.env` file already exists with default values:
```
DATABASE_URL=postgresql://localhost:5432/echo_dev
JWT_SECRET=your-secret-key-change-this-in-production
PORT=3000
NODE_ENV=development
```

**IMPORTANT:** Change `JWT_SECRET` to a secure random string for production!

Generate a secure secret:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 6. Start the Server

```bash
npm start
```

Server runs on: http://localhost:3000

## Testing the App

1. **Open browser** → http://localhost:3000
2. **Sign up** → Create a new account
3. **Upload photos** → Drag & drop or select files
4. **Start swiping** → Review photos with like/dislike
5. **View gallery** → See your liked photos

## Troubleshooting

### PostgreSQL Connection Error

**Error:** `ECONNREFUSED` or `database "echo_dev" does not exist`

**Fix:**
```bash
# Check if PostgreSQL is running
brew services list | grep postgresql
# or
ps aux | grep postgres

# Start PostgreSQL
brew services start postgresql@15

# Create database if missing
createdb echo_dev

# Verify connection
psql echo_dev -c "SELECT version();"
```

### Port Already in Use

**Error:** `EADDRINUSE: address already in use :::3000`

**Fix:**
```bash
# Find process using port 3000
lsof -i :3000

# Kill the process (replace PID with actual process ID)
kill -9 <PID>

# Or use a different port in .env
PORT=3001
```

### File Upload Errors

**Error:** `ENOENT: no such file or directory`

**Fix:**
The `server/uploads/` directory is created automatically by Multer.
If you see errors, ensure proper write permissions:
```bash
chmod 755 server/uploads
```

### JWT Token Errors

**Error:** `Invalid token` or `jwt malformed`

**Fix:**
- Clear localStorage in browser DevTools (Application tab)
- Ensure `JWT_SECRET` in `.env` matches server configuration
- Try logging out and logging back in

## Database Management

### View all users:
```bash
psql echo_dev -c "SELECT id, email, created_at FROM users;"
```

### View all photos:
```bash
psql echo_dev -c "SELECT id, user_id, status, uploaded_at FROM photos;"
```

### Reset database:
```bash
psql echo_dev -c "DROP TABLE IF EXISTS photos CASCADE;"
psql echo_dev -c "DROP TABLE IF EXISTS users CASCADE;"
psql echo_dev < server/db/schema.sql
```

### Delete all photos for a user:
```bash
psql echo_dev -c "DELETE FROM photos WHERE user_id = '<user-id-here>';"
```

## Development Tips

### Watch mode (auto-restart on file changes):
```bash
npm run dev
```

### Check server logs:
The console will show all API requests and errors.

### Test API endpoints with curl:

**Signup:**
```bash
curl -X POST http://localhost:3000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

**Login:**
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

**Get stats (replace TOKEN):**
```bash
curl http://localhost:3000/api/photos/stats \
  -H "Authorization: Bearer <YOUR_TOKEN_HERE>"
```

## Production Deployment

See [README.md](README.md) for Railway deployment instructions.

Key differences for production:
1. Use strong `JWT_SECRET` (32+ random characters)
2. Set `NODE_ENV=production`
3. Use managed PostgreSQL (Railway provides this)
4. Enable HTTPS (Railway provides this)
5. Set up proper CORS origins if needed

## File Structure

```
Echo/
├── node_modules/        # Dependencies (created by npm install)
├── public/             # Frontend static files
├── server/
│   ├── uploads/        # User photo uploads (created automatically)
│   │   └── {user-id}/  # Each user gets their own folder
│   ├── routes/         # API endpoints
│   ├── middleware/     # Auth middleware
│   └── db/            # Database schema
├── .env               # Environment variables
├── package.json       # Dependencies & scripts
└── README.md         # Documentation
```

## Next Steps

Once the app is running locally:
1. Test the full user flow (signup → upload → swipe → gallery)
2. Upload real photos to test the swipe interaction
3. Check browser console for any errors
4. Test on mobile device (use your local IP address)
5. Deploy to Railway when ready!

## Need Help?

- Check server console for error messages
- Check browser DevTools Console tab
- Check browser DevTools Network tab for failed API requests
- Review the API documentation in [README.md](README.md)
