# 🌟 SocialSpark — Mini Social Post App

> 3W Full Stack Internship Assignment — Mini Social Media Platform

A full-stack social media application where users can sign up, create posts with text and images, like posts, and comment — inspired by the TaskPlanet Social Feed.

---

## 🖼️ Features

- **Authentication** — Signup & Login with JWT tokens
- **Create Posts** — Text, image, or both (neither is mandatory alone)
- **Public Feed** — All posts from all users, newest first
- **Like Posts** — Toggle like; see who liked via tooltip
- **Comments** — Add comments with real-time UI updates
- **Delete Posts** — Post owners can delete their own posts
- **Responsive UI** — Dark theme, mobile-friendly design

---

## 🛠️ Tech Stack

| Layer      | Technology                  |
|------------|-----------------------------|
| Frontend   | React.js + Material UI (MUI)|
| Backend    | Node.js + Express           |
| Database   | MongoDB Atlas               |
| Auth       | JWT + bcryptjs              |
| Images     | Cloudinary + Multer         |
| Deployment | Vercel (FE) + Render (BE)   |

---

## 📁 Project Structure

```
social-app/
├── backend/
│   ├── models/
│   │   ├── User.js          # User schema (username, email, password)
│   │   └── Post.js          # Post schema (content, image, likes, comments)
│   ├── routes/
│   │   ├── auth.js          # POST /signup, POST /login, GET /me
│   │   └── posts.js         # GET / POST / PUT /:id/like / POST /:id/comment / DELETE /:id
│   ├── middleware/
│   │   ├── auth.js          # JWT protect middleware
│   │   └── cloudinary.js    # Cloudinary + Multer image upload
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── context/
    │   │   └── AuthContext.js   # Global auth state (login/signup/logout)
    │   ├── components/
    │   │   ├── Navbar.js        # Top navigation bar
    │   │   ├── CreatePost.js    # Post creation form
    │   │   └── PostCard.js      # Individual post with like/comment
    │   ├── pages/
    │   │   ├── AuthPage.js      # Login + Signup page
    │   │   └── FeedPage.js      # Main social feed page
    │   ├── api.js               # Axios instance with JWT interceptor
    │   ├── App.js               # Theme + Router setup
    │   └── index.js
    └── package.json
```

---

## ⚙️ Local Setup

### Prerequisites
- Node.js v18+
- MongoDB Atlas account
- Cloudinary account (free tier works)

---

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/social-app.git
cd social-app
```

---

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file (copy from `.env.example`):

```env
PORT=5000
MONGO_URI=mongodb+srv://<user>:<password>@cluster0.mongodb.net/socialapp?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_key_here
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
CLIENT_URL=http://localhost:3000
```

Start the backend:

```bash
npm run dev
```

Backend runs at: `http://localhost:5000`

---

### 3. Frontend Setup

```bash
cd ../frontend
npm install
```

Create a `.env` file:

```env
REACT_APP_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm start
```

Frontend runs at: `http://localhost:3000`

---

## 🗄️ MongoDB Atlas Setup

1. Go to [mongodb.com/atlas](https://www.mongodb.com/atlas)
2. Create a free cluster
3. Under **Database Access** → Add a user with read/write permissions
4. Under **Network Access** → Allow access from anywhere (`0.0.0.0/0`)
5. Click **Connect** → Drivers → Copy the connection string
6. Replace `<username>` and `<password>` in your `MONGO_URI`

**Collections used (only 2):**
- `users` — stores user accounts
- `posts` — stores all posts with embedded likes/comments

---

## ☁️ Cloudinary Setup

1. Sign up at [cloudinary.com](https://cloudinary.com)
2. Go to your Dashboard
3. Copy **Cloud Name**, **API Key**, and **API Secret** into your backend `.env`

---

## 🚀 Deployment

### Backend → Render

1. Push your code to GitHub
2. Go to [render.com](https://render.com) → **New Web Service**
3. Connect your GitHub repo → select the `backend` folder as root
4. Set **Build Command**: `npm install`
5. Set **Start Command**: `node server.js`
6. Add all environment variables from `.env`
7. Deploy

Your backend URL will be: `https://your-app.onrender.com`

---

### Frontend → Vercel

1. Go to [vercel.com](https://vercel.com) → **New Project**
2. Import your GitHub repo → set **Root Directory** to `frontend`
3. Add environment variable:
   ```
   REACT_APP_API_URL = https://your-app.onrender.com/api
   ```
4. Deploy

---

## 📡 API Endpoints

### Auth
| Method | Endpoint           | Description         | Auth |
|--------|--------------------|---------------------|------|
| POST   | `/api/auth/signup` | Register new user   | No   |
| POST   | `/api/auth/login`  | Login user          | No   |
| GET    | `/api/auth/me`     | Get current user    | Yes  |

### Posts
| Method | Endpoint                     | Description              | Auth |
|--------|------------------------------|--------------------------|------|
| GET    | `/api/posts`                 | Get feed (paginated)     | Yes  |
| POST   | `/api/posts`                 | Create new post          | Yes  |
| PUT    | `/api/posts/:id/like`        | Toggle like on post      | Yes  |
| POST   | `/api/posts/:id/comment`     | Add comment to post      | Yes  |
| GET    | `/api/posts/:id/comments`    | Get all comments         | Yes  |
| DELETE | `/api/posts/:id`             | Delete post (owner only) | Yes  |

---

## 🔐 Authentication Flow

```
Signup → JWT Token stored in localStorage
Login  → JWT Token stored in localStorage
Every API request → Authorization: Bearer <token>
Logout → Token cleared from localStorage
```

---

## 📸 Screenshots

> Add screenshots here after deployment

---

## 👤 Author

Built for **3W Full Stack Internship Assignment**

---

## 📄 License

MIT
