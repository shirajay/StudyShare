# StudyShare - Student Notes Sharing Platform

> A full-stack web application for sharing study notes among students. Built as a BCA 4th Semester Advanced Web Development semester-end project.

---

## 📋 Project Overview

StudyShare is a platform where students can upload, search, download, and share PDF notes with their peers. The application features role-based access control with Admin and User roles, ensuring that uploaded content is reviewed before being publicly available.

**Primary Focus:** Backend Development using Node.js, Express.js, MongoDB, and REST APIs.

---

## ✨ Features

### User Features
- ✅ Register & Login with JWT Authentication
- ✅ View Profile & Account Details
- ✅ Upload PDF Notes (with admin approval workflow)
- ✅ Edit Own Notes
- ✅ Delete Own Notes
- ✅ Download Notes (with download count tracking)
- ✅ Search Notes by keyword
- ✅ Filter Notes by Subject & Category
- ✅ Pagination for notes listing
- ✅ View Download Count on each note
- ✅ Download History tracking

### Admin Features
- ✅ View All Registered Users
- ✅ Delete User (and their notes)
- ✅ Delete Any Note
- ✅ Approve/Unapprove Uploaded Notes
- ✅ Dashboard Statistics (total users, notes, downloads, etc.)
- ✅ View Pending Notes
- ✅ Notes by Subject breakdown

### Bonus Features
- ✅ Dark Mode Toggle
- ✅ Recently Uploaded Notes (homepage)
- ✅ Top Downloaded Notes (homepage)
- ✅ Download History for each user
- ✅ Dashboard Statistics Cards

---

## 🛠️ Technologies Used

### Backend
| Technology | Purpose |
|-----------|---------|
| Node.js | Runtime environment |
| Express.js | Web framework & REST API |
| MongoDB | NoSQL Database |
| Mongoose | MongoDB ODM (Object Data Modeling) |
| JWT (jsonwebtoken) | Authentication & Authorization |
| bcryptjs | Password hashing |
| multer | File upload handling (PDF) |
| express-validator | Input validation |
| dotenv | Environment variables |
| cors | Cross-origin resource sharing |

### Frontend
| Technology | Purpose |
|-----------|---------|
| HTML5 | Page structure |
| CSS3 | Styling |
| Bootstrap 5 | UI framework & responsive design |
| Vanilla JavaScript | Client-side logic & API calls |
| Bootstrap Icons | Icon library |

### Tools
- Postman (API testing)
- VS Code (Development)
- MongoDB Compass (Database visualization)

---

## 📁 Folder Structure

```
StudyShare/
│
├── backend/
│   ├── config/
│   │   └── db.js                  # MongoDB connection configuration
│   ├── controllers/
│   │   ├── authController.js      # Authentication logic
│   │   ├── noteController.js      # Notes CRUD & search logic
│   │   └── adminController.js     # Admin operations logic
│   ├── middleware/
│   │   ├── auth.js                # JWT authentication & role authorization
│   │   └── upload.js              # Multer file upload configuration
│   ├── models/
│   │   ├── User.js                # User schema & model
│   │   ├── Note.js                # Note schema & model
│   │   ├── Download.js            # Download history schema & model
│   ├── routes/
│   │   ├── authRoutes.js          # Auth API routes
│   │   ├── noteRoutes.js          # Notes API routes
│   │   ├── adminRoutes.js         # Admin API routes
│   ├── uploads/                   # Uploaded PDF files directory
│   ├── utils/
│   │   └── errorResponse.js       # Custom error class
│   ├── server.js                  # Main server entry point
│   ├── seed.js                    # Admin user seed script
│   ├── package.json               # Node.js dependencies
│   ├── .env                       # Environment variables (local)
│   └── .env.example               # Environment variables template
│
├── frontend/
│   ├── pages/
│   │   ├── login.html             # Login page
│   │   ├── register.html          # Registration page
│   │   ├── notes.html             # Browse & search notes
│   │   ├── upload.html            # Upload notes form
│   │   ├── profile.html           # User profile & notes
│   │   └── admin.html             # Admin dashboard
│   ├── css/
│   │   └── style.css              # Custom styles
│   ├── js/
│   │   ├── common.js              # Shared utilities & API helpers
│   │   ├── auth.js                # Login & register handlers
│   │   ├── notes.js               # Notes browsing & search
│   │   ├── upload.js              # Upload form handler
│   │   ├── profile.js             # Profile & user notes
│   │   └── admin.js               # Admin dashboard logic
│   └── index.html                 # Homepage
│
└── README.md                      # Project documentation
```

---

## 🚀 Installation Guide

### Prerequisites
- Node.js (v14 or higher) - [Download](https://nodejs.org/)
- MongoDB (v4 or higher) - [Download](https://www.mongodb.com/try/download/community) or use MongoDB Atlas
- Git (optional) - [Download](https://git-scm.com/)

### Step 1: Clone or Download the Project
```bash
# If using Git
git clone <repository-url>
cd StudyShare

# Or simply download and extract the project folder
```

### Step 2: Setup Backend
```bash
# Navigate to the backend directory
cd StudyShare/backend

# Install Node.js dependencies
npm install

# Create .env file from the example
# (Already provided, but you can modify values)
# Edit .env with your MongoDB URI and JWT secret
```

### Step 3: Configure Environment Variables
Edit `backend/.env` file:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/studyshare
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRE=7d
NODE_ENV=development
```

### Step 4: Start MongoDB
```bash
# If using local MongoDB, make sure it's running
# On Windows: MongoDB should run as a service
# On Mac/Linux:
mongod

# Or use MongoDB Atlas (cloud) - update MONGO_URI in .env
```

### Step 5: Create Admin User
Run the seed script to create a default admin user:
```bash
# From the backend directory
npm run seed
```

This creates an admin user with:
- **Email:** `admin@studyshare.com`
- **Password:** `admin123`
- **Role:** `admin`

> ⚠️ **Important:** Change the default admin password after first login!

Alternatively, you can register normally and manually update the role in MongoDB:
```javascript
// In MongoDB Compass or mongosh
db.users.updateOne(
  { email: "admin@example.com" },
  { $set: { role: "admin" } }
)
```

### Step 6: Start the Backend Server
```bash
# From the backend directory
npm run dev    # Development mode (with nodemon auto-restart)
# OR
npm start      # Production mode
```

The server will start on `http://localhost:5000`

### Step 7: Open Frontend
```bash
# Simply open frontend/index.html in a browser
# Or use a simple HTTP server:
cd StudyShare/frontend
npx serve .
# Then open http://localhost:3000
```

---

## 📡 API Documentation

### Authentication Routes (`/api/auth`)

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | `/api/auth/register` | Register a new user | Public |
| POST | `/api/auth/login` | Login and get JWT token | Public |
| GET | `/api/auth/profile` | Get current user profile | Private |

**Register Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Login Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Login Response:**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "64abc...",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user"
  }
}
```

### Notes Routes (`/api/notes`)

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/notes` | Get all approved notes (pagination, filter) | Public |
| GET | `/api/notes/:id` | Get a single note by ID | Public |
| POST | `/api/notes` | Upload a new note (PDF) | Private |
| PUT | `/api/notes/:id` | Update a note (owner only) | Private |
| DELETE | `/api/notes/:id` | Delete a note (owner or admin) | Private |
| GET | `/api/notes/search?q=keyword` | Search notes by keyword | Public |
| GET | `/api/notes/recent` | Get recently uploaded notes | Public |
| GET | `/api/notes/top-downloads` | Get top downloaded notes | Public |
| GET | `/api/notes/:id/download` | Download a note (records download) | Private |
| GET | `/api/notes/my-notes` | Get user's own notes (including unapproved) | Private |
| GET | `/api/notes/download-history` | Get user's download history | Private |

**Query Parameters for GET /api/notes:**
- `page` - Page number (default: 1)
- `limit` - Notes per page (default: 10)
- `subject` - Filter by subject
- `category` - Filter by category

**Upload Note (POST /api/notes):**
- Content-Type: `multipart/form-data`
- Fields: `title`, `subject`, `category`, `description`, `file` (PDF)

### Admin Routes (`/api/admin`)

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/admin/dashboard` | Get dashboard statistics | Admin |
| GET | `/api/admin/users` | Get all registered users | Admin |
| DELETE | `/api/admin/users/:id` | Delete a user | Admin |
| GET | `/api/admin/pending-notes` | Get pending (unapproved) notes | Admin |
| GET | `/api/admin/all-notes` | Get all notes (including unapproved) | Admin |
| PUT | `/api/admin/approve-note/:id` | Approve/unapprove a note | Admin |

**All admin routes require:**
- JWT Token in Authorization header: `Bearer <token>`
- User role must be `admin`

---

## 🗄️ Database Collections

### Users Collection
```javascript
{
  name: String,          // User's full name
  email: String,         // Unique email address
  password: String,      // Hashed password (bcryptjs)
  role: String,          // "user" or "admin" (default: "user")
  createdAt: Date        // Auto-generated timestamp
}
```

### Notes Collection
```javascript
{
  title: String,         // Note title
  subject: String,       // Subject name
  category: String,      // "Lecture Notes", "Assignment", "Lab Manual", etc.
  description: String,   // Brief description
  fileUrl: String,       // Path to uploaded PDF file
  uploadedBy: ObjectId,  // Reference to User (Mongoose populate)
  approved: Boolean,     // Admin approval status (default: false)
  downloadCount: Number, // Download counter (default: 0)
  createdAt: Date        // Auto-generated timestamp
}
```

### Downloads Collection
```javascript
{
  userId: ObjectId,      // Reference to User
  noteId: ObjectId,      // Reference to Note
  downloadedAt: Date     // Auto-generated timestamp
}
```

---

## 🔐 Authentication & Security

- **JWT Authentication:** Users receive a token on login, used for all protected routes
- **Password Hashing:** Passwords are hashed using bcryptjs with salt rounds of 10
- **Protected Routes:** Middleware verifies JWT token before allowing access
- **Role-Based Access:** Admin routes check for `role: 'admin'` using authorize middleware
- **Input Validation:** express-validator validates all incoming request data
- **File Upload Security:** Only PDF files allowed, max 10MB size limit

---

## 🧪 Testing with Postman

1. Import the API endpoints into Postman
2. Set base URL: `http://localhost:5000/api`
3. For protected routes, add Authorization header: `Bearer <your-jwt-token>`
4. For file upload, use `multipart/form-data` body type

### Postman Testing Flow:
1. **Register** → POST `/api/auth/register` → Get token
2. **Login** → POST `/api/auth/login` → Get token
3. **Upload Note** → POST `/api/notes` (with file) → Create note
4. **Get Notes** → GET `/api/notes` → View all notes
5. **Search** → GET `/api/notes/search?q=math` → Search notes
6. **Download** → GET `/api/notes/:id/download` → Download note
7. **Admin Dashboard** → GET `/api/admin/dashboard` → View stats

---

## 🔮 Future Enhancements

- [ ] Email verification on registration
- [ ] Password reset functionality
- [ ] Note rating/review system
- [ ] Bookmark/favorite notes
- [ ] Social sharing integration
- [ ] Notification system for note approval
- [ ] Advanced search with multiple filters
- [ ] Note versioning (update PDF file)
- [ ] User avatar/profile picture upload
- [ ] REST API documentation with Swagger
- [ ] Unit testing with Jest or Mocha
- [ ] Deployment to cloud (AWS/Heroku/Vercel)
- [ ] Progressive Web App (PWA) support
- [ ] Real-time notifications with Socket.io

---

## 📸 Screenshots

> *Screenshots will be added after the project is fully running.*

### Homepage
![Homepage](screenshots/homepage.png)

### Login Page
![Login](screenshots/login.png)

### Notes Browsing
![Notes](screenshots/notes.png)

### Upload Notes
![Upload](screenshots/upload.png)

### Admin Dashboard
![Admin](screenshots/admin.png)

---

## 👨‍💻 Author

**Student Name:** [Shir Ajay]
**Course:** BCA 4th Semester
**Subject:** Advanced Web Development
**Year:** 2024

---

## 📄 License

This project is created for educational purposes as part of a semester-end submission.

---

## 🙏 Acknowledgements

- Node.js & Express.js documentation
- MongoDB & Mongoose documentation
- Bootstrap 5 documentation
- JWT authentication best practices
- My course instructor and classmates for support
