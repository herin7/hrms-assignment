const express = require("express");
const Employee = require("../models/Employee");
const Attendance = require("../models/Attendance");

const router = express.Router();

router.get("/", async (req, res, next) => {
  try {
    const today = new Date().toISOString().split("T")[0];

    const [totalEmployees, presentToday, absentToday, recentAttendance] = await Promise.all([
      Employee.countDocuments(),
      Attendance.countDocuments({ date: today, status: "Present" }),
      Attendance.countDocuments({ date: today, status: "Absent" }),
      Attendance.find()
        .populate("employeeId", "name employeeId department")
        .sort({ createdAt: -1 })
        .limit(10),
    ]);

    res.json({
      success: true,
      data: { totalEmployees, presentToday, absentToday, recentAttendance },
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
