const express = require("express");
const {
  createCard,
  updateCard,
  deleteCard,
  moveCard,
} = require("../controllers/cardController");
const { asyncHandler } = require("../middleware/asyncHandler");

const router = express.Router({ mergeParams: true });

router.post("/", asyncHandler(createCard));
router.patch("/:cardId", asyncHandler(updateCard));
router.delete("/:cardId", asyncHandler(deleteCard));
router.patch("/:cardId/move", asyncHandler(moveCard)); // moves a card to a different list

module.exports = router;
