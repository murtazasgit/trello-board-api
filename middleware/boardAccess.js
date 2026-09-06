const Board = require("../models/Board");

// Loads the board named by :boardId and checks the logged-in user is
// either the owner or a listed collaborator. Attaches it as req.board
// so route handlers don't have to fetch it again.
async function requireBoardAccess(req, res, next) {
  try {
    const boardId = req.params.boardId || req.body.board;
    const board = await Board.findById(boardId);

    if (!board) {
      return res.status(404).json({ message: "Board not found" });
    }

    const userId = req.user._id.toString();
    const isOwner = board.owner.toString() === userId;
    const isCollaborator = board.collaborators
      .map((id) => id.toString())
      .includes(userId);

    if (!isOwner && !isCollaborator) {
      return res.status(403).json({ message: "You don't have access to this board" });
    }

    req.board = board;
    req.isBoardOwner = isOwner;
    next();
  } catch (err) {
    return res.status(400).json({ message: "Invalid board id" });
  }
}

module.exports = { requireBoardAccess };
