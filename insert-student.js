const mongoose = require("mongoose");
const Student = require("./models/students.model");

mongoose.connect("mongodb://127.0.0.1/student-crud").then(async () => {
  console.log("DB Connected");
  const dummy = await Student.create({
    first_name: "John",
    last_name: "Doe",
    email: "john.doe@example.com",
    phone: "1234567890",
    gender: "male",
    profile_pic: "uploads/john.jpg",
  });
  console.log("Inserted:", dummy);
  mongoose.disconnect();
});
