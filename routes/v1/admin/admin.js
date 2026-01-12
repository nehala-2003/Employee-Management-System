const express = require('express');
const router = express();
const json = require('jsonwebtoken');
const bcrypt = require('bcryptjs')
const { login } = require('../../../models/login');
const { token } = require('../../../models/token');
const validateName = (name) => /^[A-Za-z]+$/.test(name);
const validatePassword = (password) => /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?!.*(.)\1{2,}).{8,}$/.test(password);
const validatePhoneNo = (phone) => /^[0-9]{10}$/.test(phone); 
const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}(?:\.[^\s@]{2,})?$/.test(email) && !/(\.[^\s@]{2,}){2,}$/.test(email);
const { Employee } = require('../../../models/employee');
const { isAdmin } = require('../../../controllers/middleware');
const { Attendance } = require('../../../models/attendance'); 
const { Leave } = require('../../../models/leave'); 
const { Payroll } = require('../../../models/payroll'); 
const { Notification } = require('../../../models/notification'); 



router.post('/v1/admin/register', async (req, res) => {
    try {
        const { name, phone, email, password, role } = req.body;
        if (!email || !name || !password || !role || !phone) {
            return res.status(400).json({ status: false, message: "Enter valid data" });
        }
         if (!name || !validateName(name)) {
            return res.status(400).json({ status: false, message: "Invalid Name. Only letters are allowed." });
        }
        if (!phone || !validatePhoneNo(phone)) {
            return res.status(400).json({ status: false, message: "Invalid Phone Number. Must be 10 digits." });
        }
        if (!email || !validateEmail(email)) {
            return res.status(400).json({ status: false, message: "Invalid Email format." });
        }
        if (!password || !validatePassword(password)) {
            return res.status(400).json({ status: false, message: "Invalid Password. Must be at least 8 characters long, include at least 1 uppercase letter, 1 lowercase letter, and 1 number." });
        }
        const existingUser = await login.findOne({ email });
        if (existingUser) {
            return res.status(409).json({ status: false, message: "Email already registered" });
        }

        const hashpassword = await bcrypt.hash(password, 10);
        const newuser = new login({ name: name, phone: phone, email: email, password: hashpassword, role: role });  

        const jwt = json.sign(
            {
                userid: newuser._id, 
                role: newuser.role  
            },
            process.env.JWT_SECRET || 'your_jwt_secret', { expiresIn: '1h' }
        );
        const newToken = new token({
            loginid: newuser._id,
            token: jwt
        });
        await newuser.save();
        await newToken.save();
        res.status(201).json({status: true, message: "successfully"});
    }
    catch (err) {
        res.status(500).json({ status: false, message: "something went wrong" });  
    }
})
router.post('/v1/admin/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ status: false, message: "all fields are required" });
        }
        const user = await login.findOne({ email: email }); 
        if (!user) {
            return res.status(401).json({ status: false, message: "user not found" });
        }
        const ispasswordvalid = await bcrypt.compare(password, user.password); 
        if (!ispasswordvalid) {
            return res.status(401).json({ status: false, message: "invalid password" })
        }
        const jwt = json.sign(
            {
                userid: user._id,
                role: user.role
            },
            process.env.JWT_SECRET || 'your_jwt_secret', { expiresIn: '1h' }
        );
        const newToken = new token({
            loginid: user._id,
            token: jwt
        });
        await newToken.save();
        res.status(200).json({ status: true, message: "login successfull", token: jwt });
    }
    catch (err) {
        console.error('error during login:', err);
        res.status(500).json({ status: false, message: "something went wrong" }); 
    }
})




router.post('/v1/admin/add-hr', async (req, res) => {  //add hr
    try {
        const { name, phone, email, password } = req.body;
        const role = 'hr'; 
        if (!email || !name || !password || !phone) {
            return res.status(400).json({ status: false, message: "Enter valid data" });
        }
        if (!name || !validateName(name)) {
            return res.status(400).json({ status: false, message: "Invalid Name. Only letters are allowed." });
        }
        if (!phone || !validatePhoneNo(phone)) {
            return res.status(400).json({ status: false, message: "Invalid Phone Number. Must be 10 digits." });
        }
        if (!email || !validateEmail(email)) {
            return res.status(400).json({ status: false, message: "Invalid Email format." });
        }
        if (!password || !validatePassword(password)) {
            return res.status(400).json({ status: false, message: "Invalid Password. Must be at least 8 characters long, include at least 1 uppercase letter, 1 lowercase letter, and 1 number." });
        }
        const existingUser = await login.findOne({ email });
        if (existingUser) {
            return res.status(409).json({ status: false, message: "Email already registered" });
        }

        const hashpassword = await bcrypt.hash(password, 10);
        const newHR = new login({ name, phone, email, password: hashpassword, role });

        await newHR.save();
        res.status(201).json({ status: true, message: "HR added successfully" });
    } catch (err) {
        res.status(500).json({ status: false, message: "Something went wrong" });
    }
});


router.get('/v1/admin/hrs', async (req, res) => {  // View all HRs
    try {
        const hrs = await login.find({ role: 'hr' });
        res.status(200).json({ status: true, hrs });
    } catch (err) {
        res.status(500).json({ status: false, message: "Something went wrong" });
    }
});


router.put('/v1/admin/hr/:id', async (req, res) => { // Update HR 
    try {
        const { name, phone, email, password } = req.body;
        const updateData = {};

        if (name) {
            if (!validateName(name)) {
                return res.status(400).json({ status: false, message: "Invalid Name. Only letters are allowed." });
            }
            updateData.name = name;
        }
        if (phone) {
            if (!validatePhoneNo(phone)) {
                return res.status(400).json({ status: false, message: "Invalid Phone Number. Must be 10 digits." });
            }
            updateData.phone = phone;
        }
        if (email) {
            if (!validateEmail(email)) {
                return res.status(400).json({ status: false, message: "Invalid Email format." });
            }
            updateData.email = email;
        }
        if (password) {
            if (!validatePassword(password)) {
                return res.status(400).json({ status: false, message: "Invalid Password. Must be at least 8 characters long, include at least 1 uppercase letter, 1 lowercase letter, and 1 number." });
            }
            updateData.password = await bcrypt.hash(password, 10);
        }

        const updatedHR = await login.findOneAndUpdate(
            { _id: req.params.id, role: 'hr' },
            { $set: updateData },
            { new: true }
        );

        if (!updatedHR) {
            return res.status(404).json({ status: false, message: "HR not found" });
        }

        res.status(200).json({ status: true, message: "HR updated successfully", hr: updatedHR });
    } catch (err) {
        res.status(500).json({ status: false, message: "Something went wrong" });
    }
});


router.delete('/v1/admin/hr/:id', async (req, res) => {    // Delete HR
    try {
        const deletedHR = await login.findOneAndDelete({ _id: req.params.id, role: 'hr' });
        if (!deletedHR) {
            return res.status(404).json({ status: false, message: "HR not found" });
        }
        res.status(200).json({ status: true, message: "HR deleted successfully" });
    } catch (err) {
        res.status(500).json({ status: false, message: "Something went wrong" });
    }
});



// View all employee records
router.get('/v1/admin/employees', async (req, res) => {
    try {
        const employees = await Employee.find();
        res.status(200).json({ status: true, employees });
    } catch (err) {
        res.status(500).json({ status: false, message: "Something went wrong" });
    }
});
// View all attendance records
router.get('/v1/admin/attendance', async (req, res) => {
    try {
        const attendance = await Attendance.find().populate('employeeId', 'name email');
        res.status(200).json({ status: true, attendance });
    } catch (err) {
        res.status(500).json({ status: false, message: "Something went wrong" });
    }
});


// View all leave requests
router.get('/v1/admin/leaves', async (req, res) => {
    try {
        const leaves = await Leave.find().populate('employeeId', 'name email');
        res.status(200).json({ status: true, leaves });
    } catch (err) {
        res.status(500).json({ status: false, message: "Something went wrong" });
    }
});


// View all payroll records
router.get('/v1/admin/payrolls', async (req, res) => {
    try {
        const payrolls = await Payroll.find().populate('employeeId', 'name email');
        res.status(200).json({ status: true, payrolls });
    } catch (err) {
        res.status(500).json({ status: false, message: "Something went wrong" });
    }
});


// View all notifications
router.get('/v1/admin/notifications', async (req, res) => {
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