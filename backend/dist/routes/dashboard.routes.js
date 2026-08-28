"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const dashboard_controller_1 = __importDefault(require("../controllers/dashboard.controller"));
const auth_middleware_1 = require("../middlewares/auth.middleware");
const authorize_middleware_1 = require("../middlewares/authorize.middleware");
const router = (0, express_1.Router)();
router.get("/", dashboard_controller_1.default.getDashboardStats);
router.get("/low-stock", auth_middleware_1.authenticate, (0, authorize_middleware_1.authorize)(["OWNER", "MANAGER", "EMPLOYEE"]), dashboard_controller_1.default.getLowStockProducts);
router.get("/expiring-soon/count", auth_middleware_1.authenticate, (0, authorize_middleware_1.authorize)(["OWNER", "MANAGER", "EMPLOYEE"]), dashboard_controller_1.default.getExpiringSoonCount);
router.get("/recent-activity", auth_middleware_1.authenticate, (0, authorize_middleware_1.authorize)(["OWNER", "MANAGER", "EMPLOYEE"]), dashboard_controller_1.default.getRecentActivity);
exports.default = router;
