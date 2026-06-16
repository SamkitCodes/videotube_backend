import mongoose, { isValidObjectId } from "mongoose";
import { Video } from "../models/video.models.js";
import { User } from "../models/user.models.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";

const getAllVideos = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, query, sortBy, sortType, userId } = req.query;

  // 1. Build the match stage dynamically
  const matchStage = {
    isPublished: true,
  };

  if (userId) {
    if (!isValidObjectId(userId)) {
      throw new ApiError(400, "Invalid userId");
    }
    matchStage.owner = new mongoose.Types.ObjectId(userId);
  }

  if (query) {
    matchStage.$or = [
      { title: { $regex: query, $options: "i" } },
      { description: { $regex: query, $options: "i" } },
    ];
  }

  // 2. Build the sort stage dynamically
  const sortStage = {
    [sortBy || "createdAt"]: sortType === "asc" ? 1 : -1,
  };

  try {
    // 3. Assemble the pipeline
    const pipeline = [
      { $match: matchStage },
      {
        $lookup: {
          from: "users",
          localField: "owner",
          foreignField: "_id",
          as: "owner",
          pipeline: [
            {
              $project: {
                username: 1,
                fullName: 1,
                avatar: 1,
              },
            },
          ],
        },
      },
      { $unwind: "$owner" },
      { $sort: sortStage },
    ];

    // 4. Paginate
    const options = {
      page: Number(page),
      limit: Number(limit),
    };

    const result = await Video.aggregatePaginate(
      Video.aggregate(pipeline),
      options,
    );

    return res
      .status(200)
      .json(new ApiResponse(200, result, "Videos fetched successfully"));
  } catch (error) {
    console.log("Error fetching videos: ", error);
    throw new ApiError(500, "Internal Server Error");
  }
});

const publishAVideo = asyncHandler(async (req, res) => {
  const { title, description } = req.body;
  // TODO: get video, upload to cloudinary, create video

  const videoFile = req.files?.video;
  const thumbnailFile = req.files?.thumbnail;

  if (!videoFile) {
    throw new ApiError(400, "Video file is required");
  }

  try {
    // Upload video to Cloudinary
    const videoUploadResult = await uploadOnCloudinary(videoFile.tempFilePath, {
      resource_type: "video",
    });
    const videoUrl = videoUploadResult.secure_url;

    if (!videoUrl) {
      throw new ApiError(500, "Failed to upload video");
    }

    // Upload thumbnail to Cloudinary (if provided)
    let thumbnailUrl = "";
    if (thumbnailFile) {
      const thumbnailUploadResult = await uploadOnCloudinary(
        thumbnailFile.tempFilePath,
      );
      thumbnailUrl = thumbnailUploadResult.secure_url;
    }
    // Create video document in MongoDB
    const newVideo = await Video.create({
      title,
      description,
      videoUrl,
      thumbnailUrl,
      owner: req.user._id,
    });

    return res
      .status(201)
      .json(new ApiResponse(201, newVideo, "Video published successfully"));
  } catch (error) {
    console.log("Error publishing video: ", error);
    throw new ApiError(500, "Internal Server Error");
  }
});

const getVideoById = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  //TODO: get video by id

  if (!isValidObjectId(videoId)) {
    throw new ApiError(400, "Invalid videoId");
  }

  const video = await Video.findById(videoId).populate(
    "owner",
    "username fullName avatar",
  );
  if (!video) {
    throw new ApiError(404, "Video not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, video, "Video fetched successfully"));
});

const updateVideo = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  //TODO: update video details like title, description, thumbnail

  const { title, description, thumbnail } = req.body;

  if (!isValidObjectId(videoId)) {
    throw new ApiError(400, "Invalid videoId");
  }

  const video = await Video.findById(videoId);
  if (!video) {
    throw new ApiError(404, "Video not found");
  }

  // Only the owner can update the video
  if (video.owner.toString() !== req.user._id.toString()) {
    throw new ApiError(403, "You are not authorized to update this video");
  }

  // Update fields if provided
  if (title) video.title = title;
  if (description) video.description = description;
  if (thumbnail) video.thumbnailUrl = thumbnail;

  await video.save();

  return res
    .status(200)
    .json(new ApiResponse(200, video, "Video updated successfully"));
});

const deleteVideo = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  //TODO: delete video

  if (!isValidObjectId(videoId)) {
    throw new ApiError(400, "Invalid videoId");
  }

  const video = await Video.findById(videoId);
  if (!video) {
    throw new ApiError(404, "Video not found");
  }

  // Only the owner can delete the video
  if (video.owner.toString() !== req.user._id.toString()) {
    throw new ApiError(403, "You are not authorized to delete this video");
  }

  await video.remove();

  return res
    .status(200)
    .json(new ApiResponse(200, null, "Video deleted successfully"));
});

const togglePublishStatus = asyncHandler(async (req, res) => {
  const { videoId } = req.params;

  if (!isValidObjectId(videoId)) {
    throw new ApiError(400, "Invalid videoId");
  }

  const video = await Video.findById(videoId);
  if (!video) {
    throw new ApiError(404, "Video not found");
  }

  // Only the owner can toggle publish status
  if (video.owner.toString() !== req.user._id.toString()) {
    throw new ApiError(403, "You are not authorized to update this video");
  }

  video.isPublished = !video.isPublished;
  await video.save();

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        video,
        `Video is now ${video.isPublished ? "published" : "unpublished"}`,
      ),
    );
});

export {
  getAllVideos,
  publishAVideo,
  getVideoById,
  updateVideo,
  deleteVideo,
  togglePublishStatus,
};
