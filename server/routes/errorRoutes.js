const express = require("express");
const {
  createErrorEntry,
  listErrorEntries,
  getErrorEntry,
  updateErrorEntry,
  deleteErrorEntry,
  incrementSeenCount,
} = require("../controllers/errorController");

const router = express.Router();

function asyncHandler(handler) {
  return (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}

router.route("/")
  .post(asyncHandler(createErrorEntry))
  .get(asyncHandler(listErrorEntries));

router.patch("/:id/seen", asyncHandler(incrementSeenCount));
router.route("/:id")
  .get(asyncHandler(getErrorEntry))
  .put(asyncHandler(updateErrorEntry))
  .delete(asyncHandler(deleteErrorEntry));

module.exports = router;
