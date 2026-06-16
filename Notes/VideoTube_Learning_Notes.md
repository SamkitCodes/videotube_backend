# 🎥 VideoTube - Backend Fundamentals Learning Notes

## Module 1: Project Setup Fundamentals

### 1.1 Package.json & Node Ecosystem

- **What is package.json?** Central configuration file that defines your project metadata and dependencies
- **Scripts section** — Commands you run (like `npm start`, `npm dev`) are just shortcuts that execute Node code
- **dependencies vs devDependencies** — Runtime libraries vs tools only needed during development
- **Versioning (Semantic Versioning)** — Major.Minor.Patch (e.g., 2.1.0) helps manage breaking changes
- **node_modules** — Local copy of all dependencies; always git-ignore this folder
- **Why package-lock.json?** Locks exact versions so different machines run the same code

### 1.2 Environment Variables & Configuration

- **What & Why** — Never hardcode secrets (API keys, DB passwords) in code
- **.env file** — Stores sensitive data locally; should be in .gitignore
- **.env.sample** — Template showing what variables are needed (no actual secrets)
- **Accessing via process.env** — Your code reads variables from this object
- **Different environments** — Development, Testing, Production have different configs

---

## Module 2: Web Server Basics (Express.js Concepts)

### 2.1 Request-Response Cycle

- **Client sends request** → Browser/API client initiates communication
- **Server receives & processes** → Your code handles the request
- **Server sends response** → Data/status code sent back to client
- **What gets sent?** Data (JSON), status codes (200, 404, 500), headers

### 2.2 CORS (Cross-Origin Resource Sharing)

- **The Problem** — Browsers block requests from one domain to another (security feature)
- **When it matters** — Frontend (videotube.com) calling backend API (api.videotube.com)
- **What CORS does** — Tells browser: "This frontend is allowed to talk to this backend"
- **Origin** — Combination of protocol + domain + port (https://example.com:3000)
- **Why it's needed** — Without it, your React frontend can't fetch from your Express backend
- **How it works** — Server sends special headers (Access-Control-Allow-Origin) in response

### 2.3 Middleware Pattern

- **What is middleware?** Functions that process requests before they reach your route handlers
- **Order matters** — Middleware executes in the order you define it
- **Request pipeline** → Middleware 1 → Middleware 2 → Route Handler → Response
- **Common middleware:**
  - Logger (track all requests)
  - Body parser (read JSON from request)
  - Cookie parser (extract cookies)
  - Authentication (verify user is who they claim)
- **next() function** — Passes control to next middleware; if not called, request stops

### 2.4 Routing & HTTP Methods

- **Route** — A URL endpoint that your server listens to
- **HTTP Methods** — GET (read), POST (create), PUT/PATCH (update), DELETE (remove)
- **Path parameters** — `/users/:id` captures dynamic values from URL
- **Query parameters** — `/search?keyword=xyz` passes optional filters
- **Why different methods?** Convention makes API predictable and follows REST principles

---

## Module 3: Authentication & Security

### 3.1 Authentication vs Authorization

- **Authentication** — "Who are you?" (proving identity via login)
- **Authorization** — "What can you do?" (permissions based on role)
- **Why both?** User logs in (auth), then system checks if they can delete videos (authz)

### 3.2 Password Security

- **Never store plain text** — If database leaks, attackers get all passwords
- **Hashing** — One-way function: password → hash (can't reverse it)
- **Salting** — Random data added before hashing; prevents rainbow table attacks
- **Bcrypt** — Industry-standard library that does hashing + salting automatically

### 3.3 JWT (JSON Web Tokens)

- **What is it?** A token that proves user is logged in without storing session on server
- **Structure** — Header.Payload.Signature (three parts separated by dots)
- **Token contains** — User ID and other claims (permissions, expiration)
- **How it works:**
  1. User logs in → Server creates token
  2. Client stores token (localStorage, cookie)
  3. Client sends token with every request
  4. Server verifies token is authentic and not expired
- **Advantages over sessions** — Stateless (server doesn't store anything), scalable, works for mobile/SPAs
- **Refresh tokens** — Long-lived tokens used to get new short-lived access tokens

### 3.4 Cookies

- **What is it?** Small data files browser stores and sends with every request to that domain
- **Why useful?** Store JWT tokens automatically (browser handles it)
- **HttpOnly flag** — Cookie can't be accessed by JavaScript (prevents XSS attacks)
- **Secure flag** — Cookie only sent over HTTPS (prevents man-in-the-middle)

---

## Module 4: Database Fundamentals (MongoDB Concepts)

### 4.1 Relational vs Document Databases

- **Traditional (SQL)** — Fixed schema, tables with rows/columns, rigid structure
- **Document (NoSQL)** — Flexible, documents (JSON-like), can have different structures
- **MongoDB** — Document database; stores data as JSON-like objects

### 4.2 Collections & Documents

- **Collection** — Equivalent to a SQL table (e.g., "users", "videos")
- **Document** — Equivalent to a row; a single object with properties
- **Schema** — Structure of your documents (what fields exist, data types)
- **Flexibility** — Documents in same collection can have different fields (unlike SQL)

### 4.3 Data Modeling

- **One-to-Many** — User has many videos (store user reference in each video)
- **Many-to-Many** — Videos have many tags, tags have many videos (needs linking)
- **Embedding vs Referencing** — Should data live inside document or reference another?
  - Embed if: small data, accessed together frequently
  - Reference if: data is large, shared across many documents

### 4.4 Queries & Indexing

- **Query** — Finding data that matches conditions (e.g., "find all videos by user X")
- **Indexing** — Creating searchable paths on fields; massive speed improvement
- **Without index** — Must check every single document
- **With index** — Database jumps directly to relevant documents

### 4.5 Aggregation Pipeline

- **What is it?** Multi-step data processing; transform raw data into useful results
- **Example** — "Get user, count their videos, get 5 most recent videos, sort by date"
- **Stages** — Each step filters, transforms, or organizes data
- **Pagination** — Splitting results into pages (10 results at a time)

---

## Module 5: File Handling & Cloud Storage

### 5.1 File Upload Workflow

- **Client sends file** → Browser reads file and sends to server
- **Server receives** → Middleware (Multer) processes the file
- **Where to store?** Option A: Local server (risky, limited space) Option B: Cloud storage
- **Why cloud?** Scalable, backed up, accessible globally, offloads server resources

### 5.2 Multer Middleware

- **What does it do?** Receives file from request and saves it somewhere
- **Configuration** → Specify destination folder, file size limits, allowed types
- **req.file object** → Contains file info after upload (name, size, path)
- **File validation** → Check file type and size before processing

### 5.3 Cloudinary (Cloud Storage)

- **What is it?** Service that stores your images/videos and serves them via URLs
- **Benefits** → No server storage needed, automatic resizing, CDN delivery (fast globally)
- **Workflow** → Upload file to Cloudinary → Get back URL → Store URL in database
- **API credentials** → Account ID, API key, API secret (never expose publicly)

---

## Module 6: REST API Design Principles

### 6.1 What is REST?

- **Representational State Transfer** — Architecture style for APIs
- **Resources** — Everything is a resource (users, videos, comments)
- **URLs represent resources** — `/users/123` is the user with ID 123
- **HTTP methods perform actions** — GET (read), POST (create), PUT (update), DELETE (remove)

### 6.2 API Endpoints Structure

```
GET    /users          → Get all users
GET    /users/:id      → Get one user
POST   /users          → Create new user
PUT    /users/:id      → Update user
DELETE /users/:id      → Delete user
```

### 6.3 Request & Response Format

- **Request body** — Data sent to server (JSON format)
- **Response body** — Data server sends back
- **Status codes** — 200 (success), 201 (created), 400 (bad request), 404 (not found), 500 (server error)
- **Headers** — Metadata about request/response (content-type, authorization)

### 6.4 Error Handling

- **Why standardized errors?** Frontend knows how to handle them
- **Error response format** — Include error code, message, details
- **HTTP status codes** → Communicate error type without reading body
- **Validation errors** → 400 (user's fault) vs 500 (server's fault)

---

## Module 7: Common Patterns in Your Project

### 7.1 Controller Pattern

- **What is it?** Functions that handle what happens when a route is hit
- **Separation of concerns** — Route defines URL, controller defines logic
- **Reusability** — Same logic can be used by different routes

### 7.2 Model Pattern

- **What is it?** Definition of your data structure (schema)
- **Mongoose models** — Define fields, data types, validations
- **Database interaction** — Models handle saving/finding/updating data

### 7.3 Utility Functions

- **What is it?** Helper functions used across your app
- **Examples** — API responses, JWT token generation, error handling
- **Why extract?** Reusable, maintainable, consistent across codebase

### 7.4 Constants

- **What is it?** Fixed values used throughout your app
- **Why in separate file?** Change once, affects everywhere
- **Examples** — HTTP status codes, error messages, role definitions

---

## Module 8: Deployment Concepts (Why it Matters)

### 8.1 Development vs Production

- **Development** — Your laptop, has debug tools, runs directly
- **Production** — Real server, must be fast/secure, users access this
- **Environment variables** — Different values for dev vs prod

### 8.2 Scalability Basics

- **Single server** — Works for learning, fails when users grow
- **Stateless servers** — Each request independent (JWT helps here, not sessions)
- **Load balancing** — Multiple servers share traffic
- **Database replication** — Data backed up across locations

---

## Learning Order Recommendation

1. **Start** → Package.json, environment setup
2. **Then** → Express basics, CORS, routing
3. **Then** → Middleware, authentication concepts
4. **Then** → Database basics, models
5. **Then** → Controllers, API design
6. **Then** → File uploads, cloud storage
7. **Finally** → Put it all together in features

---

## Key Takeaway

These concepts work across ANY backend project (Python, Java, Go, etc.). Once you understand:

- How requests flow through middleware
- Why authentication matters
- How databases store relationships
- REST design principles

You can build any API. The specific library (Express vs Django vs Spring) is just syntax differences.
