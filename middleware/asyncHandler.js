// Express 4 does not catch rejected promises thrown inside an async
// route handler — an unhandled one crashes the whole server (exactly
// what happened with the bad ObjectId above). Wrapping every handler
// in this function means any thrown/rejected error is instead passed
// to next(err), which routes it to the error handler in server.js.
function asyncHandler(fn) {
  return function wrapped(req, res, next) {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

module.exports = { asyncHandler };
