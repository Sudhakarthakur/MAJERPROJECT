// if (process.env.NODE_ENV != "production") {
//   require("dotenv").config();
// }
// require('dotenv').config

console.log("🔥 APP.JS FILE RUNNING 🔥");
require("dotenv").config();
console.log("ENV VALUE:", process.env.ATLUS_DB);

const express = require("express");
const mongoose = require("mongoose");
const app = express();
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const session = require("express-session");
const MongoStore = require("connect-mongo");
const flash = require("connect-flash");
const ExpressError = require("./utils/ExpressError.js");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user.js");

const listingRouter = require("./routes/listing.js");
const reviewRouter = require("./routes/review.js");
const userRouter = require("./routes/user.js");
const {
  env
} = require("process");

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({
  extended: true
}));
app.use(methodOverride("_method"));
app.engine("ejs", ejsMate);
app.use(express.static(path.join(__dirname, "./public")));

const dburl = process.env.ATLUS_DB;
console.log(dburl)
main()
  .then(() => {
    console.log("MongoDB connected");
    console.log(dburl);
  })
  .catch((err) => {
    console.log("MongoDB connection error : ", err);
  });

async function main() {
  await mongoose.connect(dburl, {
    serverSelectionTimeoutMS: 5000
  });
  console.log("mongo connectd")
}

// mongo session not work
// const store = MongoStore.create({
//   mongoUrl: dburl,
//   crypto: {
//     secret:process.env.SECRET,
//   },
//   touchAfter: 24 * 3600,
// });

// store.on("error", (err) => {
//   console.log("ERROR ON MONGO SESSION", err);
// });

const sessionOptions = {
  secret: process.env.SECRET,
  resave: false,
  saveUninitialized: true,
  cookie: {
    expires: Date.now() + 7 * 24 * 60 * 60 * 1000,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    httpOnly: true,
  },
};

app.use(session(sessionOptions));
app.use(flash());

// passport config
app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

//flash succes middleware
// res.locals when user if ejs templets not accepte req.user , than change in local formate res.locals.currentuser it work properle
app.use((req, res, next) => {
  res.locals.success = req.flash("success");
  res.locals.error = req.flash("error");
  res.locals.currentUser = req.user;
  next();
});

app.use("/listings", listingRouter);
app.use("/listings/:id/reviews", reviewRouter);
app.use("/", userRouter);

// app.get("/testListing", async (req, res) => {
//   let simpleListing = new Listing({
//     title: "My New house",
//     description: "in mountain range",
//     price: 4000,
//     location: "kathmandu",
//     country: "nepal",
//   });
//   await simpleListing.save();
//   console.log("sample was saved");
//   res.send("simple data saved");
// });

// if user give weong rouaght
app.all(/.*/, (req, res, next) => {
  next(new ExpressError(404, "Page not found"));
});

app.use((err, req, res, next) => {
  let {
    statusCode = 500, message = "something went wrong"
  } = err;
  res.status(statusCode).render("error.ejs", {
    message
  });
});

app.listen(8081, () => {
  console.log("Server is listing on port no 8081");
});