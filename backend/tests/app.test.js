const request = require("supertest");
const app = require("../app");

describe("PulseWorks AI Backend API Tests", () => {
  test("GET / should return welcome message", async () => {
    const response = await request(app).get("/");

    expect(response.statusCode).toBe(200);
    expect(response.text).toBe("Welcome to PulseWorks AI Backend!");
  });

  test("GET /api/health should return HTTP 200", async () => {
    const response = await request(app).get("/api/health");

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
  });

  test("Invalid API route should return HTTP 404", async () => {
    const response = await request(app).get("/api/invalid-route");

    expect(response.statusCode).toBe(404);
    expect(response.body.success).toBe(false);
  });
});