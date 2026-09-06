const express = require("express");
const cors = require("cors");
const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./config/swagger");
const authRoutes = require("./routes/authRoutes");
const boardRoutes = require("./routes/boardRoutes");

const app = express();

app.use(cors());
app.use(express.json());

// Interactive API docs — try requests directly from the browser, including
// the "Authorize" button for pasting in a Bearer token.
app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.get("/api/health", (req, res) => res.json({ status: "ok" }));

app.use("/api/auth", authRoutes);
app.use("/api/boards", boardRoutes);

// Catch-all error handler so an unexpected thrown error returns JSON,
// not an HTML stack trace or a server crash.
app.use((err, req, res, next) => {
  if (err.name === "CastError") {
    // e.g. a route param or body field wasn't a valid MongoDB ObjectId
    return res.status(400).json({ message: `Invalid ${err.path}: ${err.value}` });
  }
  console.error(err);
  res.status(500).json({ message: "Something went wrong" });
});

module.exports = app;
