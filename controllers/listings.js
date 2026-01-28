const Listing = require("../models/listing");

module.exports.indexListings = async (req, res) => {
  const allListing = await Listing.find({});
  res.render("listings/index.ejs", {
    allListing
  });
};

module.exports.newListingForm = (req, res) => {
  res.render("listings/new.ejs");
};

module.exports.showListing = async (req, res) => {
  const {
    id
  } = req.params;
  const listing = await Listing.findById(id)
    .populate({
      path: "reviews",
      populate: {
        path: "author"
      }
    })
    .populate("owner");
  if (!listing) {
    req.flash("error", "Listing you are looking for does not exist");
    return res.redirect("/listings");
  }
  res.render("listings/show.ejs", {
    listing
  });
};

module.exports.editListingForm = async (req, res) => {
  let {
    id
  } = req.params;
  let listing = await Listing.findById(id);
  if (!listing) {
    req.flash("error", "Listing you are looking for does not exist");
    return res.redirect("/listings");
  }
  let origninalImageUrl = listing.image.url;
  origninalImageUrl = origninalImageUrl.replace(
    "/upload",
    "/upload/h_300,w_250"
  );
  // console.log(listing);
  res.render("listings/edit.ejs", {
    listing,
    origninalImageUrl
  });
};

module.exports.updateListing = async (req, res) => {
  // let editListing = req.body.listing;  // it's just a dry run code
  let {
    id
  } = req.params;
  // const editListing = new Listing(req.body.listing);
  let listing = await Listing.findByIdAndUpdate(id, {
    ...req.body.listing
  });

  // image update
  if (typeof req.file !== "undefined") {
    let url = req.file.path;
    let filename = req.file.filename;
    listing.image = {
      url,
      filename
    };
    await listing.save();
  }

  // await editListing.save();
  req.flash("success", "listing Update");
  res.redirect(`/listings`);
};

module.exports.deleteListing = async (req, res) => {
  let {
    id
  } = req.params;
  let deleteListing = await Listing.findByIdAndDelete(id);
  req.flash("success", "Successfully new listing deleted!");
  res.redirect(`/listings`);
};

module.exports.createNewListing = async (req, res, next) => {
  let url = req.file.path;
  let filename = req.file.filename;
  // let {title ,description , image, location , country} = req.body;    // this is collaect data from body  and this is first methode to get data
  // let listing = req.body.listing;   // this is secand methode to get data
  const newLisiting = new Listing(req.body.listing);
  newLisiting.owner = req.user._id;
  newLisiting.image = {
    url,
    filename
  };
  console.log(newLisiting);
  await newLisiting.save();
  req.flash("success", "Successfully new listing created");
  res.redirect("/listings");
};