# VideoTube

A YouTube-inspired backend platform built with Node.js, Express, and MongoDB. Supports video uploads (via Cloudinary), user authentication, comments, likes, playlists, subscriptions, and dashboards.

## Features

- User authentication with JWT (access & refresh tokens)
- Video upload and storage via Cloudinary
- Aggregation-based video feed with search, sort, and pagination
- Comments, likes, and playlists
- Channel subscriptions
- Dashboard / health-check endpoints

## Tech Stack

- **Runtime:** Node.js (ESM)
- **Framework:** Express 5
- **Database:** MongoDB with Mongoose
- **Auth:** JWT, bcrypt
- **Media storage:** Cloudinary
- **File uploads:** Multer
- **Pagination:** mongoose-aggregate-paginate-v2

## Project Structure

```
src/
├── controllers/   # Request handlers / business logic
├── db/            # MongoDB connection setup
├── middlewares/   # Auth, multer, error handling, etc.
├── models/        # Mongoose schemas (user, video, comment, like, playlist, subscription)
├── routes/        # Express route definitions
├── utils/         # Helpers (ApiError, ApiResponse, asyncHandler, Cloudinary)
└── index.js        # App entry point
```

## Getting Started

### Prerequisites

- Node.js (v18+ recommended)
- MongoDB instance (local or Atlas)
- Cloudinary account

### Installation

```bash
git clone https://github.com/<your-username>/videotube.git
cd videotube
npm install
```

### Environment Variables

Create a `.env` file in the project root with the following variables:

```env
PORT=8000
NODE_ENV=development

MONGO_URI=your_mongodb_connection_string
CORS_ORIGIN=http://localhost:5173

ACCESS_TOKEN_SECRET=your_access_token_secret
ACCESS_TOKEN_EXPIRY=1d
REFRESH_TOKEN_SECRET=your_refresh_token_secret
REFRESH_TOKEN_EXPIRY=10d

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

### Running the App

```bash
# Development (with nodemon)
npm run dev

# Production
npm start

# Seed the database
npm run seed
```

## API Routes

All routes are prefixed with `/api/v1`. Routes marked 🔒 require a valid access token (`verifyJWT` middleware).

### Health Check — `/api/v1/healthcheck`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Returns API health status |

### Users — `/api/v1/users`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/register` | — | Register a new user (`avatar`, `coverImage` file uploads) |
| POST | `/login` | — | Log in and receive access/refresh tokens |
| POST | `/refresh-token` | — | Issue a new access token from a refresh token |
| POST | `/logout` | 🔒 | Log out the current user |
| GET | `/change-password` | 🔒 | Change the current user's password |
| GET | `/current-user` | 🔒 | Get the logged-in user's profile |
| GET | `/c/:username` | 🔒 | Get a channel profile by username |
| PATCH | `/update-account` | 🔒 | Update account details (e.g. name, email) |
| PATCH | `/update-avatar` | 🔒 | Update avatar image |
| PATCH | `/update-coverImage` | 🔒 | Update cover image |
| GET | `/watch-history` | 🔒 | Get the user's watch history |

### Videos — `/api/v1/videos`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/` | 🔒 | List videos — supports `page`, `limit`, `query`, `sortBy`, `sortType`, `userId` |
| POST | `/` | 🔒 | Upload a new video (`videoFile`, `thumbnail` file uploads) |
| GET | `/:videoId` | 🔒 | Get a single video by ID |
| PATCH | `/:videoId` | 🔒 | Update video details / thumbnail |
| DELETE | `/:videoId` | 🔒 | Delete a video |
| PATCH | `/toggle/publish/:videoId` | 🔒 | Toggle a video's published status |

### Comments — `/api/v1/comments`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/:videoId` | 🔒 | Get all comments for a video |
| POST | `/:videoId` | 🔒 | Add a comment to a video |
| PATCH | `/c/:commentId` | 🔒 | Update a comment |
| DELETE | `/c/:commentId` | 🔒 | Delete a comment |

### Likes — `/api/v1/likes`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/toggle/v/:videoId` | 🔒 | Like/unlike a video |
| POST | `/toggle/c/:commentId` | 🔒 | Like/unlike a comment |
| POST | `/toggle/t/:tweetId` | 🔒 | Like/unlike a tweet |
| GET | `/videos` | 🔒 | Get all videos liked by the current user |

### Playlists — `/api/v1/playlists`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/` | 🔒 | Create a playlist |
| GET | `/:playlistId` | 🔒 | Get a playlist by ID |
| PATCH | `/:playlistId` | 🔒 | Update a playlist |
| DELETE | `/:playlistId` | 🔒 | Delete a playlist |
| PATCH | `/add/:videoId/:playlistId` | 🔒 | Add a video to a playlist |
| PATCH | `/remove/:videoId/:playlistId` | 🔒 | Remove a video from a playlist |
| GET | `/user/:userId` | 🔒 | Get all playlists belonging to a user |

### Subscriptions — `/api/v1/subscriptions`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/c/:channelId` | 🔒 | Get channels a user is subscribed to |
| POST | `/c/:channelId` | 🔒 | Subscribe/unsubscribe to a channel |
| GET | `/u/:subscriberId` | 🔒 | Get subscribers of a channel |

### Dashboard — `/api/v1/dashboard`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/stats` | 🔒 | Get channel statistics (views, subscribers, videos, likes) |
| GET | `/videos/:page` | 🔒 | Get paginated list of the channel's videos |

## License

ISC
