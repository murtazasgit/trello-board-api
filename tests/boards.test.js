const request = require("supertest");
const app = require("../app");
const { createUserAndLogin } = require("./helpers");

describe("Boards", () => {
  test("cannot create a board without a token", async () => {
    const res = await request(app).post("/api/boards").send({ title: "No auth board" });
    expect(res.status).toBe(401);
  });

  test("creates a board when authenticated", async () => {
    const { token } = await createUserAndLogin();

    const res = await request(app)
      .post("/api/boards")
      .set("Authorization", `Bearer ${token}`)
      .send({ title: "My Board" });

    expect(res.status).toBe(201);
    expect(res.body.board.title).toBe("My Board");
  });

  test("a user who is not owner or collaborator gets 403 on someone else's board", async () => {
    const owner = await createUserAndLogin({ email: "owner@test.com" });
    const boardRes = await request(app)
      .post("/api/boards")
      .set("Authorization", `Bearer ${owner.token}`)
      .send({ title: "Owner's board" });
    const boardId = boardRes.body.board._id;

    const stranger = await createUserAndLogin({ email: "stranger@test.com" });
    const res = await request(app)
      .get(`/api/boards/${boardId}`)
      .set("Authorization", `Bearer ${stranger.token}`);

    expect(res.status).toBe(403);
  });

  test("only the owner can rename a board", async () => {
    const owner = await createUserAndLogin({ email: "owner2@test.com" });
    const boardRes = await request(app)
      .post("/api/boards")
      .set("Authorization", `Bearer ${owner.token}`)
      .send({ title: "Original title" });
    const boardId = boardRes.body.board._id;

    const res = await request(app)
      .patch(`/api/boards/${boardId}`)
      .set("Authorization", `Bearer ${owner.token}`)
      .send({ title: "Renamed" });

    expect(res.status).toBe(200);
    expect(res.body.board.title).toBe("Renamed");
  });
});
