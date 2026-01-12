const mongoose = require('mongoose');

const payrollSchema = new mongoose.Schema({
    employeeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
    salary: { type: Number, required: true },
    month: { type: String, required: true }, 
    bonuses: { type: Number, default: 0 },
    deductions: { type: Number, default: 0 },
    netPay: { type: Number, required: true },
    paymentDate: { type: Date, default: Date.now }
});

const Payroll = mongoose.model('Payroll', payrollSchema);
module.exports = { Payroll };