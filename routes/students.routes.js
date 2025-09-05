const express = require("express");
const Student = require("../models/students.model.js");
const router = express.Router();
const multer = require("multer"); // storage | limit | filefilter
const path = require("path");
const { error } = require("console");
const fs = require("fs");

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "./uploads");
  },
  filename: (req, file, cb) => {
    const newFileName = Date.now() + path.extname(file.originalname);
    cb(null, newFileName);
  },
});

const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith("image/")) {
    cb(null, true);
  } else {
    cb(new error("only images are allowed!"), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: 1024 * 1024 * 5 },
});

// routes ----------

// all student
router.get("/", async (req, res) => {
  try {
    const students = await Student.find();
    res.json(students);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// single student
router.get("/:id", async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ message: "student not found" });
    res.json(student);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// add new student
router.post("/", upload.single("profile_pic"), async (req, res) => {
  try {
    // const newStudent = await Student.create(req.body);
    const student = new Student(req.body);
    if (req.file) {
      student.profile_pic = req.file.filename;
    }
    const newStudent = await student.save();
    res.status(201).json(newStudent);
    // 201: new record added  && 400 : bad request
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Update student
router.put("/:id", upload.single("profile_pic"), async (req, res) => {
  try {
    const existingStudent = await Student.findById(req.params.id);

    if (!existingStudent) {
      // Delete uploaded file if student not found
      if (req.file && req.file.filename) {
        const filePath = path.join("./uploads", req.file.filename);
        fs.unlink(filePath, (err) => {
          if (err) console.log(`Failed to delete image: ${err}`);
        });
      }
      return res.status(404).json({ message: "student not found" });
    }

    // server s file del to update & agar new req me file h to
    if (req.file) {
      // deleting old file from server
      if (existingStudent.profile_pic) {
        const oldImagePAth = path.join(
          "./uploads",
          existingStudent.profile_pic
        ); // pic k pura path a jyga
        fs.unlink(oldImagePAth, (err) => {
          if (err) console.log(`failed to delete: ${err}`);
        });
      }

      req.body.profile_pic = req.file.filename;
    }

    const updateStuddent = await Student.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true } //new updated record return ho
    );
    if (!updateStuddent) {
      return res.status(404).json({ message: "student not found" });
    }
    res.json(updateStuddent);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// delete student
router.delete("/:id", async (req, res) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id); //mongo s file del
    if (!student) return res.status(404).json({ message: "student not found" });

    // to delete the file from server
    if (student.profile_pic) {
      const filePath = path.join("./uploads", student.profile_pic); // pic k pura path a jyga
      fs.unlink(filePath, (err) => {
        if (err) console.log(`failed to delete: ${err}`);
      });
    }

    res.json({ message: "student Deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
