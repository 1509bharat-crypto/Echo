# Echo - Photo Curation App

A mobile-first web app for curating your digital photo collection with a Tinder-like swipe interface.

## Features

- **Tinder-like Swipe Interface** - Review photos one by one with like/dislike gestures
- **User Authentication** - Secure JWT-based authentication
- **Photo Upload** - Drag & drop or file select for bulk uploads
- **Gallery View** - Browse your liked photos in a responsive grid
- **Mobile-First Design** - Optimized for touch interactions and mobile devices
- **Statistics Dashboard** - Track your uploaded, pending, liked, and disliked photos

## Tech Stack

### Frontend
- **Vue 3** (via CDN) - Component-based UI
- **Vue Router** - Client-side routing
- **Axios** - HTTP client for API calls
- **Vanilla CSS** - Mobile-first responsive design

### Backend
- **Node.js + Express** - REST API server
- **PostgreSQL** - Database
- **JWT** - Authentication
- **Multer** - File upload handling
- **bcrypt** - Password hashing

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- PostgreSQL (v12 or higher)

### Installation

1. **Clone the repository**
   ```bash
   cd /Users/b/Desktop/B/Echo
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up PostgreSQL database**
   ```bash
   # Create database
   createdb echo_dev

   # Run schema migration
   psql echo_dev < server/db/schema.sql
   ```

4. **Configure environment variables**

   The `.env` file already exists with default values. Update if needed:
   ```
   DATABASE_URL=postgresql://localhost:5432/echo_dev
   JWT_SECRET=your-secret-key-change-this-in-production
   PORT=3000
   NODE_ENV=development
   ```

5. **Start the server**
   ```bash
   npm start
   ```

6. **Open your browser**
   ```
   http://localhost:3000
   ```

## Project Structure

```
Echo/
├── public/                    # Frontend files
│   ├── index.html            # Main HTML (Vue app mount point)
│   ├── css/
│   │   ├── style.css        # Global styles
│   │   └── swipe.css        # Swipe interface styles
│   └── js/
│       ├── app.js           # Vue app initialization & router
│       └── components/
│           ├── LoginPage.js  # Login/signup component
│           ├── UploadPage.js # Photo upload component
│           ├── SwipePage.js  # Swipe interface component
│           └── GalleryPage.js # Gallery view component
├── server/
│   ├── index.js             # Express server
│   ├── routes/
│   │   ├── auth.js          # Authentication endpoints
│   │   ├── upload.js        # Photo upload endpoints
│   │   └── photos.js        # Photo management endpoints
│   ├── middleware/
│   │   └── auth.js          # JWT authentication middleware
│   ├── db/
│   │   └── schema.sql       # Database schema
│   └── uploads/             # Photo storage directory
├── package.json
├── .env
└── README.md
```

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Create new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - Logout user

### Photo Upload
- `POST /api/upload` - Upload photos (multipart/form-data)
- `DELETE /api/upload/:photoId` - Delete a photo

### Photo Management
- `GET /api/photos/pending` - Get next pending photo
- `PUT /api/photos/:id/like` - Mark photo as liked
- `PUT /api/photos/:id/dislike` - Mark photo as disliked
- `GET /api/photos/liked` - Get all liked photos
- `GET /api/photos/stats` - Get user statistics
- `GET /api/photos/all` - Get all photos (optional ?status filter)
- `PUT /api/photos/:id/reset` - Reset photo to pending

## User Flow

1. **Sign Up / Login** - Create account or login
2. **Upload Photos** - Drag & drop or select photos to upload
3. **Start Swiping** - Review photos one by one
4. **Like or Dislike** - Swipe right (like) or left (dislike)
5. **View Gallery** - Browse your liked photos

## Deployment (Railway)

1. **Push to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin <your-repo-url>
   git push -u origin main
   ```

2. **Deploy to Railway**
   - Go to [railway.app](https://railway.app)
   - Create new project from GitHub repo
   - Add PostgreSQL database
   - Set environment variables (JWT_SECRET, etc.)
   - Deploy!

3. **Run database migration on Railway**
   ```bash
   # In Railway's terminal
   psql $DATABASE_URL < server/db/schema.sql
   ```

## Future Features

- [ ] Google Photos API integration
- [ ] Apple Photos API integration
- [ ] Keyboard shortcuts (arrow keys for swipe)
- [ ] Undo last swipe
- [ ] AI-powered collections (MCP server integration)
- [ ] Memory generation from liked photos
- [ ] Share collections with others
- [ ] Export liked photos

## Development

```bash
# Start development server
npm start

# The server will run on http://localhost:3000
# Make changes to files and refresh browser
```

## License

MIT

## Author

Built with ❤️ for curating digital memories
