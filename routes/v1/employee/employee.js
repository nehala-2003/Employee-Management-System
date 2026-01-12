const express = require('express');
const router = express.Router(); 
const { Employee } = require('../../../models/employee');
const { isEmployee } = require('../../../controllers/middleware');

const validateName = (name) => /^[A-Za-z\s]+$/.test(name);
const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
const validatePhoneNo = (phone) => /^[0-9]{10}$/.test(phone);
const { Attendance } = require('../../../models/attendance');
const { Leave } = require('../../../models/leave');
const { Payroll } = require('../../../models/payroll');
const { Notification } = require('../../../models/notification');

// Create employee profile 
router.post('/v1/employee/profile', isEmployee, async (req, res) => {
    try {
        const { name, phone, dob, department, designation, dateOfJoining, address } = req.body;
        const email = req.user.email; 

        if (!name || !email || !phone) {
            return res.status(400).json({ status: false, message: "Name, email, and phone are required" });
        }
        if (!validateName(name)) {
            return res.status(400).json({ status: false, message: "Invalid name. Only letters and spaces allowed." });
        }
        if (!validateEmail(email)) {
            return res.status(400).json({ status: false, message: "Invalid email format." });
        }
        if (!validatePhoneNo(phone)) {
            return res.status(400).json({ status: false, message: "Invalid phone number. Must be 10 digits." });
        }

        const existing = await Employee.findOne({ email });
        if (existing) {
            return res.status(409).json({ status: false, message: "Employee with this email already exists" });
        }

        const employee = new Employee({
            name,
            email,
            phone,
            dob,
            department,
            designation,
            dateOfJoining,
            address
        });
        await employee.save();
        res.status(201).json({ status: true, message: "Employee profile created", employee });
    } catch (err) {
        res.status(500).json({ status: false, message: "Something went wrong" });
    }
});

// View own profile 
router.get('/v1/employee/profile', isEmployee, async (req, res) => {
    try {
        const employee = await Employee.findOne({ email: req.user.email });
        if (!employee) {
            return res.status(404).json({ status: false, message: "Profile not found" });
        }
        res.status(200).json({ status: true, employee });
    } catch (err) {
        res.status(500).json({ status: false, message: "Something went wrong" });
    }
});


// Update own employee profile
router.put('/v1/employee/profile', isEmployee, async (req, res) => {
    try {
        const { name, phone, dob, department, designation, dateOfJoining, address } = req.body;
        const email = req.user.email; 

        
        const updateData = {};
        if (name) {
            if (!validateName(name)) {
                return res.status(400).json({ status: false, message: "Invalid name. Only letters and spaces allowed." });
            }
            updateData.name = name;
        }
        if (phone) {
            if (!validatePhoneNo(phone)) {
                return res.status(400).json({ status: false, message: "Invalid phone number. Must be 10 digits." });
            }
            updateData.phone = phone;
        }
        if (dob) updateData.dob = dob;
        if (department) updateData.department = department;
        if (designation) updateData.designation = designation;
        if (dateOfJoining) updateData.dateOfJoining = dateOfJoining;
        if (address) updateData.address = address;

        const updatedEmployee = await Employee.findOneAndUpdate(
            { email },
            { $set: updateData },
            { new: true }
        );

        if (!updatedEmployee) {
            return res.status(404).json({ status: false, message: "Profile not found" });
        }

        res.status(200).json({ status: true, message: "Profile updated successfully", employee: updatedEmployee });
    } catch (err) {
        res.status(500).json({ status: false, message: "Something went wrong" });
    }
});


// View own attendance
router.get('/v1/employee/attendance', isEmployee, async (req, res) => {
    try {
      
        const employee = await Employee.findOne({ email: req.user.email });
        if (!employee) {
            return res.status(404).json({ status: false, message: "Employee profile not found" });
        }
       
        const attendance = await Attendance.find({ employeeId: employee._id }).sort({ date: -1 });
        res.status(200).json({ status: true, attendance });
    } catch (err) {
        res.status(500).json({ status: false, message: "Something went wrong" });
    }
});


// Apply for leave 
router.post('/v1/employee/leave', isEmployee, async (req, res) => {
    try {
        const { leaveType, from, to, reason } = req.body;

        
        const employee = await Employee.findOne({ email: req.user.email });
        if (!employee) {
            return res.status(404).json({ status: false, message: "Employee profile not found" });
        }

        if (!leaveType || !from || !to) {
            return res.status(400).json({ status: false, message: "leaveType, from, and to are required" });
        }

        const leave = new Leave({
            employeeId: employee._id,
            leaveType,
            from: new Date(from),
            to: new Date(to),
            reason
        });

        await leave.save();
        res.status(201).json({ status: true, message: "Leave application submitted", leave });
    } catch (err) {
        res.status(500).json({ status: false, message: "Something went wrong" });
    }
});
// View own leave requests 
router.get('/v1/employee/leave', isEmployee, async (req, res) => {
    try {
        
        const employee = await Employee.findOne({ email: req.user.email });
        if (!employee) {
            return res.status(404).json({ status: false, message: "Employee profile not found" });
        }
        
        const leaves = await Leave.find({ employeeId: employee._id }).sort({ from: -1 });
        res.status(200).json({ status: true, leaves });
    } catch (err) {
        res.status(500).json({ status: false, message: "Something went wrong" });
    }
});


// View own payroll records 
router.get('/v1/employee/payroll', isEmployee, async (req, res) => {
    try {
        const employee = await Employee.findOne({ email: req.user.email });
        if (!employee) {
            return res.status(404).json({ status: false, message: "Employee profile not found" });
        }
        
        const payrolls = await Payroll.find({ employeeId: employee._id }).sort({ paymentDate: -1 });
        res.status(200).json({ status: true, payrolls });
    } catch (err) {
        res.status(500).json({ status: false, message: "Something went wrong" });
    }
});
// View payslip for a specific month 
router.get('/v1/employee/payroll/:month', isEmployee, async (req, res) => {
    try {
      
        const employee = await Employee.findOne({ email: req.user.email });
        if (!employee) {
            return res.status(404).json({ status: false, message: "Employee profile not found" });
        }
        
        const payroll = await Payroll.findOne({ 
            employeeId: employee._id, 
            month: req.params.month 
        });
        if (!payroll) {
            return res.status(404).json({ status: false, message: "Payslip not found for this month" });
        }
        res.status(200).json({ status: true, payroll });
    } catch (err) {
        res.status(500).json({ status: false, message: "Something went wrong" });
    }
});


// View all notifications 
router.get('/v1/employee/notifications', isEmployee, async (req, res) => {
    try {
        
        const employee = await Employee.findOne({ email: req.user.email });
        if (!employee) {
            return res.status(404).json({ status: false, message: "Employee profile not found" });
        }
     
        const notifications = await Notification.find({
            $or: [
                { recipientId: employee._id },
                { recipientId: null }
            ]
        }).sort({ createdAt: -1 });
        res.status(200).json({ status: true, notifications });
    } catch (err) {
        res.status(500).json({ status: false, message: "Something went wrong" });
    }
});
module.exports = router;