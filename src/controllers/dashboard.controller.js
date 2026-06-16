import mongoose from "mongoose";
import { User } from "../models/user.models.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const getChannelStats = asyncHandler(async (req, res) => {
  const channelUserId = new mongoose.Types.ObjectId(req.user._id);

  const [channelStats] = await User.aggregate([
    {
      $match: {
        _id: channelUserId,
      },
    },
    {
      $lookup: {
        from: "videos",
        localField: "_id",
        foreignField: "owner",
        as: "videos",
      },
    },
    {
      $lookup: {
        from: "subscriptions",
        localField: "_id",
        foreignField: "channel",
        as: "subscribers",
      },
    },
    {
      $lookup: {
        from: "likes",
        localField: "videos._id",
        foreignField: "video",
        as: "videoLikes",
      },
    },
    {
      $addFields: {
        totalVideos: { $size: "$videos" },
        totalViews: { $sum: "$videos.views" },
        totalSubscribers: { $size: "$subscribers" },
        totalLikes: { $size: "$videoLikes" },
      },
    },
    {
      $project: {
        totalVideos: 1,
        totalViews: 1,
        totalSubscribers: 1,
        totalLikes: 1,
      },
    },
  ]);

  if (!channelStats) {
    throw new ApiError(404, "Channel stats not found");
  }

  return res
    .status(200)
    .json(
      new ApiResponse(200, channelStats, "Channel stats fetched successfully"),
    );
});

const getChannelVideos = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10 } = req.query;

  const channelUserId = new mongoose.Types.ObjectId(req.user._id);

  try {
    const userVideos = await Video.aggregate([
      {
        $match: {
          owner: new ObjectId("6a312478680059a7ae666f6b"),
        },
      },
      {
        $sort: {
          views: -1,
        },
      },
      {
        $facet: {
          videos: [
            {
              $skip: (page - 1) * limit,
            },
            {
              $limit: limit,
            },
          ],
          totalCount: [
            {
              $count: "total",
            },
          ],
        },
      },
    ]);
  } catch (error) {
    console.error("Error fetching channel videos:", error);
    throw new ApiError(500, "Failed to fetch channel videos");
  }

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        videos: userVideos?.[0]?.videos ?? [],
        total: userVideos?.[0]?.totalCount?.[0]?.total ?? 0,
        page: parseInt(page),
        limit: parseInt(limit),
      },
      "Channel videos fetched successfully",
    ),
  );
});

export { getChannelStats, getChannelVideos };
