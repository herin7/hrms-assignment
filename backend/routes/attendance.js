const express = require("express");
const { body } = require("express-validator");
const Attendance = require("../models/Attendance");
const Employee = require("../models/Employee");
const validate = require("../middleware/validate");

const router = express.Router();

const attendanceValidation = [
  body("employeeId").notEmpty().withMessage("Employee is required"),
  body("date").notEmpty().withMessage("Date is required"),
  body("status").isIn(["Present", "Absent"]).withMessage("Status must be Present or Absent"),
];

router.post("/", attendanceValidation, validate, async (req, res, next) => {
  try {
    const { employeeId, date, status } = req.body;

    const employee = await Employee.findById(employeeId);
    if (!employee) {
      return res.status(404).json({ success: false, message: "Employee not found" });
    }

    // upsert so re-marking the same day just updates the status
    const record = await Attendance.findOneAndUpdate(
      { employeeId, date },
      { status },
      { upsert: true, new: true }
    );

    res.status(201).json({ success: true, data: record, message: "Attendance marked" });
  } catch (err) {
    next(err);
  }
});

router.get("/", async (req, res, next) => {
  try {
    const { employeeId, date } = req.query;
    const filter = {};
    if (employeeId) filter.employeeId = employeeId;
    if (date) filter.date = date;

    const records = await Attendance.find(filter)
      .populate("employeeId", "name employeeId department")
      .sort({ date: -1 })
      .limit(200);

    res.json({ success: true, data: records });
  } catch (err) {
    next(err);
  }
});

router.get("/:employeeId", async (req, res, next) => {
  try {
    const records = await Attendance.find({ employeeId: req.params.employeeId })
      .sort({ date: -1 });

    const presentDays = records.filter((r) => r.status === "Present").length;

    res.json({ success: true, data: records, presentDays });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
