
import { test } from "node:test";
import assert from "node:assert";
import request from "supertest";

import app from "../app.js";

test("GET /api/health should return API health status", async () => {
  const response = await request(app).get("/api/health");

  assert.strictEqual(response.status, 200);
  assert.strictEqual(response.body.success, true);
  assert.strictEqual(
    response.body.message,
    "JobTrack API is running successfully!"
  );
  assert.ok(["Connected", "Disconnected"].includes(response.body.database));
  assert.ok(response.body.timestamp);
});

test("GET / should return welcome message", async () => {
  const response = await request(app).get("/");

  assert.strictEqual(response.status, 200);
  assert.strictEqual(response.text, "Welcome to JobTrack API");
});
