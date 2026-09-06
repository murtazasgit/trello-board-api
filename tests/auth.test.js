const request = require("supertest");
const app = require("../app");
const { createUserAndLogin } = require("./helpers");

describe("Auth", () => {
  test("signup creates a user and returns a token", async () => {
    const res = await request(app).post("/api/auth/signup").send({
      name: "Murtaza",
      email: "murtaza@test.com",
      password: "test1234",
    });

    expect(res.status).toBe(201);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.email).toBe("murtaza@test.com");
    expect(res.body.user.password).toBeUndefined(); // hash must never be returned
  });

  test("signup rejects a duplicate email", async () => {
    await createUserAndLogin({ email: "dupe@test.com" });

    const res = await request(app).post("/api/auth/signup").send({
      name: "Someone Else",
      email: "dupe@test.com",
      password: "anotherpass",
    });

    expect(res.status).toBe(409);
  });

  test("login succeeds with correct credentials", async () => {
    await createUserAndLogin({ email: "login@test.com", password: "correct-password" });

    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "login@test.com", password: "correct-password" });

    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
  });

  test("login fails with wrong password", async () => {
    await createUserAndLogin({ email: "wrongpass@test.com", password: "correct-password" });

    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "wrongpass@test.com", password: "wrong-password" });

    expect(res.status).toBe(401);
  });
});
