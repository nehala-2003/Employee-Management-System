const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
    recipientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', default: null }, // null for public notifications
    title: { type: String, required: true },
    message: { type: String, required: true },
    type: { 
        type: String, 
        enum: [
            'public',           // For public/company-wide notifications
            'leave-status',     // For leave approved/rejected
            'payroll',          // For payroll entry
            'holiday',          // For public holidays
            'general'           // For other general notifications
        ], 
        default: 'general' 
    },
    relatedLeaveId: { type: mongoose.Schema.Types.ObjectId, ref: 'Leave', default: null },
    relatedPayrollId: { type: mongoose.Schema.Types.ObjectId, ref: 'Payroll', default: null },
    createdAt: { type: Date, default: Date.now }
});

const Notification = mongoose.model('Notification', notificationSchema);
module.exports = { Notification };