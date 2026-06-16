import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { errorHandler } from "./middlewares/error.middlewares.js";

const app = express();

// Enabling cors middleware
app.use(
  cors({
    origin: process.env.CORS_ORIGIN,
    credentials: true,
  }),
);

//Express Middlewares

//Parses incoming JSON request into req.body with size capp
app.use(
  express.json({
    limit: "16kb",
  }),
);

//Parses form-encoded data with size capp
app.use(
  express.urlencoded({
    extended: true,
    limit: "16kb",
  }),
);

//Serves static files from a "public/" folder
app.use(express.static("public"));
// Parses the cookies
app.use(cookieParser());

//Importing routes
import healthRouter from "./routes/healthCheck.routes.js";
import userRouter from "./routes/user.routes.js";
import videoRouter from "./routes/video.routes.js";
import commentRouter from "./routes/comment.routes.js";
import likeRouter from "./routes/like.routes.js";
import playlistRouter from "./routes/playlist.routes.js";
import subscriptionRouter from "./routes/subscription.routes.js";
import dashboardRouter from "./routes/dashboard.routes.js";

//Routes
app.use("/api/v1/healthcheck", healthRouter);
app.use("/api/v1/users", userRouter);
app.use("/api/v1/videos", videoRouter);
app.use("/api/v1/comments", commentRouter);
app.use("/api/v1/likes", likeRouter);
app.use("/api/v1/playlists", playlistRouter);
app.use("/api/v1/subscriptions", subscriptionRouter);
app.use("/api/v1/dashboard", dashboardRouter);

app.use(errorHandler);

export { app };
