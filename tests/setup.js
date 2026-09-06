const mongoose = require("mongoose");

// Uses your existing local MongoDB (the one you already have running as a
// Windows service) but with its own database name, so tests never touch
// or wipe your real "trello-board-api" data.
const TEST_URI =
  process.env.MONGO_TEST_URI || "mongodb://127.0.0.1:27017/trello-board-api-test";

beforeAll(async () => {
  process.env.JWT_SECRET = "test-secret";
  process.env.JWT_EXPIRES_IN = "1h";

  await mongoose.connect(TEST_URI);
});

// Clears all collections between tests so one test's data never leaks
// into the next.
afterEach(async () => {
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    await collections[key].deleteMany({});
  }
});

afterAll(async () => {
  // Drop the whole test database, then close the connection.
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});
