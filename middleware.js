const Listing = require("./models/listing");
const Review = require("./models/review");
const {
  listingSchema,
  reviewSchema
} = require("./schema");
const ExpressError = require("./utils/ExpressError");

module.exports.isLoggedIn = (req, res, next) => {
  if (!req.isAuthenticated()) {
    req.session.redirectUrl = req.originalUrl;
    req.flash("error", "you must be signUp first!");
    return res.redirect("/login");
  }
  next();
};

module.exports.saveRedirectUrl = (req, res, next) => {
  if (req.session.redirectUrl) {
    res.locals.redirectUrl = req.session.redirectUrl;
  }
  next();
};

module.exports.isOwner = async (req, res, next) => {
  const {
    id
  } = req.params;
  const listing = await Listing.findById(id);
  if (!listing.owner.equals(res.locals.currentUser._id)) {
    req.flash("error", "You don't have permission to do this");
    return res.redirect(`/listings/${id}`);
  }
  next();
};

// module.exports.isReviewAuther = async (req, res, next) => {
//   const { id, reviewID } = req.params;
//   const review = await Review.findById(reviewID);
//   if (!review.author.equals(res.locals.currentUser._id)) {
//     req.flash("error", "You don't have permission to do this");
//     return res.redirect(`/listings/${id}`);
//   }
//   next();
// };

module.exports.isReviewAuther = async (req, res, next) => {
  const {
    id,
    reviewId
  } = req.params; // note: reviewId
  const review = await Review.findById(reviewId); // find by reviewId

  if (!review) {
    req.flash("error", "Review not found");
    return res.redirect(`/listings/${id}`);
  }

  const userId = res.locals.currentUser ?._id || req.user ?._id;
  if (!userId || String(review.author) !== String(userId)) {
    req.flash("error", "You don't have permission to do this");
    return res.redirect(`/listings/${id}`);
  }

  next();
};

// listing schema validation middleware
module.exports.validateListing = (req, res, next) => {
  let {
    error
  } = listingSchema.validate(req.body);
  if (error) {
    let errMsg = error.details.map((el) => el.message).join(",");
    throw new ExpressError(400, errMsg);
  } else {
    next();
  }
};

// revies schema validation middleware
module.exports.validatereview = (req, res, next) => {
  let {
    error
  } = reviewSchema.validate(req.body);
  if (error) {
    let errMsg = error.details.map((el) => el.message).join(",");
    throw new ExpressError(400, errMsg);
  } else {
    next();
  }
};