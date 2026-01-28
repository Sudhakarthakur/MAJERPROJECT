const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const Listing = require("../models/listing");
const {
  isLoggedIn,
  isOwner,
  validateListing
} = require("../middleware.js");
const {
  populate
} = require("../models/user.js");
const listingsController = require("../controllers/listings.js");
const multer = require("multer");
const {
  storage
} = require("../cloudConfig.js");
const upload = multer({
  storage
});

router
  .route("/")
  .get(wrapAsync(listingsController.indexListings))
  .post(
    isLoggedIn,
    upload.single("listing[image]"),
    validateListing,
    wrapAsync(listingsController.createNewListing)
  );

router.get("/new", isLoggedIn, listingsController.newListingForm);

router
  .route("/:id")
  .get(wrapAsync(listingsController.showListing))
  .put(
    isLoggedIn,
    isOwner,
    upload.single("listing[image]"),
    validateListing,
    wrapAsync(listingsController.updateListing)
  )
  .delete(isLoggedIn, isOwner, wrapAsync(listingsController.deleteListing));

// edit listing
router.get(
  "/:id/edit",
  isLoggedIn,
  isOwner,
  validateListing,
  wrapAsync(listingsController.editListingForm)
);

module.exports = router;