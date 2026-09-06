const List = require("../models/List");
const Card = require("../models/Card");

async function createList(req, res) {
  const { title, position } = req.body;
  if (!title) return res.status(400).json({ message: "title is required" });

  const list = await List.create({ title, board: req.board._id, position: position ?? 0 });
  res.status(201).json({ list });
}

async function updateList(req, res) {
  const list = await List.findOne({ _id: req.params.listId, board: req.board._id });
  if (!list) return res.status(404).json({ message: "List not found" });

  list.title = req.body.title ?? list.title;
  list.position = req.body.position ?? list.position;
  await list.save();
  res.json({ list });
}

async function deleteList(req, res) {
  const list = await List.findOne({ _id: req.params.listId, board: req.board._id });
  if (!list) return res.status(404).json({ message: "List not found" });

  await Card.deleteMany({ list: list._id });
  await list.deleteOne();
  res.json({ message: "List deleted" });
}

module.exports = { createList, updateList, deleteList };
