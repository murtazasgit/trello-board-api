const express = require("express");
const {
  createBoard,
  getMyBoards,
  getBoard,
  updateBoard,
  deleteBoard,
  addCollaborator,
} = require("../controllers/boardController");
const { requireAuth } = require("../middleware/auth");
const { requireBoardAccess } = require("../middleware/boardAccess");
const { asyncHandler } = require("../middleware/asyncHandler");
const listRoutes = require("./listRoutes");
const cardRoutes = require("./cardRoutes");

const router = express.Router();

// Every board route requires a logged-in user.
router.use(requireAuth);

router.post("/", asyncHandler(createBoard));
router.get("/", asyncHandler(getMyBoards));

// Everything below this line also requires owner/collaborator access
// to the specific :boardId in the URL.
router.use("/:boardId", asyncHandler(requireBoardAccess));

router.get("/:boardId", asyncHandler(getBoard));
router.patch("/:boardId", asyncHandler(updateBoard));
router.delete("/:boardId", asyncHandler(deleteBoard));
router.post("/:boardId/collaborators", asyncHandler(addCollaborator));

router.use("/:boardId/lists", listRoutes);
router.use("/:boardId/cards", cardRoutes);

module.exports = router;
