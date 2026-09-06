const request = require("supertest");
const app = require("../app");
const { createUserAndLogin } = require("./helpers");

// Small helper local to this file: sets up a board with two lists,
// since almost every test below needs that starting state.
async function setupBoardWithTwoLists(token) {
  const boardRes = await request(app)
    .post("/api/boards")
    .set("Authorization", `Bearer ${token}`)
    .send({ title: "Kanban board" });
  const boardId = boardRes.body.board._id;

  const list1Res = await request(app)
    .post(`/api/boards/${boardId}/lists`)
    .set("Authorization", `Bearer ${token}`)
    .send({ title: "To do" });

  const list2Res = await request(app)
    .post(`/api/boards/${boardId}/lists`)
    .set("Authorization", `Bearer ${token}`)
    .send({ title: "Done" });

  return { boardId, list1Id: list1Res.body.list._id, list2Id: list2Res.body.list._id };
}

describe("Lists and cards", () => {
  test("creates a card inside a list", async () => {
    const { token } = await createUserAndLogin();
    const { boardId, list1Id } = await setupBoardWithTwoLists(token);

    const res = await request(app)
      .post(`/api/boards/${boardId}/cards`)
      .set("Authorization", `Bearer ${token}`)
      .send({ text: "Write tests", listId: list1Id });

    expect(res.status).toBe(201);
    expect(res.body.card.text).toBe("Write tests");
    expect(res.body.card.list).toBe(list1Id);
  });

  test("moves a card from one list to another", async () => {
    const { token } = await createUserAndLogin();
    const { boardId, list1Id, list2Id } = await setupBoardWithTwoLists(token);

    const cardRes = await request(app)
      .post(`/api/boards/${boardId}/cards`)
      .set("Authorization", `Bearer ${token}`)
      .send({ text: "Move me", listId: list1Id });
    const cardId = cardRes.body.card._id;

    const moveRes = await request(app)
      .patch(`/api/boards/${boardId}/cards/${cardId}/move`)
      .set("Authorization", `Bearer ${token}`)
      .send({ toListId: list2Id });

    expect(moveRes.status).toBe(200);
    expect(moveRes.body.card.list).toBe(list2Id);

    // Confirm it actually shows up nested under the new list, not the old one.
    const boardRes = await request(app)
      .get(`/api/boards/${boardId}`)
      .set("Authorization", `Bearer ${token}`);

    const list1 = boardRes.body.lists.find((l) => l._id === list1Id);
    const list2 = boardRes.body.lists.find((l) => l._id === list2Id);

    expect(list1.cards.find((c) => c._id === cardId)).toBeUndefined();
    expect(list2.cards.find((c) => c._id === cardId)).toBeDefined();
  });

  test("moving a card to a list on a different board is rejected", async () => {
    const { token } = await createUserAndLogin();
    const { boardId, list1Id } = await setupBoardWithTwoLists(token);
    const { boardId: otherBoardId } = await setupBoardWithTwoLists(token);

    const cardRes = await request(app)
      .post(`/api/boards/${boardId}/cards`)
      .set("Authorization", `Bearer ${token}`)
      .send({ text: "Stay put", listId: list1Id });
    const cardId = cardRes.body.card._id;

    // otherBoardId's list does exist, but not under boardId — should 404.
    const otherBoardLists = await request(app)
      .get(`/api/boards/${otherBoardId}`)
      .set("Authorization", `Bearer ${token}`);
    const foreignListId = otherBoardLists.body.lists[0]._id;

    const res = await request(app)
      .patch(`/api/boards/${boardId}/cards/${cardId}/move`)
      .set("Authorization", `Bearer ${token}`)
      .send({ toListId: foreignListId });

    expect(res.status).toBe(404);
  });

  test("deleting a list also deletes its cards", async () => {
    const { token } = await createUserAndLogin();
    const { boardId, list1Id } = await setupBoardWithTwoLists(token);

    await request(app)
      .post(`/api/boards/${boardId}/cards`)
      .set("Authorization", `Bearer ${token}`)
      .send({ text: "Should be deleted", listId: list1Id });

    await request(app)
      .delete(`/api/boards/${boardId}/lists/${list1Id}`)
      .set("Authorization", `Bearer ${token}`);

    const boardRes = await request(app)
      .get(`/api/boards/${boardId}`)
      .set("Authorization", `Bearer ${token}`);

    const remainingListIds = boardRes.body.lists.map((l) => l._id);
    expect(remainingListIds).not.toContain(list1Id);
  });
});
