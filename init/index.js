const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing = require("../models/listing.js");

const db_url = "mongodb://127.0.0.1:27017/wanderlust";
main()
  .then(() => {
    console.log("MongoDB connected");
  })
  .catch((err) => {
    console.log("MongoDB connection error : ", err);
  });

async function main() {
  await mongoose.connect(db_url);
}

const initdata = async () => {
  await Listing.deleteMany({});
  initData.data = initData.data.map((obj) => ({
    ...obj,
    owner: "691d848a087c5e6a916b2017",
  }));
  await Listing.insertMany(initData.data);
  console.log(initData.data);
};

initdata();
