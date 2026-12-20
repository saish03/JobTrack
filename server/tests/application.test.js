
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import request from "supertest";
import { MongoMemoryServer } from "mongodb-memory-server";

import app from "../app.js";
import Application from "../models/Application.js";

let mongoServer;
let createdApplicationId;

before(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

after(async () => {
  await mongoose.disconnect();

  if (mongoServer) {
    await mongoServer.stop();
  }
});

// 1. CREATE APPLICATION
test("POST /api/applications should create an application", async () => {
  const response = await request(app)
    .post("/api/applications")
    .send({
      company: "Google",
      role: "Software Developer Intern",
      location: "Bangalore",
      jobType: "Internship",
      status: "Applied",
      notes: "Applied through company website",
    });

  assert.equal(response.status, 201);
  assert.equal(response.body.success, true);

  const application =
    response.body.data?.application || response.body.data;

  assert.equal(application.company, "Google");
  assert.equal(application.role, "Software Developer Intern");

  createdApplicationId = application._id;
  assert.ok(createdApplicationId);
});

// 2. GET ALL APPLICATIONS
test("GET /api/applications should return applications", async () => {
  const response = await request(app).get("/api/applications");

  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
  assert.ok(Array.isArray(response.body.data));
  assert.ok(response.body.data.length >= 1);
});

// 3. GET APPLICATION BY ID
test("GET /api/applications/:id should return one application", async () => {
  const response = await request(app).get(
    `/api/applications/${createdApplicationId}`
  );

  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);

  const application =
    response.body.data?.application || response.body.data;

  assert.equal(application._id, createdApplicationId);
  assert.equal(application.company, "Google");
});

// 4. UPDATE APPLICATION
test("PUT /api/applications/:id should update an application", async () => {
  const response = await request(app)
    .put(`/api/applications/${createdApplicationId}`)
    .send({
      company: "Google India",
      role: "Software Engineer Intern",
      status: "Interviewing",
    });

  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);

  const application =
    response.body.data?.application || response.body.data;

  assert.equal(application.company, "Google India");
  assert.equal(application.status, "Interviewing");
});

// 5. DELETE APPLICATION
test("DELETE /api/applications/:id should delete an application", async () => {
  const response = await request(app).delete(
    `/api/applications/${createdApplicationId}`
  );

  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);

  const deletedApplication = await Application.findById(
    createdApplicationId
  );

  assert.equal(deletedApplication, null);
});

// 6. REQUIRED FIELD VALIDATION
test("POST /api/applications should reject missing required fields", async () => {
  const response = await request(app)
    .post("/api/applications")
    .send({
      location: "Pune",
    });

  assert.equal(response.status, 400);
  assert.equal(response.body.success, false);
});

// 7. INVALID APPLICATION ID
test("GET /api/applications/:id should reject an invalid ID", async () => {
  const response = await request(app).get(
    "/api/applications/invalid-id"
  );

  assert.equal(response.status, 400);
  assert.equal(response.body.success, false);
});

// 8. APPLICATION NOT FOUND
test("GET /api/applications/:id should return 404 when application does not exist", async () => {
  const nonExistingId = new mongoose.Types.ObjectId();

  const response = await request(app).get(
    `/api/applications/${nonExistingId}`
  );

  assert.equal(response.status, 404);
  assert.equal(response.body.success, false);
});

// 9. INVALID STATUS
test("POST /api/applications should reject an invalid status", async () => {
  const response = await request(app)
    .post("/api/applications")
    .send({
      company: "Microsoft",
      role: "Developer Intern",
      status: "InvalidStatus",
    });

  assert.equal(response.status, 400);
  assert.equal(response.body.success, false);
});

// 10. INVALID PAGINATION PARAMETERS
test("GET /api/applications should handle invalid pagination parameters", async () => {
  const response = await request(app).get(
    "/api/applications?page=abc&limit=abc"
  );

  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);

  assert.equal(response.body.pagination.currentPage, 1);
  assert.equal(response.body.pagination.perPage, 10);
});

// 11. APPLICATION STATISTICS
test("GET /api/applications/stats should return correct statistics", async () => {
  await Application.insertMany([
    {
      company: "Company A",
      role: "Developer",
      status: "Saved",
    },
    {
      company: "Company B",
      role: "Developer",
      status: "Applied",
    },
    {
      company: "Company C",
      role: "Developer",
      status: "Interviewing",
    },
    {
      company: "Company D",
      role: "Developer",
      status: "Offer",
    },
    {
      company: "Company E",
      role: "Developer",
      status: "Rejected",
    },
  ]);

  const response = await request(app).get(
    "/api/applications/stats"
  );

  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);

  const stats = response.body.data;

  assert.equal(stats.total, 5);
  assert.equal(stats.saved, 1);
  assert.equal(stats.applied, 1);
  assert.equal(stats.interviewing, 1);
  assert.equal(stats.offers, 1);
  assert.equal(stats.rejected, 1);
  assert.equal(stats.responses, 3);
  assert.equal(stats.responseRate, 75);
});
