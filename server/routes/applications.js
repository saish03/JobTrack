
import express from "express";

import {
  getApplications,
  getApplicationById,
  createApplication,
  updateApplication,
  deleteApplication,
  getApplicationStats,
} from "../controllers/applicationController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// ==========================================
// AUTHENTICATION PROTECTION
// ==========================================

// All application routes require authentication
router.use(protect);

// ==========================================
// APPLICATION STATISTICS
// ==========================================

router.get("/stats", getApplicationStats);

// ==========================================
// APPLICATION CRUD ROUTES
// ==========================================

// Get all applications
router.get("/", getApplications);

// Create a new application
router.post("/", createApplication);

// Get a single application
router.get("/:id", getApplicationById);

// Update an application
router.put("/:id", updateApplication);

// Delete an application
router.delete("/:id", deleteApplication);

export default router;
