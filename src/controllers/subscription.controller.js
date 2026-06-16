import mongoose, { isValidObjectId } from "mongoose";
import { User } from "../models/user.models.js";
import { Subscription } from "../models/subscription.models.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const toggleSubscription = asyncHandler(async (req, res) => {
  const { channelId } = req.params;

  if (!isValidObjectId(channelId)) {
    throw new ApiError(400, "Invalid channelId");
  }

  try {
    const subscribeChannel = await Subscription.findOne({
      subscriber: req.user._id,
      channel: channelId,
    });

    if (subscribeChannel) {
      // If subscription exists, unsubscribe
      await subscribeChannel.deleteOne();
      return res
        .status(200)
        .json(new ApiResponse(true, "Unsubscribed successfully"));
    } else {
      // If subscription does not exist, subscribe
      const newSubscription = new Subscription({
        subscriber: req.user._id,
        channel: channelId,
      });
      await newSubscription.save();
      return res
        .status(200)
        .json(new ApiResponse(true, "Subscribed successfully"));
    }
  } catch (error) {
    throw new ApiError(500, "Error toggling subscription");
  }
});

// controller to return subscriber list of a channel
const getUserChannelSubscribers = asyncHandler(async (req, res) => {
  const { channelId } = req.params;

  if (!isValidObjectId(channelId)) {
    throw new ApiError(400, "Invalid channelId");
  }

  try {
    const subscribers = await Subscription.aggregate([
      {
        $match: {
          channel: new mongoose.Types.ObjectId(channelId),
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "subscriber",
          foreignField: "_id",
          as: "subscriberDetails",
        },
      },
      {
        $unwind: "$subscriberDetails",
      },
      {
        $project: {
          subscriber: 1,
          "subscriberDetails.fullname": 1,
          "subscriberDetails.email": 1,
        },
      },
    ]);
  } catch (error) {
    throw new ApiError(500, "Error fetching subscribers");
  }

  return res
    .status(200)
    .json(
      new ApiResponse(true, subscribers, "Subscribers fetched successfully"),
    );
});

// controller to return channel list to which user has subscribed
const getSubscribedChannels = asyncHandler(async (req, res) => {
  const { subscriberId } = req.params;

  if (!isValidObjectId(subscriberId)) {
    throw new ApiError(400, "Invalid subscriberId");
  }

  try {
    const subscribedChannels = await Subscription.aggregate([
      {
        $match: {
          subscriber: new mongoose.Types.ObjectId(subscriberId),
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "channel",
          foreignField: "_id",
          as: "channelDetails",
        },
      },
      {
        $unwind: "$channelDetails",
      },
      {
        $project: {
          channel: 1,
          "channelDetails.fullname": 1,
          "channelDetails.email": 1,
        },
      },
    ]);
  } catch (error) {
    throw new ApiError(500, "Error fetching subscribed channels");
  }

  return res
    .status(200)
    .json(
      new ApiResponse(
        true,
        subscribedChannels,
        "Subscribed channels fetched successfully",
      ),
    );
});

export { toggleSubscription, getUserChannelSubscribers, getSubscribedChannels };
