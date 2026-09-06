const Card = require("../models/Card");
const List = require("../models/List");

async function createCard(req, res) {
  const { text, listId, position } = req.body;
  if (!text || !listId) {
    return res.status(400).json({ message: "text and listId are required" });
  }

  const list = await List.findOne({ _id: listId, board: req.board._id });
  if (!list) return res.status(404).json({ message: "List not found on this board" });

  const card = await Card.create({
    text,
    list: listId,
    board: req.board._id,
    position: position ?? 0,
  });
  res.status(201).json({ card });
}

async function updateCard(req, res) {
  const card = await Card.findOne({ _id: req.params.cardId, board: req.board._id });
  if (!card) return res.status(404).json({ message: "Card not found" });

  card.text = req.body.text ?? card.text;
  await card.save();
  res.json({ card });
}

async function deleteCard(req, res) {
  const card = await Card.findOne({ _id: req.params.cardId, board: req.board._id });
  if (!card) return res.status(404).json({ message: "Card not found" });

  await card.deleteOne();
  res.json({ message: "Card deleted" });
}

// This is the endpoint the resume bullet refers to: "moving cards between
// lists to reflect task progress" — a distinct action from a plain update,
// since it changes which list owns the card (and its position in the new list).
async function moveCard(req, res) {
  const { cardId } = req.params;
  const { toListId, position } = req.body;

  if (!toListId) return res.status(400).json({ message: "toListId is required" });

  const targetList = await List.findOne({ _id: toListId, board: req.board._id });
  if (!targetList) {
    return res.status(404).json({ message: "Target list not found on this board" });
  }

  const card = await Card.findOne({ _id: cardId, board: req.board._id });
  if (!card) return res.status(404).json({ message: "Card not found" });

  card.list = toListId;
  card.position = position ?? 0;
  await card.save();

  res.json({ card });
}

module.exports = { createCard, updateCard, deleteCard, moveCard };
