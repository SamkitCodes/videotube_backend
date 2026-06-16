import { Router } from "express";
import {
  registerUser,
  loginUser,
  refreshAccessToken,
  logoutUser,
  changePassword,
  getCurrentUser,
  updateAccountDetails,
  updateUserAvatar,
  updateUserCoverImage,
  getUserChannelProfile,
  getWatchHistory,
} from "../controllers/user.controller.js";
import { verifyJWT } from "../middlewares/auth.middlewares.js";
import { upload } from "../middlewares/multer.middlewares.js";

const userRouter = Router();

// Unsecured Routes
userRouter.route("/register").post(
  upload.fields([
    { name: "avatar", maxCount: 1 },
    { name: "coverImage", maxCount: 1 },
  ]),
  registerUser,
);

userRouter.route("/login").post(loginUser);
userRouter.route("/refresh-token").post(refreshAccessToken);

// Secured Routes
userRouter.use(verifyJWT);

userRouter.route("/change-password").get(changePassword);
userRouter.route("/current-user").get(getCurrentUser);
userRouter.route("/c/:username").get(getUserChannelProfile);
userRouter.route("/update-account").patch(updateAccountDetails);
userRouter
  .route("/update-avatar")
  .patch(upload.single("avatar"), updateUserAvatar);
userRouter
  .route("/update-coverImage")
  .patch(upload.single("coverImage"), updateUserCoverImage);
userRouter.route("/watch-history").get(getWatchHistory);

userRouter.route("/logout").post(logoutUser);
export default userRouter;
