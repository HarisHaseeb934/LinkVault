import { z } from "zod";
import ApiResponse from "../utils/ApiResponse.js";
import AppError from "../utils/AppError.js";
import { linkSchema } from "../validators/linkSchema.js";
import Link from "../models/linkModel.js";
import mongoose from "mongoose";
import {
  createFilterQueryObject,
  sortFilterQueryObject,
} from "../services/linkServices.js";
import { querySchema } from "../validators/querySchema.js";
import { DATA_LIMIT } from "../constant.js";

const createLinks = async (req, res) => {
  const result = linkSchema.safeParse(req.body);
  if (!result.success) {
    const error = z.flattenError(result.error);
    throw new AppError("Validation Failed", 400, error);
  }
  const isLinkExists = !!(await Link.exists({
    user: req.user.userId,
    title: result.data.title,
  }));

  console.log(
    await Link.exists({
      user: req.user.userId,
      title: result.data.title,
    }),
  );

  if (isLinkExists) {
    throw new AppError("Title already exists, Please enter new Title", 400);
  }

  const link = await Link.create({ ...result.data, user: req.user.userId });
  res.status(201).json(new ApiResponse(link, 201));
};

const editLinks = async (req, res) => {
  const { id } = req.params;
  const result = linkSchema.safeParse(req.body);
  if (!result.success) {
    const error = z.flattenError(result.error);
    throw new AppError("Validation Failed", 400, error.fieldErrors);
  }
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError("Invalid Id", 400);
  }
  const updatedLink = await Link.findByIdAndUpdate(id, result.data, {
    returnDocument: "after",
  });
  if (!updatedLink) {
    throw new AppError("Link not Exists", 400);
  }
  res.status(200).json(new ApiResponse(updatedLink, 200));
};

const deleteLinks = async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError("Invalid Id", 400);
  }
  const deleteLink = await Link.findByIdAndDelete(id, {
    returnDocument: "after",
  });
  res.status(200).json(new ApiResponse(deleteLink, 200));
};

const getLinks = async (req, res) => {
  const result = querySchema.safeParse(req.query);
  if (!result.success) {
    const error = z.flattenError(result.error);
    throw new AppError("Invalid query", 400, error.fieldErrors);
  }

  const filter = createFilterQueryObject(result.data);
  const sort = sortFilterQueryObject(result.data);

  const skip = (result.data.page - 1) * DATA_LIMIT;
  console.log("Filter", filter);
  console.log("Sort", sort);
  const links = await Link.find({ user: req.user.userId, ...filter })
    .sort(sort)
    .skip(skip)
    .limit(DATA_LIMIT)
    .lean();
  const totalLinks = await Link.countDocuments({
    user: req.user.userId,
    ...filter,
  });

  const totalPages = Math.ceil(totalLinks / DATA_LIMIT);

  res
    .status(200)
    .json(
      new ApiResponse(
        { links, totalLinks, page: result.data.page, totalPages },
        200,
      ),
    );
};

const getLinksStats = async (req, res) => {
  const stats = await Link.aggregate([
    {
      $match: {
        user: new mongoose.Types.ObjectId(req.user.userId),
      },
    },
    {
      $facet: {
        counts: [
          {
            $group: {
              _id: null,
              all: { $sum: 1 },
              favorites: {
                $sum: { $cond: [{ $eq: ["$isFavorite", true] }, 1, 0] },
              },
              untagged: {
                $sum: {
                  $cond: [
                    {
                      $eq: [
                        {
                          $size: {
                            $cond: [{ $isArray: "$tags" }, "$tags", []],
                          },
                        },
                        0,
                      ],
                    },
                    1,
                    0,
                  ],
                },
              },
            },
          },
          {
            $project: {
              _id: 0,
            },
          },
        ],
        tags: [
          {
            $unwind: {
              path: "$tags",
            },
          },
          {
            $group: {
              _id: "$tags",
              count: { $sum: 1 },
            },
          },
          {
            $project: {
              _id: 0,
              tag: "$_id",
              count: 1,
            },
          },
        ],
      },
    },
  ]);
  res.status(200).json(
    new ApiResponse(
      {
        counts: stats[0].counts[0],
        tags: stats[0].tags,
      },
      200,
    ),
  );
};

export { createLinks, editLinks, deleteLinks, getLinks, getLinksStats };
