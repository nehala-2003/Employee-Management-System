const mongoose = require('mongoose');

const employeeSchema = new mongoose.Schema({
    name: { type: String },
    email: { type: String },
    phone: { type: Number },
    dob: { type: Date },
    department: { type: String },
    designation: { type: String },
    dateOfJoining: { type: Date },
    address: { type: String },
    status: { type: Boolean, default: true }
});

const Employee = mongoose.model('Employee', employeeSchema);
module.exports = { Employee };