const mongoose = require("mongoose");

const cardSchema = new mongoose.Schema(
  {
    text: { type: String, required: true, trim: true },
    list: { type: mongoose.Schema.Types.ObjectId, ref: "List", required: true },
    board: { type: mongoose.Schema.Types.ObjectId, ref: "Board", required: true },
    position: { type: Number, default: 0 }, // order within its list
  },
  { timestamps: true }
);

module.exports = mongoose.model("Card", cardSchema);
