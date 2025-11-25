const express = require("express");
const router = express.Router({ mergeParams: true });
const wrapAsync = require("../utils/wrapAsync.js");
const Listing = require("../models/listing");
const Review = require("../models/review.js");
const {
  validatereview,
  isLoggedIn,
  isReviewAuther,
} = require("../middleware.js");
const reviewsController = require("../controllers/reviews.js");

// review post route
router.post(
  "/",
  isLoggedIn,
  validatereview,
  wrapAsync(reviewsController.reviewPost)
);

router.delete(
  "/:reviewId",
  isLoggedIn,
  isReviewAuther,
  wrapAsync(reviewsController.deleteReview)
);

module.exports = router;
