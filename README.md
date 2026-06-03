# Mini Social Post Application

A modern, full-stack micro social media feed application inspired by the TaskPlanet social feed page. Users can create accounts, securely log in, publish text and/or image posts, toggle likes on posts, and participate in discussion threads via inline comments. The frontend is built on **React** with a premium **Material UI (MUI)** design system, and the backend leverages **Node.js, Express, and MongoDB Atlas**.

---

## Folder Structure

```text
social-post-app/
├── backend/
│   ├── config/
│   │   └── db.js            # Mongoose database connector
│   ├── controllers/
│   │   ├── authController.js# Registration and login controllers
│   │   └── postController.js# Post, like, and comment controllers
│   ├── middleware/
│   │   └── authMiddleware.js# Protected routes validation (JWT)
│   ├── models/
│   │   ├── User.js          # User collection schema (Collection 1)
│   │   └── Post.js          # Post collection schema (Collection 2)
│   ├── routes/
│   │   ├── authRoutes.js    # Auth endpoints router
│   │   └── postRoutes.js    # Post endpoints router (with Multer upload config)
│   ├── uploads/             # (Auto-generated) Static image files destination
│   ├── .env.example         # Template for environment configuration
│   ├── package.json         # Server scripts and dependencies
│   └── server.js            # Express application entrypoint
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── CreatePost.jsx  # Rich text/media composer component
│   │   │   ├── Navbar.jsx      # Navigation header (Initials avatar with hash color)
│   │   │   ├── PostCard.jsx    # Feed item with like toggle and comments
│   │   │   └── SkeletonLoader.jsx # Modern visual skeleton placeholders
│   │   ├── context/
│   │   │   └── AuthContext.jsx # Context for JWT storage, state, and axios api client
│   │   ├── pages/
│   │   │   ├── Feed.jsx        # Scroll feed (with IntersectionObserver infinite scroll)
│   │   │   ├── Login.jsx       # Custom authenticated validation login panel
│   │   │   └── Signup.jsx      # User account signup setup
│   │   ├── App.jsx             # React routing & providers wrapper
│   │   ├── index.css           # Global typography & scrollbar configurations
│   │   ├── main.jsx            # DOM compiler mount
│   │   └── theme.js            # Custom Material UI (MUI) design system token
│   ├── .env.example            # Template for client environment configuration
│   ├── index.html              # HTML DOM scaffolding entry
│   ├── package.json            # React bundle configuration
│   └── vite.config.js          # Vite build options configuration
│
└── README.md                   # This instruction manual
```

---

## Technical Specifications & Features

### Core Stack
* **Frontend**: React.js, React Router, Axios, Material UI (MUI) components & icons.
* **Backend**: Node.js, Express.js.
* **Database**: MongoDB Atlas using Mongoose ODM.
* **Image Uploads**: Form data uploads processed by `multer` and served statically.
* **State & Authorization**: React Context API & JWT (JSON Web Tokens) stored in browser storage.

### Security
* **Password Hashing**: Done via `bcryptjs` before committing to database.
* **Protected Routes**: Middleware verifies authentication tokens for writing, liking, or commenting.

### UX Touches
* **Optimistic UI Updates**: Likes toggle instantly in the client and rollback automatically on error to guarantee fluid visual response.
* **Initials Avatars**: Generates user avatar initials with random distinct color palettes determined by hashing their username string.
* **Infinite Scroll**: Modern Intersection Observer listens for scrolling to fetch pages without hard buttons.
* **Skeleton Loaders**: Provides structural feed mockups during async page requests.

---

## API Reference

### Authentication API

#### Register User
* **URL**: `POST /api/auth/signup`
* **Request Body**:
  ```json
  {
    "username": "johndoe",
    "email": "john@example.com",
    "password": "securepassword123"
  }
  ```
* **Success Response (201 Created)**:
  ```json
  {
    "_id": "603d2b2f...",
    "username": "johndoe",
    "email": "john@example.com",
    "token": "eyJhbGciOiJIUzI1Ni..."
  }
  ```

#### Authenticate User
* **URL**: `POST /api/auth/login`
* **Request Body**:
  ```json
  {
    "email": "john@example.com",
    "password": "securepassword123"
  }
  ```
* **Success Response (200 OK)**:
  ```json
  {
    "_id": "603d2b2f...",
    "username": "johndoe",
    "email": "john@example.com",
    "token": "eyJhbGciOiJIUzI1Ni..."
  }
  ```

### Posts API

#### Create Post
* **URL**: `POST /api/posts`
* **Headers**: `Content-Type: multipart/form-data`, `Authorization: Bearer <token>`
* **Form Fields**:
  * `text` (String, optional)
  * `image` (File, binary payload, optional)
  * *Note: At least one field (text or image) is strictly required.*
* **Success Response (201 Created)**:
  ```json
  {
    "_id": "603d3c7a...",
    "userId": "603d2b2f...",
    "username": "johndoe",
    "text": "My very first post!",
    "image": "/uploads/172345678-random.png",
    "likes": [],
    "comments": [],
    "createdAt": "2026-06-03T02:00:00.000Z"
  }
  ```

#### Fetch Public Feed (Paginated)
* **URL**: `GET /api/posts?page=1&limit=5`
* **Access**: Public (Guests can read feed)
* **Success Response (200 OK)**:
  ```json
  {
    "posts": [
      {
        "_id": "603d3c7a...",
        "userId": "603d2b2f...",
        "username": "johndoe",
        "text": "My very first post!",
        "image": "/uploads/172345678-random.png",
        "likes": [],
        "comments": [],
        "createdAt": "2026-06-03T02:00:00.000Z"
      }
    ],
    "currentPage": 1,
    "totalPages": 5,
    "totalPosts": 25,
    "hasMore": true
  }
  ```

#### Like/Unlike Toggle on Post
* **URL**: `POST /api/posts/:id/like`
* **Headers**: `Authorization: Bearer <token>`
* **Success Response (200 OK)**:
  ```json
  {
    "_id": "603d3c7a...",
    "likes": [
      { "userId": "603d2b2f...", "username": "johndoe" }
    ],
    "...": "other post fields"
  }
  ```

#### Add Comment on Post
* **URL**: `POST /api/posts/:id/comment`
* **Headers**: `Authorization: Bearer <token>`
* **Request Body**:
  ```json
  {
    "comment": "Nice post!"
  }
  ```
* **Success Response (200 OK)**:
  ```json
  {
    "_id": "603d3c7a...",
    "comments": [
      {
        "userId": "603e91b...",
        "username": "janedoe",
        "comment": "Nice post!",
        "createdAt": "2026-06-03T02:15:00.000Z"
      }
    ],
    "...": "other post fields"
  }
  ```

---

## Local Setup

### 1. Prerequisite
* Make sure you have **Node.js** (v18+) and **MongoDB** installed and running on your system.

### 2. Configure Backend
1. Go to the `backend/` directory:
   ```bash
   cd backend
   ```
2. Install server packages:
   ```bash
   npm install
   ```
3. Create a `.env` file inside the `backend/` folder and populate it:
   ```env
   PORT=5000
   NODE_ENV=development
   MONGO_URI=mongodb://localhost:27017/social-post-db
   JWT_SECRET=development_secret_key_change_me
   ```
4. Fire up the backend api server:
   ```bash
   npm run dev
   ```

### 3. Configure Frontend
1. Open a new terminal session and navigate to the `frontend/` directory:
   ```bash
   cd frontend
   ```
2. Install client packages:
   ```bash
   npm install
   ```
3. Create a `.env` file inside the `frontend/` folder:
   ```env
   VITE_API_URL=http://localhost:5000/api
   VITE_BACKEND_URL=http://localhost:5000
   ```
4. Start the frontend React server:
   ```bash
   npm run dev
   ```
5. Click the link printed in terminal (e.g. `http://localhost:5173`) to launch the client application in your browser.

---

## Production Deployment Guide

Follow these steps to deploy the application for production:

### Database: MongoDB Atlas
1. Sign in to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Create a new Database Cluster (free shared tier M0 is perfect).
3. Under **Network Access**, add `0.0.0.0/0` (allow all traffic) or whitelist the IP address ranges of your Render application instances.
4. Under **Database Access**, create a user account with read/write access.
5. In your cluster dashboard, click **Connect** -> **Drivers**, select Node.js, and copy the connection URI template. Replace `<password>` and `<username>` in the string to get your production URL.

### Backend: Render
1. Sign in to [Render](https://render.com/).
2. Create a **New Web Service** and select your GitHub repository.
3. Set the following settings:
   * **Root Directory**: `backend`
   * **Runtime**: `Node`
   * **Build Command**: `npm install`
   * **Start Command**: `npm start`
4. Expand the **Environment** drawer and declare:
   * `MONGO_URI`: (your MongoDB Atlas connection string from step 5 above)
   * `JWT_SECRET`: (a robust custom secret string)
   * `NODE_ENV`: `production`
5. Save and trigger deployment. Copy the service URL (e.g., `https://my-backend.onrender.com`).
6. *Optional Storage Note*: Render disk storage is ephemeral by default. For permanent image persistence, mount a persistent disk at path `/opt/render/project/src/backend/uploads` inside the render console dashboard, or connect to a service like Cloudinary.

### Frontend: Vercel
1. Log in to [Vercel](https://vercel.com/).
2. Select **Add New Project** and connect your GitHub repository.
3. Configure project options:
   * **Framework Preset**: `Vite`
   * **Root Directory**: `frontend`
   * **Build Command**: `npm run build`
   * **Output Directory**: `dist`
4. Expand **Environment Variables** and add:
   * `VITE_API_URL`: `https://my-backend.onrender.com/api` (use your deployed Render URL)
   * `VITE_BACKEND_URL`: `https://my-backend.onrender.com` (your backend base URL for loading uploaded media)
5. Click **Deploy**. Vercel will build and output your production static assets, offering you a secure link (e.g., `https://my-social.vercel.app`).
