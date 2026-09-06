const express = require("express");
const { createList, updateList, deleteList } = require("../controllers/listController");
const { asyncHandler } = require("../middleware/asyncHandler");

// mergeParams lets this router read :boardId from the parent route.
const router = express.Router({ mergeParams: true });

router.post("/", asyncHandler(createList));
router.patch("/:listId", asyncHandler(updateList));
router.delete("/:listId", asyncHandler(deleteList));

module.exports = router;
