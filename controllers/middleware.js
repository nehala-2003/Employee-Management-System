const json = require("jsonwebtoken");
const { login } = require('../models/login');

// Admin middleware
const isAdmin = async (req, res, next) => {
    const token = req.headers["token"];
    if (token) {
        try {
            const decode = json.verify(token, "your_jwt_secret");
            const user = await login.findOne({ _id: decode.userid, status: true });
            if (!user) {
                return res.status(401).json({ status: false, message: "invalid or expired token" });
            }
            if (user.role !== 'admin') {
                return res.status(401).json({ status: false, message: "invalid access" });
            }
            req.user = user;
            next();
        } catch {
            return res.status(401).json({ status: false, message: "invalid token" });
        }
    } else {
        return res.status(401).json({ status: false, message: "invalid token" });
    }
};

// HR middleware
const isHR = async (req, res, next) => {
    const token = req.headers["token"];
    if (token) {
        try {
            const decode = json.verify(token, "your_jwt_secret");
            const user = await login.findOne({ _id: decode.userid, status: true });
            if (!user) {
                return res.status(401).json({ status: false, message: "invalid or expired token" });
            }
            if (user.role !== 'hr') {
                return res.status(401).json({ status: false, message: "invalid access" });
            }
            req.user = user;
            next();
        } catch {
            return res.status(401).json({ status: false, message: "invalid token" });
        }
    } else {
        return res.status(401).json({ status: false, message: "invalid token" });
    }
};

// Employee middleware
const isEmployee = async (req, res, next) => {
    const token = req.headers["token"];
    if (token) {
        try {
            const decode = json.verify(token, "your_jwt_secret");
            const user = await login.findOne({ _id: decode.userid, status: true });
            if (!user) {
                return res.status(401).json({ status: false, message: "invalid or expired token" });
            }
            if (user.role !== 'employee') {
                return res.status(401).json({ status: false, message: "invalid access" });
            }
            req.user = user;
            next();
        } catch {
            return res.status(401).json({ status: false, message: "invalid token" });
        }
    } else {
        return res.status(401).json({ status: false, message: "invalid token" });
    }
};

module.exports = { isAdmin, isHR, isEmployee };