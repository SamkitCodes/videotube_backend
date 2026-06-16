# 🎥 VideoTube Project - Complete Architecture Guide

## Overview
VideoTube is a YouTube-inspired backend API built with Node.js + Express + MongoDB. It follows MVC (Model-View-Controller) architecture with utility-based error handling and middleware for security.

---

## 🏗️ Project Structure & Purpose

```
src/
├── index.js              # Application entry point (server startup)
├── app.js                # Express app configuration & middleware setup
├── constants.js          # Project-wide constants
├── db/
│   └── index.db.js       # MongoDB connection logic
├── models/               # Data structures (Mongoose schemas)
├── controllers/          # Business logic & request handlers
├── routes/               # API endpoint definitions
├── middlewares/          # Request processing pipeline
└── utils/                # Reusable helper functions
```

---

## 📊 REQUEST FLOW DIAGRAM

```
┌─────────────────────────────────────────────────────────────┐
│ 1. CLIENT MAKES REQUEST (e.g., POST /api/v1/users/register) │
└──────────────────────┬──────────────────────────────────────┘
                       │
┌──────────────────────▼──────────────────────────────────────┐
│ 2. EXPRESS MIDDLEWARE CHAIN (in app.js)                      │
│    - CORS middleware (allow cross-origin requests)           │
│    - JSON parser (convert request body to JavaScript object) │
│    - Cookie parser (extract cookies)                         │
│    - Static file server (serve public folder)                │
└──────────────────────┬──────────────────────────────────────┘
                       │
┌──────────────────────▼──────────────────────────────────────┐
│ 3. ROUTING LAYER (user.routes.js)                           │
│    - Matches URL path to controller function                │
│    - Runs route-specific middleware (e.g., upload, auth)    │
└──────────────────────┬──────────────────────────────────────┘
                       │
┌──────────────────────▼──────────────────────────────────────┐
│ 4. CONTROLLER (user.controller.js)                          │
│    - Business logic: validate input, process data            │
│    - Interact with database via models                       │
│    - Call utility functions (upload files, etc)              │
└──────────────────────┬──────────────────────────────────────┘
                       │
┌──────────────────────▼──────────────────────────────────────┐
│ 5. MODELS (user.models.js)                                  │
│    - Database operations (create, find, update, delete)     │
│    - Data validation via Mongoose schema                     │
│    - Custom methods (password hashing, token generation)    │
└──────────────────────┬──────────────────────────────────────┘
                       │
┌──────────────────────▼──────────────────────────────────────┐
│ 6. DATABASE (MongoDB)                                        │
│    - Stores/retrieves data                                   │
│    - Returns result to controller                            │
└──────────────────────┬──────────────────────────────────────┘
                       │
┌──────────────────────▼──────────────────────────────────────┐
│ 7. RESPONSE SENT BACK (ApiResponse wrapper)                 │
│    - { statusCode: 200, data: {...}, message: "...", ... }  │
│    - Status code 200 (success) or error code                │
└──────────────────────┬──────────────────────────────────────┘
                       │
┌──────────────────────▼──────────────────────────────────────┐
│ 8. CLIENT RECEIVES RESPONSE                                 │
└─────────────────────────────────────────────────────────────┘
```

---

## 🔧 Component Breakdown

### 1. **index.js** — Application Entry Point
```javascript
import { app } from "./app.js";
import connectDB from "./db/index.db.js";

connectDB()
  .then(() => {
    app.listen(PORT, () => console.log("Server running"));
  })
  .catch((err) => console.log("DB connection error", err));
```
**Purpose:** 
- Starts the application
- Connects to database FIRST
- Only starts the server if DB connection succeeds
- If DB fails, app exits (doesn't start with broken DB)

**Key Concept:** This is a "two-step startup":
1. Wait for database connection
2. Then listen for HTTP requests

---

### 2. **app.js** — Express Configuration
```javascript
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { errorHandler } from "./middlewares/error.middlewares.js";

const app = express();

// Middleware execution order MATTERS (like a pipeline):
app.use(cors({ origin: process.env.CORS_ORIGIN, credentials: true }));
app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(express.static("public"));
app.use(cookieParser());

// Import and use routes
app.use("/api/v1/healthcheck", healthRouter);
app.use("/api/v1/users", userRouter);

// ERROR HANDLER MUST BE LAST (catches all errors from routes above)
app.use(errorHandler);

export { app };
```

**Middleware Explanation:**
| Middleware | What It Does | Example |
|-----------|------------|---------|
| `cors()` | Allows frontend from different domain to call backend | Frontend: videotube.com, Backend: api.videotube.com |
| `express.json()` | Converts JSON request body into JavaScript object | `{"name": "John"}` → `req.body.name = "John"` |
| `express.urlencoded()` | Parses HTML form data | Form submitted from HTML |
| `express.static()` | Serves files from public folder | Images, CSS, HTML in `/public` folder |
| `cookieParser()` | Extracts cookies from request headers | `Cookie: accessToken=xyz` → `req.cookies.accessToken = "xyz"` |

**Key Concept:** Middleware executes in order. If middleware doesn't call `next()`, request stops.

---

### 3. **constants.js** — Fixed Values
```javascript
export const DB_NAME = "videotube";
```
**Purpose:** 
- Store values that don't change
- Single source of truth (change once, affects everywhere)
- Makes code more maintainable

---

### 4. **db/index.db.js** — Database Connection
```javascript
import mongoose from "mongoose";
import { DB_NAME } from "../constants.js";

const connectDB = async () => {
  try {
    // Connect to MongoDB
    const connectionInstance = await mongoose.connect(
      `${process.env.MONGO_URI}/${DB_NAME}`
    );
    console.log(`MongoDB connected! DB host: ${connectionInstance.connection.host}`);
  } catch (error) {
    console.log(`Error connecting: ${error}`);
    process.exit(1); // Kill the app if DB fails
  }
};

export default connectDB;
```
**Key Concepts:**
- `async/await` — Waits for database connection
- `process.exit(1)` — Terminates app if connection fails (better than running without DB)
- Returns connection instance with metadata

---

### 5. **Models** — Data Structure & Database Interaction

#### user.models.js
```javascript
const userSchema = new Schema(
  {
    username: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true }, // Stored as HASH, not plain text
    avatar: { type: String, required: true },
    watchHistory: [{ type: Schema.Types.ObjectId, ref: "Video" }],
    refreshToken: { type: String },
  },
  { timestamps: true } // Auto-adds createdAt & updatedAt fields
);

// PRE-HOOK: Runs BEFORE saving user to database
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return; // Only hash if password changed
  this.password = await bcrypt.hash(this.password, 10); // Hash password
});

// CUSTOM METHOD: Check if password is correct
userSchema.methods.isPasswordCorrect = async function (password) {
  return await bcrypt.compare(password, this.password);
};

// CUSTOM METHOD: Generate JWT token (short-lived)
userSchema.methods.generateAccessToken = function () {
  return jwt.sign(
    { _id: this._id, email: this.email, username: this.username },
    process.env.ACCESS_TOKEN_SECRET,
    { expiresIn: process.env.ACCESS_TOKEN_EXPIRY }
  );
};

// CUSTOM METHOD: Generate refresh token (long-lived)
userSchema.methods.generateRefreshToken = function () {
  return jwt.sign(
    { _id: this._id },
    process.env.REFRESH_TOKEN_SECRET,
    { expiresIn: process.env.REFRESH_TOKEN_EXPIRY }
  );
};

export const User = mongoose.model("User", userSchema);
```

**Key Concepts:**
- **Schema** — Blueprint of what a user document looks like
- **Timestamps** — `createdAt` & `updatedAt` auto-managed
- **Pre-hook** — Runs before saving (perfect for password hashing)
- **Methods** — Functions attached to documents
- **Relationships** — `watchHistory` stores IDs of videos (references, not full objects)

**Why separate password from other fields?**
- Password hash is only needed for login verification
- Never send password back to frontend (security)
- Use `.select("-password")` to exclude it from responses

---

### 6. **Controllers** — Business Logic

#### user.controller.js - `registerUser` function
```javascript
const registerUser = asyncHandler(async (req, res) => {
  // STEP 1: Extract data from request
  const { fullname, email, username, password } = req.body;

  // STEP 2: Validate input
  if ([fullname, username, email, password].some((field) => field?.trim() === "")) {
    throw new ApiError(400, "All fields are required");
  }

  // STEP 3: Check if user already exists
  const existedUser = await User.findOne({
    $or: [{ username }, { email }] // MongoDB operator: find by username OR email
  });
  if (existedUser) {
    throw new ApiError(408, "User with email or name already exists");
  }

  // STEP 4: Handle file uploads
  const avatarLocalPath = req.files?.avatar?.[0]?.path;
  if (!avatarLocalPath) {
    throw new ApiError(400, "Avatar file is required");
  }

  // STEP 5: Upload files to cloud
  let avatar = await uploadOnCloudinary(avatarLocalPath);
  let coverImage = await uploadOnCloudinary(coverImageLocalPath);

  // STEP 6: Create user in database
  const user = await User.create({
    fullname,
    avatar: avatar.url,
    coverImage: coverImage?.url || "",
    email,
    password, // Mongoose pre-hook will hash this automatically
    username: username.toLowerCase(),
  });

  // STEP 7: Fetch created user (without password)
  const createdUser = await User.findById(user._id).select("-password -refreshToken");

  // STEP 8: Return response
  return res.status(201).json(new ApiResponse(200, createdUser, "User Registered"));
});
```

**Flow Explanation:**
1. Extract data from request body
2. Validate all required fields exist
3. Check if email/username already used
4. Get uploaded file paths from `req.files` (Multer middleware adds this)
5. Upload files to Cloudinary, get back URLs
6. Save user to database (password auto-hashed by pre-hook)
7. Fetch user again (exclude sensitive fields)
8. Wrap in ApiResponse and send back

---

### 7. **Routes** — Endpoint Definitions

#### user.routes.js
```javascript
import { Router } from "express";
import { registerUser, logoutUser } from "../controllers/user.controller.js";
import { upload } from "../middlewares/multer.middlewares.js";
import { verifyJWT } from "../middlewares/auth.middlewares.js";

const userRouter = Router();

// POST /api/v1/users/register
userRouter.route("/register").post(
  upload.fields([ // Multer middleware: handle file upload
    { name: "avatar", maxCount: 1 },
    { name: "coverImage", maxCount: 1 }
  ]),
  registerUser // Controller function
);

// POST /api/v1/users/logout (requires authentication)
userRouter.route("/logout").post(
  verifyJWT, // Auth middleware: verify JWT token first
  logoutUser
);

export default userRouter;
```

**Route Structure:**
```
POST /api/v1/users/register
     └─ Method: POST (create new resource)
     └─ Path: /api/v1 (API version) /users (resource) /register (action)
     └─ Middleware: upload.fields ([...]) - parse files
     └─ Handler: registerUser - do the actual work
```

**Middleware Order Matters:**
1. Multer runs FIRST → parses files → adds `req.files`
2. RegisterUser runs SECOND → processes the request

For logout:
1. verifyJWT runs FIRST → checks token → adds `req.user`
2. logoutUser runs SECOND → clears tokens

---

### 8. **Middlewares** — Request Processing Pipeline

#### auth.middlewares.js - `verifyJWT`
```javascript
export const verifyJWT = asyncHandler(async (req, _, next) => {
  // STEP 1: Get token from cookies or Authorization header
  const token = 
    req.cookies.accessToken || // Check cookies first
    req.header("Authorization")?.replace("Bearer ", ""); // Or header

  if (!token) {
    throw new ApiError(401, "Unauthorized request");
  }

  try {
    // STEP 2: Verify token using secret key
    const decodedToken = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
    
    // STEP 3: Fetch user from database
    const user = await User.findById(decodedToken._id).select("-password -refreshToken");

    if (!user) {
      throw new ApiError(401, "Unauthorized request - user not found");
    }

    // STEP 4: Attach user to request (so controller can access it)
    req.user = user;
    
    // STEP 5: Pass control to next middleware/controller
    next();
  } catch (error) {
    throw new ApiError(401, error?.message || "Invalid or expired token");
  }
});
```

**How It Works:**
1. Token provided? → Verify it
2. Token valid? → Fetch user from database
3. User exists? → Attach to `req.user`
4. Call `next()` → Controller can now access `req.user`

**Example in controller:**
```javascript
const logoutUser = asyncHandler(async (req, res) => {
  // req.user is available because verifyJWT middleware set it
  await User.findByIdAndUpdate(req.user._id, { refreshToken: undefined });
  res.json(new ApiResponse(200, "Logged out"));
});
```

#### error.middlewares.js - `errorHandler`
```javascript
const errorHandler = (err, req, res, next) => {
  let error = err;

  // If error is NOT already our custom ApiError, convert it
  if (!(error instanceof ApiError)) {
    // Determine HTTP status code
    const statusCode = error.statusCode || 
      (error instanceof mongoose.Error ? 400 : 500);
    
    const message = error.message || "Something went wrong";

    // Convert to ApiError format
    error = new ApiError(statusCode, message, error?.errors || [], err.stack);
  }

  // Build response
  const response = {
    ...error,
    message: error.message,
    // Only show stack trace in development (security)
    ...(process.env.NODE_ENV === "development" ? { stack: error.stack } : {})
  };

  return res.status(error.statusCode).json(response);
};
```

**Why This Matters:**
- Catches ALL errors (thrown by controller, database, etc)
- Converts unknown errors to consistent format
- Never leaks sensitive stack traces in production
- Frontend knows how to handle the response format

#### multer.middlewares.js - `upload`
```javascript
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "./public/temp"); // Save files here temporarily
  },
  filename: function (req, file, cb) {
    // Create unique filename
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, file.fieldname + "-" + uniqueSuffix);
  }
});

export const upload = multer({ storage });
```

**Flow:**
1. User uploads file via `multipart/form-data`
2. Multer receives it → saves to `./public/temp` → adds to `req.files`
3. Controller gets file path from `req.files` → uploads to Cloudinary
4. Delete from temp folder (cleanup)

---

### 9. **Utilities** — Reusable Helpers

#### ApiResponse.js - Standardized Success Response
```javascript
class ApiResponse {
  constructor(statusCode, data, message = "Success") {
    this.statusCode = statusCode;
    this.data = data;
    this.message = message;
    this.success = statusCode < 400; // true if successful
  }
}

// Usage in controller
return res.status(200).json(
  new ApiResponse(200, user, "User registered successfully")
);

// Response sent to client:
// {
//   statusCode: 200,
//   data: { _id: "...", username: "john", ... },
//   message: "User registered successfully",
//   success: true
// }
```

#### ApiError.js - Standardized Error Response
```javascript
class ApiError extends Error {
  constructor(statusCode, message = "Something went wrong", errors = []) {
    super(message);
    this.statusCode = statusCode;
    this.data = null;
    this.message = message;
    this.success = false; // Always false for errors
    this.errors = errors;
  }
}

// Usage in controller
throw new ApiError(400, "User already exists");

// Error handler middleware catches it → sends response:
// {
//   statusCode: 400,
//   data: null,
//   message: "User already exists",
//   success: false,
//   errors: []
// }
```

#### asyncHandler.js - Auto Error Catching
```javascript
const asyncHandler = (requestHandler) => {
  return (req, res, next) => {
    // Wrap controller in Promise.resolve() and catch errors
    Promise.resolve(requestHandler(req, res, next)).catch((err) => next(err));
  };
};

// Problem without asyncHandler:
const registerUser = (req, res) => {
  // If any await throws an error here, it's NOT caught
  const user = await User.findOne(...); // Error here? App crashes
};

// Solution with asyncHandler:
const registerUser = asyncHandler(async (req, res) => {
  // If any await throws an error here, it's caught by Promise.catch()
  const user = await User.findOne(...); // Error here? Caught!
});
```

**Why It's Needed:**
- Without it, you need try-catch in EVERY controller
- With it, just wrap controller and all errors are caught

#### cloudinary.js - Cloud File Storage
```javascript
const uploadOnCloudinary = async function (localFilePath) {
  try {
    if (!localFilePath) return null;

    // Upload to Cloudinary
    const response = await cloudinary.uploader.upload(localFilePath, {
      resource_type: "auto" // Auto-detect: image or video
    });

    return response; // { url: "https://...", public_id: "..." }
  } catch (error) {
    console.log("Upload error", error);
    return null;
  } finally {
    // ALWAYS delete local file (cleanup)
    fs.unlinkSync(localFilePath);
  }
};

const deleteFromCloudinary = async (publicID) => {
  try {
    // Delete from Cloudinary using public ID
    await cloudinary.uploader.destroy(publicID);
  } catch (error) {
    console.log("Delete error");
    return null;
  }
};
```

**Upload Workflow:**
1. File uploaded → Multer saves to `/public/temp`
2. Controller calls `uploadOnCloudinary(path)`
3. Cloudinary stores file → returns URL & ID
4. Local file deleted
5. URL stored in database
6. Delete Cloudinary if needed using public ID

---

## 🔐 Authentication Flow (Login → Token → Verify)

### Step 1: User Registers
```
POST /api/v1/users/register
Body: { fullname, email, username, password, files }
  ↓
registerUser controller:
  1. Validate input
  2. Check if user exists
  3. Upload avatar & cover image to Cloudinary
  4. Save user (password auto-hashed by pre-hook)
  5. Return user data
```

### Step 2: User Logs In
```
POST /api/v1/users/login
Body: { email/username, password }
  ↓
loginUser controller:
  1. Find user by email or username
  2. Compare password with hashed password in DB
  3. Generate accessToken (short-lived, 15 mins)
  4. Generate refreshToken (long-lived, 7 days)
  5. Save refreshToken in database
  6. Set tokens in httpOnly cookies
  7. Return user data + tokens
```

### Step 3: User Makes Authenticated Request
```
POST /api/v1/users/logout
Headers: { Authorization: "Bearer {accessToken}" } OR Cookies: { accessToken }
  ↓
verifyJWT middleware:
  1. Extract token from cookies or header
  2. Verify token using JWT secret
  3. Decode token → get user ID
  4. Fetch user from database
  5. Attach user to req.user
  6. Call next() → controller runs
  ↓
logoutUser controller:
  1. Access req.user (set by middleware)
  2. Clear refreshToken from database
  3. Clear cookies
  4. Return logout success
```

### Step 4: Access Token Expires
```
POST /api/v1/users/refresh-token
Body: { refreshToken } OR Cookies: { refreshToken }
  ↓
refreshAccessToken controller:
  1. Get refreshToken from cookies or body
  2. Verify refreshToken
  3. Fetch user from database
  4. Check if DB refreshToken matches incoming token
  5. Generate new accessToken
  6. Generate new refreshToken
  7. Save new refreshToken in DB
  8. Return new tokens
```

**Why Two Tokens?**
- **Access Token** — Short-lived (15 mins), used for API requests
- **Refresh Token** — Long-lived (7 days), used to get new access tokens
- If access token is stolen, attacker only has 15 mins access
- If access token expires, user doesn't need to login again (use refresh token)

---

## 🎯 Key Design Patterns Used

### 1. **Separation of Concerns**
```
Route → Controller → Model
 ↓        ↓          ↓
Define   Process   Persist
endpoint  logic    data
```

### 2. **Middleware Pipeline**
```
Request → Cors → JSON Parser → Cookie Parser → Auth → Controller → Response
           ↓         ↓             ↓            ↓       ↓
         Each middleware calls next() to pass control forward
```

### 3. **Error Handling Strategy**
```
Controller throws ApiError
  ↓
asyncHandler catches it
  ↓
Passes to errorHandler middleware
  ↓
Converts to consistent JSON response
  ↓
Sends to client
```

### 4. **Pre-hooks for Security**
```
User.save()
  ↓
Pre-hook runs → Hash password
  ↓
Database stores hashed password
```

### 5. **Methods for Reusability**
```
user.isPasswordCorrect(password) — Used in login
user.generateAccessToken() — Used in login & refresh
user.generateRefreshToken() — Used in login & refresh
```

---

## 🔄 Example: Complete User Registration Flow

```
1. Frontend sends POST /api/v1/users/register with form data

2. Express middleware chain:
   - CORS: Checks origin ✓
   - JSON parser: Reads body ✓
   - Cookie parser: Ready to read cookies ✓
   
3. Route matches → registerUser controller runs

4. In registerUser:
   ✓ Extract fullname, email, username, password from req.body
   ✓ Extract files from req.files (added by Multer)
   ✓ Validate all fields exist
   ✓ Check if email/username already exists in DB
   ✓ Upload avatar to Cloudinary → get URL
   ✓ Upload cover image to Cloudinary → get URL
   ✓ User.create({...}) → Mongoose saves to MongoDB
   ✓ Pre-hook runs → bcrypt hashes password
   ✓ Fetch created user (without password field)
   
5. Return ApiResponse:
   {
     statusCode: 201,
     data: { _id, fullname, email, username, avatar, coverImage, ... },
     message: "User registered successfully",
     success: true
   }

6. Client receives response with 201 status code
```

---

## 📝 Important Comments to Add

Based on the code, here's where YOU should add comments:

### In models/user.models.js:
```javascript
// This pre-hook ensures password is NEVER stored as plain text
userSchema.pre("save", async function () {
  // Only hash if password was actually changed (not on every save)
  if (!this.isModified("password")) {
    return;
  }
  // Hash password with salt rounds = 10 (security strength)
  this.password = await bcrypt.hash(this.password, 10);
});
```

### In controllers/user.controller.js:
```javascript
// Helper function to generate both access and refresh tokens
// Separated because needed in both login and refresh token endpoints
const generateAccessAndRefreshToken = async (userId) => { ... }

// Validation: Check if required fields are not empty
if ([fullname, username, email, password].some((field) => field?.trim() === "")) {
  throw new ApiError(400, "All fields are required");
}

// MongoDB $or operator: find user by EITHER username OR email
const existedUser = await User.findOne({
  $or: [{ username }, { email }],
});
```

### In middlewares/error.middlewares.js:
```javascript
// 4-parameter signature tells Express this is an error handler
const errorHandler = (err, req, res, next) => {
  // Convert non-ApiError exceptions into consistent format
  if (!(error instanceof ApiError)) {
    // Determine appropriate HTTP status code
  }
  // Never expose stack traces in production (security)
}
```

---

## 🚀 What Happens When You Add a New Feature

Example: Add video upload feature

1. **Create Model** (`models/video.models.js`)
   - Define schema: title, description, videoFile, thumbnail, owner, etc
   - Add custom methods if needed

2. **Create Controller** (`controllers/video.controller.js`)
   - `uploadVideo()` → validate, upload to Cloudinary, save to DB
   - `getVideos()` → fetch from DB
   - `deleteVideo()` → delete from Cloudinary and DB

3. **Create Routes** (`routes/video.routes.js`)
   - POST /videos → uploadVideo (requires verifyJWT, upload.fields)
   - GET /videos → getVideos
   - DELETE /videos/:id → deleteVideo (requires verifyJWT)

4. **Add to app.js**
   - `import videoRouter from "./routes/video.routes.js"`
   - `app.use("/api/v1/videos", videoRouter)`

5. **Create Middleware if Needed** (rarely)
   - Usually existing middlewares work

6. **Test**
   - Send requests to new endpoints
   - Verify database is updated
   - Check error handling

---

## Summary

**VideoTube Architecture = Request → Middleware → Route → Controller → Model → Database**

Each layer has a specific job:
- **Route**: Define where requests go
- **Middleware**: Process requests before they reach controller
- **Controller**: Business logic & validation
- **Model**: Data structure & database interaction
- **Utils**: Reusable helpers (responses, errors, file uploads)

When you understand this flow, you can add comments explaining:
1. **What** the function does
2. **Why** it's needed (security, validation, etc)
3. **How** it interacts with other parts

Now you're ready to add comments yourself! 🎉
