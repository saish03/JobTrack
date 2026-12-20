
import mongoose from "mongoose";
import Application from "../models/Application.js";

// @desc Get all applications belonging to the logged-in user
// @route GET /api/applications
export const getApplications = async (req, res, next) => {
  try {
    const {
      status,
      search,
      sort = "-createdAt",
      page = 1,
      limit = 10,
    } = req.query;

    // Always restrict results to the logged-in user
    const filter = { user: req.user.id };

    if (status) {
      filter.status = status;
    }

    if (search) {
      const searchRegex = new RegExp(
        search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        "i"
      );

      filter.$or = [
        { company: searchRegex },
        { role: searchRegex },
      ];
    }

    const allowedSortFields = [
      "createdAt",
      "-createdAt",
      "company",
      "-company",
      "appliedDate",
      "-appliedDate",
    ];

    const safeSort = allowedSortFields.includes(sort)
      ? sort
      : "-createdAt";

    const currentPage = Math.max(1, parseInt(page, 10) || 1);
    const perPage = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));
    const skip = (currentPage - 1) * perPage;

    const [applications, totalApplications] = await Promise.all([
      Application.find(filter)
        .sort(safeSort)
        .skip(skip)
        .limit(perPage),

      Application.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(totalApplications / perPage);

    res.status(200).json({
      success: true,
      count: applications.length,
      pagination: {
        currentPage,
        perPage,
        totalApplications,
        totalPages,
        hasNextPage: currentPage < totalPages,
        hasPreviousPage: currentPage > 1,
      },
      data: applications,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Get one application belonging to the logged-in user
// @route GET /api/applications/:id
export const getApplicationById = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID",
      });
    }

    const application = await Application.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }

    res.status(200).json({
      success: true,
      data: application,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Create application for the logged-in user
// @route POST /api/applications
export const createApplication = async (req, res, next) => {
  try {
    // Never accept the owner ID from the request body
    const {
      company,
      role,
      location,
      jobType,
      status,
      appliedDate,
      followUpDate,
      notes,
      referral,
      jobUrl,
    } = req.body;

    const application = await Application.create({
      user: req.user.id,
      company,
      role,
      location,
      jobType,
      status,
      appliedDate,
      followUpDate,
      notes,
      referral,
      jobUrl,
    });

    res.status(201).json({
      success: true,
      message: "Application created successfully",
      data: application,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Update application belonging to the logged-in user
// @route PUT /api/applications/:id
export const updateApplication = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID",
      });
    }

    const allowedFields = [
      "company",
      "role",
      "location",
      "jobType",
      "status",
      "appliedDate",
      "followUpDate",
      "notes",
      "referral",
      "jobUrl",
    ];

    const updateData = {};

    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        updateData[field] = req.body[field];
      }
    }

    const application = await Application.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user.id,
      },
      updateData,
      {
        returnDocument: "after",
        runValidators: true,
      }
    );

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Application updated successfully",
      data: application,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Delete application belonging to the logged-in user
// @route DELETE /api/applications/:id
export const deleteApplication = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID",
      });
    }

    const application = await Application.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Application deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

// @desc Get statistics for the logged-in user
// @route GET /api/applications/stats
export const getApplicationStats = async (req, res, next) => {
  try {
    const userFilter = { user: req.user.id };

    const [total, saved, applied, interviewing, offers, rejected] =
      await Promise.all([
        Application.countDocuments(userFilter),
        Application.countDocuments({ ...userFilter, status: "Saved" }),
        Application.countDocuments({ ...userFilter, status: "Applied" }),
        Application.countDocuments({
          ...userFilter,
          status: "Interviewing",
        }),
        Application.countDocuments({ ...userFilter, status: "Offer" }),
        Application.countDocuments({ ...userFilter, status: "Rejected" }),
      ]);

    const responses = interviewing + offers + rejected;

    const responseRate =
      applied + responses > 0
        ? Number(((responses / (applied + responses)) * 100).toFixed(1))
        : 0;

    res.status(200).json({
      success: true,
      data: {
        total,
        saved,
        applied,
        interviewing,
        offers,
        rejected,
        responses,
        responseRate,
      },
    });
  } catch (error) {
    next(error);
  }
};
