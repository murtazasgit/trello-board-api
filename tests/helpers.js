const request = require("supertest");
const app = require("../app");

async function createUserAndLogin(overrides = {}) {
  const user = {
    name: "Test User",
    email: "test@example.com",
    password: "password123",
    ...overrides,
  };

  const res = await request(app).post("/api/auth/signup").send(user);
  return { token: res.body.token, user: res.body.user, response: res };
}

module.exports = { createUserAndLogin };
