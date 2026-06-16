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

//Routes
app.use("/api/v1/healthcheck", healthRouter);
app.use("/api/v1/users", userRouter);

app.use(errorHandler);

export { app };
