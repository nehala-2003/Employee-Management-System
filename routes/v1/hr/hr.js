const express = require('express');
const router = express.Router();
const { Employee } = require('../../../models/employee');
const { isHR } = require('../../../controllers/middleware');
const { Leave } = require('../../../models/leave');
const { Payroll } = require('../../../models/payroll');
const { Notification } = require('../../../models/notification');

const validateName = (name) => /^[A-Za-z\s]+$/.test(name);
const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
const validatePhoneNo = (phone) => /^[0-9]{10}$/.test(phone);

// HR adds a new employee
router.post('/v1/employee', isHR, async (req, res) => {
    try {
        const { name, email, phone, dob, department, designation, dateOfJoining, address } = req.body;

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
        res.status(201).json({ status: true, message: "Employee added successfully", employee });
    } catch (err) {
        res.status(500).json({ status: false, message: "Something went wrong" });
    }
});
// Get all employees 
router.get('/v1/employee', isHR, async (req, res) => {
    try {
        const employees = await Employee.find();
        res.status(200).json({ status: true, employees });
    } catch (err) {
        res.status(500).json({ status: false, message: "Something went wrong" });
    }
});
// Get one employee 
router.get('/v1/employee/:id', isHR, async (req, res) => {
    try {
        const employee = await Employee.findById(req.params.id);
        if (!employee) {
            return res.status(404).json({ status: false, message: "Employee not found" });
        }
        res.status(200).json({ status: true, employee });
    } catch (err) {
        res.status(500).json({ status: false, message: "Something went wrong" });
    }
});
// Update employee 
router.put('/v1/employee/:id', isHR, async (req, res) => {
    try {
        const { name, email, phone, dob, department, designation, dateOfJoining, address } = req.body;

        const updateData = {};
        if (name) updateData.name = name;
        if (email) updateData.email = email;
        if (phone) updateData.phone = phone;
        if (dob) updateData.dob = dob;
        if (department) updateData.department = department;
        if (designation) updateData.designation = designation;
        if (dateOfJoining) updateData.dateOfJoining = dateOfJoining;
        if (address) updateData.address = address;

        const updatedEmployee = await Employee.findByIdAndUpdate(
            req.params.id,
            { $set: updateData },
            { new: true }
        );

        if (!updatedEmployee) {
            return res.status(404).json({ status: false, message: "Employee not found" });
        }

        res.status(200).json({ status: true, message: "Employee updated successfully", employee: updatedEmployee });
    } catch (err) {
        res.status(500).json({ status: false, message: "Something went wrong" });
    }
});
// Delete employee 
router.delete('/v1/employee/:id', isHR, async (req, res) => {
    try {
        const deletedEmployee = await Employee.findByIdAndDelete(req.params.id);
        if (!deletedEmployee) {
            return res.status(404).json({ status: false, message: "Employee not found" });
        }
        res.status(200).json({ status: true, message: "Employee deleted successfully" });
    } catch (err) {
        res.status(500).json({ status: false, message: "Something went wrong" });
    }
});
const { Attendance } = require('../../../models/attendance');

// Mark attendance for an employee 
router.post('/v1/attendance', isHR, async (req, res) => {
    try {
        const { employeeId, date, status } = req.body;

        if (!employeeId || !date || !status) {
            return res.status(400).json({ status: false, message: "employeeId, date, and status are required" });
        }
        if (!['Present', 'Absent', 'Leave'].includes(status)) {
            return res.status(400).json({ status: false, message: "Status must be Present, Absent, or Leave" });
        }

     
        const existing = await Attendance.findOne({ employeeId, date: new Date(date) });
        if (existing) {
            return res.status(409).json({ status: false, message: "Attendance already marked for this date" });
        }

        const attendance = new Attendance({
            employeeId,
            date: new Date(date),
            status
        });
        await attendance.save();
        res.status(201).json({ status: true, message: "Attendance marked", attendance });
    } catch (err) {
        res.status(500).json({ status: false, message: "Something went wrong" });
    }
});
// View attendance of a specific employee 
router.get('/v1/attendance/:employeeId', isHR, async (req, res) => {
    try {
        const attendance = await Attendance.find({ employeeId: req.params.employeeId }).sort({ date: -1 });
        res.status(200).json({ status: true, attendance });
    } catch (err) {
        res.status(500).json({ status: false, message: "Something went wrong" });
    }
});
// View attendance of all employees 
router.get('/v1/attendance', isHR, async (req, res) => {
    try {
        const attendance = await Attendance.find().populate('employeeId', 'name email');
        res.status(200).json({ status: true, attendance });
    } catch (err) {
        res.status(500).json({ status: false, message: "Something went wrong" });
    }
});


// Approve or reject leave 
router.put('/v1/leave/:leaveId', isHR, async (req, res) => {
    try {
        const { status } = req.body;
        if (!['Approved', 'Rejected'].includes(status)) {
            return res.status(400).json({ status: false, message: "Status must be 'Approved' or 'Rejected'" });
        }

        const leave = await Leave.findByIdAndUpdate(
            req.params.leaveId,
            { $set: { status } },
            { new: true }
        );

        if (!leave) {
            return res.status(404).json({ status: false, message: "Leave request not found" });
        }

        res.status(200).json({ status: true, message: `Leave ${status.toLowerCase()}`, leave });
    } catch (err) {
        res.status(500).json({ status: false, message: "Something went wrong" });
    }
});
// View all leave requests of all employees
router.get('/v1/leave', isHR, async (req, res) => {
    try {
        const leaves = await Leave.find().populate('employeeId', 'name email');
        res.status(200).json({ status: true, leaves });
    } catch (err) {
        res.status(500).json({ status: false, message: "Something went wrong" });
    }
});


// Create payroll entry 
router.post('/payroll', isHR, async (req, res) => {
    try {
        const { employeeId, salary, month, bonuses = 0, deductions = 0, paymentDate } = req.body;

        if (!employeeId || !salary || !month) {
            return res.status(400).json({ status: false, message: "employeeId, salary, and month are required" });
        }

        const netPay = salary + bonuses - deductions;

        const payroll = new Payroll({
            employeeId,
            salary,
            month,
            bonuses,
            deductions,
            netPay,
            paymentDate: paymentDate ? new Date(paymentDate) : undefined
        });

        await payroll.save();
        res.status(201).json({ status: true, message: "Payroll entry created", payroll });
    } catch (err) {
        res.status(500).json({ status: false, message: "Something went wrong" });
    }
});



// View all payroll entries 
router.get('/payroll', isHR, async (req, res) => {
    try {
        const payrolls = await Payroll.find().populate('employeeId', 'name email');
        res.status(200).json({ status: true, payrolls });
    } catch (err) {
        res.status(500).json({ status: false, message: "Something went wrong" });
    }
});
// Update payroll entry 
router.put('/payroll/:id', isHR, async (req, res) => {
    try {
        const { salary, month, bonuses, deductions, paymentDate } = req.body;

        let updateData = {};
        if (salary !== undefined) updateData.salary = salary;
        if (month !== undefined) updateData.month = month;
        if (bonuses !== undefined) updateData.bonuses = bonuses;
        if (deductions !== undefined) updateData.deductions = deductions;
        if (paymentDate !== undefined) updateData.paymentDate = new Date(paymentDate);

    
        if (
            salary !== undefined ||
            bonuses !== undefined ||
            deductions !== undefined
        ) {
          
            const current = await Payroll.findById(req.params.id);
            if (!current) {
                return res.status(404).json({ status: false, message: "Payroll entry not found" });
            }
            updateData.salary = updateData.salary !== undefined ? updateData.salary : current.salary;
            updateData.bonuses = updateData.bonuses !== undefined ? updateData.bonuses : current.bonuses;
            updateData.deductions = updateData.deductions !== undefined ? updateData.deductions : current.deductions;
            updateData.netPay = updateData.salary + updateData.bonuses - updateData.deductions;
        }

        const updatedPayroll = await Payroll.findByIdAndUpdate(
            req.params.id,
            { $set: updateData },
            { new: true }
        );

        if (!updatedPayroll) {
            return res.status(404).json({ status: false, message: "Payroll entry not found" });
        }

        res.status(200).json({ status: true, message: "Payroll entry updated", payroll: updatedPayroll });
    } catch (err) {
        res.status(500).json({ status: false, message: "Something went wrong" });
    }
});


// Send public/company-wide notification
router.post('/notification', isHR, async (req, res) => {
    try {
        const { title, message, type } = req.body;
        if (!title || !message) {
            return res.status(400).json({ status: false, message: "Title and message are required" });
        }
        const notification = new Notification({
            recipientId: null, // null for public notification
            title,
            message,
            type: type || 'public'
        });
        await notification.save();
        res.status(201).json({ status: true, message: "Public notification sent", notification });
    } catch (err) {
        res.status(500).json({ status: false, message: "Something went wrong" });
    }
});
// Send notification to a specific employee 
router.post('/notification/:employeeId', isHR, async (req, res) => {
    try {
        const { title, message, type, relatedLeaveId, relatedPayrollId } = req.body;
        const { employeeId } = req.params;

        if (!title || !message) {
            return res.status(400).json({ status: false, message: "Title and message are required" });
        }

        const notification = new Notification({
            recipientId: employeeId,
            title,
            message,
            type: type || 'general',
            relatedLeaveId: relatedLeaveId || null,
            relatedPayrollId: relatedPayrollId || null
        });

        await notification.save();
        res.status(201).json({ status: true, message: "Notification sent to employee", notification });
    } catch (err) {
        res.status(500).json({ status: false, message: "Something went wrong" });
    }
});
// View all notifications 
router.get('/notifications', isHR, async (req, res) => {
    try {
      
        const notifications = await Notification.find()
            .populate('recipientId', 'name email')
            .populate('relatedLeaveId')
            .populate('relatedPayrollId')
            .sort({ createdAt: -1 });
        res.status(200).json({ status: true, notifications });
    } catch (err) {
        res.status(500).json({ status: false, message: "Something went wrong" });
    }
});
module.exports = router;
