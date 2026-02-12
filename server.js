// server.js
const express = require("express");
const bodyParser = require("body-parser");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(bodyParser.json());

// ✅ MongoDB Connection
mongoose.connect("mongodb://localhost:27017/attendance", {
    useNewUrlParser: true,
    useUnifiedTopology: true
}).then(() => console.log("✅ MongoDB Connected"))
  .catch(err => console.log("❌ DB Error:", err));

// ✅ Student Schema (RR Institute IT 3rd Year Students)
const StudentSchema = new mongoose.Schema({
    name: String,
    roll: String,
    batch: String   // e.g. "IT-3rd"
});

const AttendanceSchema = new mongoose.Schema({
    name: String,
    roll: String,
    time: String
});

const Student = mongoose.model("Student", StudentSchema);
const Attendance = mongoose.model("Attendance", AttendanceSchema);

// ✅ Insert RR Institute IT-3rd Year Sample Students (including Ashish)
async function insertRRInstituteStudents() {
    const count = await Student.countDocuments();
    if (count === 0) {
        await Student.insertMany([
            { name: "Ashish Kumar", roll: "IT3005", batch: "IT-3rd" },
            { name: "Rahul Kumar", roll: "IT3001", batch: "IT-3rd" },
            { name: "Priya Singh", roll: "IT3002", batch: "IT-3rd" },
            { name: "Aman Verma", roll: "IT3003", batch: "IT-3rd" },
            { name: "Neha Gupta", roll: "IT3004", batch: "IT-3rd" }
        ]);
        console.log("✅ RR Institute IT-3rd Year students inserted");
    }
}
insertRRInstituteStudents();

// ✅ Route: Verify QR
app.post("/verifyQR", async (req, res) => {
    const { name, roll } = req.body;
    try {
        const student = await Student.findOne({ name, roll, batch: "IT-3rd" });
        if (!student) {
            return res.json({ status: "unknown" });
        }
        return res.json({ status: "valid", student });
    } catch (err) {
        res.status(500).json({ error: "Server error" });
    }
});

// ✅ Route: Mark Attendance
app.post("/markAttendance", async (req, res) => {
    const { name, roll } = req.body;
    try {
        const time = new Date().toLocaleTimeString();
        const record = new Attendance({ name, roll, time });
        await record.save();
        res.json({ status: "success", record });
    } catch (err) {
        res.status(500).json({ error: "Server error" });
    }
});

// ✅ Frontend Logic (QR Verify + Continue + Attendance Mark)
// तुम इसे अपने script.js में डाल सकते हो
function processQR(data) {
    try {
        let info = JSON.parse(data);

        // Backend verify call
        fetch("http://localhost:5000/verifyQR", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(info)
        })
        .then(res => res.json())
        .then(result => {
            if (result.status === "valid") {
                // ✅ Show Continue Option
                if (confirm("Student verified! Do you want to continue?")) {
                    // Attendance mark
                    fetch("http://localhost:5000/markAttendance", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify(info)
                    })
                    .then(res => res.json())
                    .then(att => {
                        alert("Attendance marked for " + att.record.name + 
                              " (" + att.record.roll + ") at " + att.record.time);
                    });
                }
            } else {
                alert("Unknown person!");
            }
        });

    } catch (e) {
        alert("Invalid QR Code!");
    }
}

// ✅ Start Server
const PORT = 5000;
app.listen(PORT, () => console.log(`🚀 Server running at http://localhost:${PORT}`));