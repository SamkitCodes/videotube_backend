import mongoose, { isValidObjectId } from "mongoose";
import { Like } from "../models/like.models.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const toggleVideoLike = asyncHandler(async (req, res) => {
  const { videoId } = req.params;

  const userId = req.user._id;

  if (!isValidObjectId(videoId)) {
    throw new ApiError(400, "Invalid video ID");
  }
  if (!isValidObjectId(userId)) {
    throw new ApiError(400, "Invalid user ID");
  }

  try {
    const existingLike = await Like.findOne({
      likedBy: userId,
      video: videoId,
    });
  } catch (error) {
    console.error("Error toggling video like:", error);
    throw new ApiError(500, "Internal server error");
  }

  if (existingLike) {
    await existingLike.deleteOne();
    return res.json(new ApiResponse(true, "Video unliked"));
  } else {
    await Like.create({ likedBy: userId, video: videoId });
    return res.json(new ApiResponse(true, "Video liked"));
  }
});

const toggleCommentLike = asyncHandler(async (req, res) => {
  const { commentId } = req.params;
  const userId = req.user._id;

  if (!isValidObjectId(commentId)) {
    throw new ApiError(400, "Invalid video ID");
  }
  if (!isValidObjectId(userId)) {
    throw new ApiError(400, "Invalid user ID");
  }

  try {
    const existingLike = await Like.findOne({
      likedBy: userId,
      comment: commentId,
    });
  } catch (error) {
    console.error("Error toggling comment like:", error);
    throw new ApiError(500, "Internal server error");
  }

  if (existingLike) {
    await existingLike.deleteOne();
    return res.json(new ApiResponse(true, "Comment unliked"));
  } else {
    await Like.create({ likedBy: userId, comment: commentId });
    return res.json(new ApiResponse(true, "Comment liked"));
  }
});

const toggleTweetLike = asyncHandler(async (req, res) => {
  const { tweetId } = req.params;
  //TODO: toggle like on tweet

  const userId = req.user._id;

  if (!isValidObjectId(tweetId)) {
    throw new ApiError(400, "Invalid tweet ID");
  }
  if (!isValidObjectId(userId)) {
    throw new ApiError(400, "Invalid user ID");
  }

  try {
    const existingLike = await Like.findOne({
      likedBy: userId,
      tweet: tweetId,
    });
  } catch (error) {
    console.error("Error toggling tweet like:", error);
    throw new ApiError(500, "Internal server error");
  }

  if (existingLike) {
    await existingLike.deleteOne();
    return res.json(new ApiResponse(true, "Tweet unliked"));
  } else {
    await Like.create({ likedBy: userId, tweet: tweetId });
    return res.json(new ApiResponse(true, "Tweet liked"));
  }
});

const getLikedVideos = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  if (!isValidObjectId(userId)) {
    throw new ApiError(400, "Invalid user ID");
  }

  try {
    const likedVideos = await Like.aggregate([
      {
        $match: { likedBy: userId, Ívideo: { $ne: null } },
      },
      {
        $lookup: {
          from: "videos",
          localField: "video",
          foreignField: "_id",
          as: "videoDetails",
        },
      },
      {
        $unwind: "$videoDetails",
      },
      {
        $project: {
          _id: 0,
          videoId: "$videoDetails._id",
          title: "$videoDetails.title",
        },
      },
    ]);
  } catch (error) {
    console.error("Error fetching liked videos:", error);
    throw new ApiError(500, "Internal server error");
  }

  return res
    .status(200)
    .json(
      new ApiResponse(200, likedVideos, "Liked videos fetched successfully"),
    );
});

export { toggleCommentLike, toggleTweetLike, toggleVideoLike, getLikedVideos };
