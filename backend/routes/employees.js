const express = require("express");
const { body } = require("express-validator");
const Employee = require("../models/Employee");
const Attendance = require("../models/Attendance");
const validate = require("../middleware/validate");

const router = express.Router();

const employeeValidation = [
  body("employeeId").trim().notEmpty().withMessage("Employee ID is required"),
  body("name").trim().notEmpty().withMessage("Name is required"),
  body("email").isEmail().withMessage("Valid email is required"),
  body("department").trim().notEmpty().withMessage("Department is required"),
];

router.get("/", async (req, res, next) => {
  try {
    const employees = await Employee.find().sort({ createdAt: -1 });
    res.json({ success: true, data: employees });
  } catch (err) {
    next(err);
  }
});

router.post("/", employeeValidation, validate, async (req, res, next) => {
  try {
    const { employeeId, name, email, department } = req.body;
    const employee = await Employee.create({ employeeId, name, email, department });
    res.status(201).json({ success: true, data: employee, message: "Employee added" });
  } catch (err) {
    next(err);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const employee = await Employee.findByIdAndDelete(req.params.id);
    if (!employee) {
      return res.status(404).json({ success: false, message: "Employee not found" });
    }
    // clean up their attendance records too
    await Attendance.deleteMany({ employeeId: req.params.id });
    res.json({ success: true, message: "Employee deleted" });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
