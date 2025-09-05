const { configDotenv } = require("dotenv");
const express = require("express");
const { default: mongoose } = require("mongoose");

configDotenv();

const connectDB = () => {
  mongoose
    .connect(process.env.MONGO_URL)
    .then(() => console.log("connected to mongo db"))
    .catch((err) => console.log(err));
};

module.exports = connectDB;
