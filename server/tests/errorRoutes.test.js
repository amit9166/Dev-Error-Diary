const mongoose = require("mongoose");
const request = require("supertest");
const app = require("../app");
const ErrorEntry = require("../models/ErrorEntry");

const testUri =
  process.env.MONGODB_TEST_URI ||
  "mongodb://127.0.0.1:27017/dev_error_diary_test";

function getDatabaseName(uri) {
  const parsedUri = new URL(uri);
  return decodeURIComponent(parsedUri.pathname.replace(/^\/+/, ""));
}

function assertTestUri(uri) {
  const parsedUri = new URL(uri);
  const hostname = parsedUri.hostname.replace(/^\[|\]$/g, "").toLowerCase();
  const isLoopback = hostname === "127.0.0.1" || hostname === "localhost" || hostname === "::1";
  const databaseName = getDatabaseName(uri);

  if (!isLoopback || databaseName !== "dev_error_diary_test") {
    throw new Error(
      "Tests require a loopback MongoDB host and the dev_error_diary_test database",
    );
  }
}

function assertTestDatabase() {
  const databaseName = mongoose.connection.db?.databaseName;
  if (databaseName !== "dev_error_diary_test") {
    throw new Error(
      `Refusing test cleanup: connected database "${databaseName || "unknown"}" is not dev_error_diary_test`,
    );
  }
}

assertTestUri(testUri);

const validEntry = {
  title: "Mongo connection timeout",
  errorMessage: "Server selection timed out",
  cause: "The database host was unavailable",
  solution: "Restore network access and retry",
  tags: ["database", "network"],
};

describe("error entry API", () => {
  beforeAll(async () => {
    await mongoose.connect(testUri);
    assertTestDatabase();
  });

  beforeEach(async () => {
    assertTestDatabase();
    await ErrorEntry.deleteMany({});
  });

  afterAll(async () => {
    try {
      if (mongoose.connection.readyState === 1) {
        assertTestDatabase();
        await ErrorEntry.deleteMany({});
      }
    } finally {
      await mongoose.disconnect();
    }
  });

  test("creates an entry and applies schema defaults", async () => {
    const response = await request(app)
      .post("/api/errors")
      .send({ ...validEntry, seenCount: 45 });

    expect(response.status).toBe(201);
    expect(response.body.title).toBe(validEntry.title);
    expect(response.body.tags).toEqual(validEntry.tags);
    expect(response.body.seenCount).toBe(1);
    expect(response.body.createdAt).toBeDefined();
    expect(response.body.updatedAt).toBeDefined();
  });

  test("returns 400 when required fields are missing", async () => {
    const response = await request(app)
      .post("/api/errors")
      .send({ title: "Incomplete entry" });

    expect(response.status).toBe(400);
    expect(response.body.status).toBe("error");
  });

  test("lists entries and filters by title or error message", async () => {
    await ErrorEntry.create(validEntry);
    await ErrorEntry.create({
      ...validEntry,
      title: "Frontend rendering",
      errorMessage: "Cannot read property",
      tags: ["react"],
    });

    const listResponse = await request(app).get("/api/errors");
    const searchResponse = await request(app).get("/api/errors?search=selection%20timed");

    expect(listResponse.status).toBe(200);
    expect(listResponse.body).toHaveLength(2);
    expect(searchResponse.status).toBe(200);
    expect(searchResponse.body).toHaveLength(1);
    expect(searchResponse.body[0].title).toBe("Mongo connection timeout");
  });

  test("treats regex metacharacters in search as literal text", async () => {
    await ErrorEntry.create({ ...validEntry, title: "Literal .* token" });
    await ErrorEntry.create({ ...validEntry, title: "Literal wildcard token" });

    const response = await request(app).get("/api/errors?search=.*");

    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(1);
    expect(response.body[0].title).toBe("Literal .* token");
  });

  test("filters entries by exact tag", async () => {
    await ErrorEntry.create(validEntry);
    await ErrorEntry.create({ ...validEntry, title: "React issue", tags: ["react"] });

    const response = await request(app).get("/api/errors?tag=database");

    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(1);
    expect(response.body[0].tags).toContain("database");
  });

  test("gets one entry and returns 404 for a missing entry", async () => {
    const entry = await ErrorEntry.create(validEntry);
    const response = await request(app).get(`/api/errors/${entry.id}`);

    expect(response.status).toBe(200);
    expect(response.body._id).toBe(entry.id);

    const missingResponse = await request(app).get(
      `/api/errors/${new mongoose.Types.ObjectId()}`,
    );
    expect(missingResponse.status).toBe(404);
  });

  test("updates an entry and returns the updated document", async () => {
    const entry = await ErrorEntry.create(validEntry);
    const response = await request(app)
      .put(`/api/errors/${entry.id}`)
      .send({ title: "Updated timeout", seenCount: 90 });

    expect(response.status).toBe(200);
    expect(response.body.title).toBe("Updated timeout");
    expect(response.body.errorMessage).toBe(validEntry.errorMessage);
    expect(response.body.seenCount).toBe(1);
  });

  test("rejects a whitespace-only required field on update", async () => {
    const entry = await ErrorEntry.create(validEntry);
    const response = await request(app)
      .put(`/api/errors/${entry.id}`)
      .send({ solution: "   " });

    expect(response.status).toBe(400);
  });

  test("increments seenCount and returns the updated document", async () => {
    const entry = await ErrorEntry.create(validEntry);
    const response = await request(app).patch(`/api/errors/${entry.id}/seen`);

    expect(response.status).toBe(200);
    expect(response.body.seenCount).toBe(2);
  });

  test("deletes an entry and returns 404 when it is fetched again", async () => {
    const entry = await ErrorEntry.create(validEntry);
    const response = await request(app).delete(`/api/errors/${entry.id}`);

    expect(response.status).toBe(200);
    const missingResponse = await request(app).get(`/api/errors/${entry.id}`);
    expect(missingResponse.status).toBe(404);
  });

  test("returns 400 for an invalid ID", async () => {
    const response = await request(app).get("/api/errors/not-an-object-id");

    expect(response.status).toBe(400);
  });

  test("returns 400 for malformed JSON", async () => {
    const response = await request(app)
      .post("/api/errors")
      .set("Content-Type", "application/json")
      .send('{"title":');

    expect(response.status).toBe(400);
    expect(response.body.status).toBe("error");
  });
});
