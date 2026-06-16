import mongoose, { isValidObjectId } from "mongoose";
import { Playlist } from "../models/playlist.models.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const createPlaylist = asyncHandler(async (req, res) => {
  const { name, description } = req.body;

  if (!name || name.trim() === "") {
    throw new ApiError(400, "Playlist name is required");
  }

  if (description && description.trim() === "") {
    throw new ApiError(400, "Playlist description cannot be empty");
  }

  try {
    const newPlaylist = await Playlist.create({
      name,
      description,
      videos: [],
      user: req.user._id,
    });
  } catch (error) {
    throw new ApiError(500, "Failed to create playlist", error);
  }

  res
    .status(201)
    .json(
      new ApiResponse(
        201,
        newPlaylist,
        "Playlist created successfully",
        newPlaylist,
      ),
    );
});

const getUserPlaylists = asyncHandler(async (req, res) => {
  const { userId } = req.params;

  if (!isValidObjectId(userId)) {
    throw new ApiError(400, "Invalid user ID");
  }

  try {
    const userPlaylists = await Playlist.aggregate([
      {
        $match: { user: mongoose.Types.ObjectId(userId) },
      },
      {
        $lookup: {
          from: "videos",
          localField: "videos",
          foreignField: "_id",
          as: "videoDetails",
        },
      },
      {
        $project: {
          "videoDetails.title": 1,
          "videoDetails.duration": 1,
          "videoDetails.thumbnail": 1,
          name: 1,
          description: 1,
        },
      },
    ]);
  } catch (error) {
    throw new ApiError(500, "Failed to fetch user playlists", error);
  }

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        userPlaylists,
        "User playlists fetched successfully",
      ),
    );
});

const getPlaylistById = asyncHandler(async (req, res) => {
  const { playlistId } = req.params;
  //TODO: get playlist by id

  try {
    const playlist = await Playlist.aggregate([
      {
        $match: { _id: mongoose.Types.ObjectId(playlistId) },
      },
      {
        $lookup: {
          from: "videos",
          localField: "videos",
          foreignField: "_id",
          as: "videoDetails",
        },
      },
      ,
      {
        $project: {
          "videoDetails.title": 1,
          "videoDetails.duration": 1,
          "videoDetails.thumbnail": 1,
          name: 1,
          description: 1,
        },
      },
    ]);
  } catch (error) {
    throw new ApiError(500, "Failed to fetch playlist", error);
  }

  return res
    .status(200)
    .json(new ApiResponse(200, playlist, "Playlist fetched successfully"));
});

const addVideoToPlaylist = asyncHandler(async (req, res) => {
  const { playlistId, videoId } = req.params;

  if (!isValidObjectId(playlistId)) {
    throw new ApiError(400, "Invalid playlist ID");
  }

  if (!isValidObjectId(videoId)) {
    throw new ApiError(400, "Invalid video ID");
  }

  try {
    const updatedPlaylist = await Playlist.findByIdAndUpdate(
      playlistId,
      { $addToSet: { videos: videoId } },
      { new: true },
    );
    if (!updatedPlaylist) {
      throw new ApiError(404, "Error Playlist not created");
    }

    console.log("Updated Playlist:", updatedPlaylist);
  } catch (error) {
    throw new ApiError(500, "Failed to add video to playlist", error);
  }
});

const removeVideoFromPlaylist = asyncHandler(async (req, res) => {
  const { playlistId, videoId } = req.params;
  // TODO: remove video from playlist

  if (!isValidObjectId(playlistId)) {
    throw new ApiError(400, "Invalid playlist ID");
  }

  if (!isValidObjectId(videoId)) {
    throw new ApiError(400, "Invalid video ID");
  }

  try {
    const updatedPlaylist = await Playlist.findByIdAndUpdate(
      playlistId,
      { $pull: { videos: videoId } },
      { new: true },
    );
    if (!updatedPlaylist) {
      throw new ApiError(404, "Error Playlist not found");
    }

    console.log("Updated Playlist:", updatedPlaylist);
  } catch (error) {
    throw new ApiError(500, "Failed to remove video from playlist", error);
  }

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        updatedPlaylist,
        "Video removed from playlist successfully",
      ),
    );
});

const deletePlaylist = asyncHandler(async (req, res) => {
  const { playlistId } = req.params;
  // TODO: delete playlist
  if (!isValidObjectId(playlistId)) {
    throw new ApiError(400, "Invalid playlist ID");
  }

  try {
    const deletedPlaylist = await Playlist.findByIdAndDelete(playlistId);
    if (!deletedPlaylist) {
      throw new ApiError(404, "Error Playlist not found");
    }
  } catch (error) {
    throw new ApiError(500, "Failed to delete playlist", error);
  }

  return res
    .status(200)
    .json(
      new ApiResponse(200, deletePlaylist, "Playlist deleted successfully"),
    );
});

const updatePlaylist = asyncHandler(async (req, res) => {
  const { playlistId } = req.params;
  const { name, description } = req.body;

  if (!isValidObjectId(playlistId)) {
    throw new ApiError(400, "Invalid playlist ID");
  }

  if (name !== undefined && name.trim() === "") {
    throw new ApiError(400, "Playlist name cannot be empty");
  }

  if (description !== undefined && description.trim() === "") {
    throw new ApiError(400, "Playlist description cannot be empty");
  }

  // Build update object with only the fields that were sent
  const updateFields = {};
  if (name !== undefined) updateFields.name = name.trim();
  if (description !== undefined) updateFields.description = description.trim();

  if (Object.keys(updateFields).length === 0) {
    throw new ApiError(400, "No fields provided to update");
  }

  try {
    const updatedPlaylist = await Playlist.findByIdAndUpdate(
      playlistId,
      { $set: updateFields },
      { new: true },
    );
  } catch (error) {
    throw new ApiError(500, error?.message || "Failed to update playlist");
  }

  return res
    .status(200)
    .json(
      new ApiResponse(200, updatedPlaylist, "Playlist updated successfully"),
    );
});

export {
  createPlaylist,
  getUserPlaylists,
  getPlaylistById,
  addVideoToPlaylist,
  removeVideoFromPlaylist,
  deletePlaylist,
  updatePlaylist,
};
