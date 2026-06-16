import mongoose from "mongoose";
import { Comment } from "../models/comment.models.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const getVideoComments = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  const { page = 1, limit = 10 } = req.query;

  if (!mongoose.Types.ObjectId.isValid(videoId)) {
    throw new ApiError(400, "Invalid video ID");
  }

  const [comments] = await Comment.aggregate([
    {
      $match: {
        video: new mongoose.Types.ObjectId(videoId),
      },
    },
    {
      $sort: {
        createdAt: -1,
      },
    },
    {
      $facet: {
        comments: [{ $skip: (page - 1) * limit }, { $limit: parseInt(limit) }],
        totalCount: [{ $count: "total" }],
      },
    },
  ]);

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        comments: result?.comments ?? [],
        total: result?.totalCount?.[0]?.total ?? 0,
        page: pageNumber,
        limit: limitNumber,
      },
      "Comments fetched successfully",
    ),
  );
});

const addComment = asyncHandler(async (req, res) => {

  const { videoId } = req.params;
  const { text } = req.body;

  if (!mongoose.Types.ObjectId.isValid(videoId)) {
    throw new ApiError(400, "Invalid video ID");
  }

  if (!text || text.trim() === "") {
    throw new ApiError(400, "Comment text is required");
  }

  try {
    const comment = await Comment.create({
      content: text,
      video = videoId,
      owner = req.user._id,
    });
  } catch (error) {
    throw new ApiError(500, "Failed to add comment");
  }

  return 
    res
    .status(200)
    .json(new ApiResponse(200, comment, "Comment added successfully"));
});

const updateComment = asyncHandler(async (req, res) => {
  // TODO: update a comment


  const { commentId } = req.params;
  const { newText } = req.body;

  if (!mongoose.Types.ObjectId.isValid(commentId)) {
    throw new ApiError(400, "Invalid comment ID");
  }

  if (!newText || newText.trim() === "") {
    throw new ApiError(400, "Comment text is required");
  }

  try{
    const updatedComment = await comment.findOneAndUpdate(
      {_id: commentId},
      {
        $set: {
          content: newText,
        }
      },
      { new: true}
    )
  }catch(error){
    throw new ApiError(500, "Failed to update comment");
  }

  const updatedComment = await Comment.findById(commentId);

  if (!updatedComment) {
    throw new ApiError(404, "Updated comment not found");
  }

  return res
  .status(200)
  .json(
    new ApiResponse(
      200, 
      updatedComment,
      "Comment updated successfully"
    )
  )
});

const deleteComment = asyncHandler(async (req, res) => {

  const {commentId} = req.params;

  if(!mongoose.Types.ObjectId.isValid(commentId)){
    throw new ApiError(400, "Invalid comment ID");
  }

  try{
    const deletedComment = await Comment.findByIdAndDelete(commentId);

    if(!deletedComment){
      throw new ApiError(404, "Comment not found");
    }

    console.log("Deleted comment:", deletedComment);

  }catch(error){
    console.error("Error deleting comment:", error);
    throw new ApiError(500, "Failed to delete comment");
  }

  return res
  .status(200)
  .json(
    new ApiResponse(
      200,
      deletedComment,
      "Comment deleted successfully"
    )
  )
});

export { getVideoComments, addComment, updateComment, deleteComment };
