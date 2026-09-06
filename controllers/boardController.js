const Board = require("../models/Board");
const List = require("../models/List");
const Card = require("../models/Card");

async function createBoard(req, res) {
  try {
    const { title } = req.body;
    if (!title) return res.status(400).json({ message: "title is required" });

    const board = await Board.create({ title, owner: req.user._id });
    res.status(201).json({ board });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

// Boards the user owns OR collaborates on.
async function getMyBoards(req, res) {
  const boards = await Board.find({
    $or: [{ owner: req.user._id }, { collaborators: req.user._id }],
  }).sort({ createdAt: -1 });
  res.json({ boards });
}

// req.board is already loaded + access-checked by requireBoardAccess.
async function getBoard(req, res) {
  const lists = await List.find({ board: req.board._id }).sort({ position: 1 });
  const cards = await Card.find({ board: req.board._id }).sort({ position: 1 });

  // Nest cards under their list so the frontend gets one tree, not three flat arrays.
  const listsWithCards = lists.map((list) => ({
    ...list.toObject(),
    cards: cards.filter((card) => card.list.toString() === list._id.toString()),
  }));

  res.json({ board: req.board, lists: listsWithCards });
}

async function updateBoard(req, res) {
  if (!req.isBoardOwner) {
    return res.status(403).json({ message: "Only the owner can rename this board" });
  }
  req.board.title = req.body.title ?? req.board.title;
  await req.board.save();
  res.json({ board: req.board });
}

async function deleteBoard(req, res) {
  if (!req.isBoardOwner) {
    return res.status(403).json({ message: "Only the owner can delete this board" });
  }
  await Card.deleteMany({ board: req.board._id });
  await List.deleteMany({ board: req.board._id });
  await req.board.deleteOne();
  res.json({ message: "Board deleted" });
}

async function addCollaborator(req, res) {
  if (!req.isBoardOwner) {
    return res.status(403).json({ message: "Only the owner can add collaborators" });
  }
  const { userId } = req.body;
  if (!req.board.collaborators.map(String).includes(userId)) {
    req.board.collaborators.push(userId);
    await req.board.save();
  }
  res.json({ board: req.board });
}

module.exports = {
  createBoard,
  getMyBoards,
  getBoard,
  updateBoard,
  deleteBoard,
  addCollaborator,
};
