# SocialMediaApplication

A full-stack social media application with a React frontend and a TypeScript/Express backend. Users can create accounts, manage profiles, publish posts with images, follow other users, comment on posts, and like posts.

## Screenshots

### Login

![socialHub login screen](./screenshots/login-screen.png)

### Registration

![socialHub registration screen](./screenshots/register-screen.png)

### Logged-in feed

![socialHub logged-in feed](./screenshots/feed-screen.png)

## Project Structure

```text
SocialMediaApplication/
├── Backend/              # Express + TypeScript API
│   ├── src/
│   │   ├── config/       # Database configuration
│   │   ├── controllers/  # Request and response logic
│   │   ├── middlewares/  # JWT and file-upload middleware
│   │   ├── models/       # Mongoose User, Post, Comment, and Like models
│   │   ├── routes/       # User, post, comment, and like routes
│   │   ├── services/     # Reusable business services
│   │   ├── types/        # TypeScript types
│   │   └── utils/        # Errors, responses, cookies, and Cloudinary
│   └── public/temp/      # Temporary upload storage
└── frontend/             # React + Vite client application
    └── src/
        ├── api/          # API service functions
        ├── components/   # Reusable UI components
        ├── context/      # Authentication state
        ├── hooks/        # Feed and mutation hooks
        ├── pages/        # Application pages
        └── types/        # Frontend TypeScript types
```

## Features

### Authentication and accounts

- User registration with an optional profile picture
- Password hashing with bcrypt
- Login and logout
- JWT access tokens and refresh tokens
- Protected API routes
- Current-user lookup and account deletion
- Password changes
- Add and update a user biography
- Change profile picture
- View user profile data
- Follow and unfollow users

### Posts

- Create text posts
- Upload an optional post image
- View the home feed, newest posts first
- Page-based feed pagination
- Frontend "Load more posts" behavior
- View posts by username
- View a post by ID
- Update post content
- Delete posts
- Like-related backend routes and post like data

### Comments

- Create comments on posts
- Fetch comments for a post
- Delete comments created by the authenticated user
- Associate comments with their post and author

### Media and infrastructure

- Multer receives uploaded files and stores them temporarily
- Cloudinary stores profile and post images
- MongoDB is accessed through Mongoose
- Axios centralizes frontend API calls and attaches bearer tokens
- CORS, cookies, JSON parsing, and URL-encoded request parsing are configured

## Technology Stack

### Backend

- Node.js
- Express 5
- TypeScript
- MongoDB and Mongoose
- JSON Web Tokens
- bcrypt
- Multer
- Cloudinary

### Frontend

- React 19
- TypeScript
- Vite
- React Router
- Axios
- Tailwind CSS
- React Hook Form
- Zod

## Environment Variables

### Backend

Create `Backend/.env` using `Backend/example.env` as a template:

```env
PORT=3000
DB_URL=your_mongodb_connection_string

ACCESS_TOKEN_SECRET=your_access_token_secret
ACCESS_TOKEN_EXPIRY=1d

REFRESH_TOKEN_SECRET=your_refresh_token_secret
REFRESH_TOKEN_EXPIRY=7d

CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

CORS_ORIGIN=http://localhost:5173
```

Use strong, private values for token secrets. Never commit `.env` or real credentials.

### Frontend

Create `frontend/.env` and point the API URL to the backend:

```env
VITE_Backend_URL=http://localhost:3000/api/v1/
```

The frontend Axios client uses this value as its base URL.

## Running the Project

Install dependencies in both applications:

```bash
cd Backend
npm install

cd ../frontend
npm install
```

Start the backend in one terminal:

```bash
cd Backend
npm run dev
```

Start the frontend in another terminal:

```bash
cd frontend
npm run dev
```

The Vite terminal will show the frontend URL, normally `http://localhost:5173`.

## Useful Commands

### Backend

```bash
npm run dev       # Start the API with reload support
npm run build     # Compile TypeScript
npm run start     # Watch and run the server
npm run seed      # Run the database seed script
```

### Frontend

```bash
npm run dev       # Start the Vite development server
npm run build     # Type-check and build the frontend
npm run lint      # Run ESLint
npm run preview   # Preview the production build
```

## Main API Routes

The backend API is mounted under `/api/v1`.

### Users

- `/users/auth/register`
- `/users/auth/login`
- `/users/auth/logout`
- `/users/auth/accessrefreshtoken`
- `/users/account/me`
- `/users/account/change-Password`
- `/users/account/add-bio`
- `/users/account/change-bio`
- `/users/account/change-ProfilePic`
- `/users/account/get-user-profile-data/:username`
- `/users/account/follow/:username`
- `/users/account/unfollow/:username`

### Posts

- `/posts/create-post`
- `/posts/all-posts?page=1&limit=10`
- `/posts/users-posts/:username`
- `/posts/:postid`
- `/posts/update-post-content/:postid`
- `/posts/delete-post/:postid`

The feed endpoint returns posts along with pagination information such as the current page, page size, result count, and `hasMore`.

### Comments and likes

- `/comments/comments/:postId`
- `/comments/all/:postId`
- `/comments/comments/:commentId`
- `/likes/...` for like-related operations defined in the backend like routes

## Current Status

This is an active MVP-stage social media project. The main user, post, comment, profile, media-upload, follow, like, and feed-pagination flows are implemented. The next production-readiness improvements would include automated tests, stronger request validation, rate limiting, consistent API response formats, pagination for additional list endpoints, and deployment configuration.
