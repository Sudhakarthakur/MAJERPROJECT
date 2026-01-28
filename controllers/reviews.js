const Review = require("../models/review.js");
const Listing = require("../models/listing.js");

module.exports.reviewPost = async (req, res) => {
  let listingId = await Listing.findById(req.params.id);
  let newReview = new Review(req.body.review);
  newReview.author = res.locals.currentUser._id;
  await newReview.save();
  listingId.reviews.push(newReview);
  await listingId.save();

  req.flash("success", "Successfully new review created");
  return res.redirect(`/listings/${listingId._id}`);
};

module.exports.deleteReview = async (req, res) => {
  let {
    id,
    reviewId
  } = req.params;
  let listingID = await Listing.findByIdAndUpdate(id, {
    $pull: {
      reviews: reviewId
    },
  });

  let reviewDeleteid = await Review.findByIdAndDelete(reviewId);
  req.flash("success", "review deleted");
  return res.redirect(`/listings/${id}`);
};