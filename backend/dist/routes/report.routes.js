"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const report_controller_1 = __importDefault(require("../controllers/report.controller"));
const auth_middleware_1 = require("../middlewares/auth.middleware");
const authorize_middleware_1 = require("../middlewares/authorize.middleware");
const router = (0, express_1.Router)();
router.get("/sales", auth_middleware_1.authenticate, (0, authorize_middleware_1.authorize)(["Owner", "Manager"]), report_controller_1.default.getSalesReport);
router.get("/purchases", auth_middleware_1.authenticate, (0, authorize_middleware_1.authorize)(["Owner", "Manager"]), report_controller_1.default.getPurchaseReport);
router.get("/inventory", auth_middleware_1.authenticate, (0, authorize_middleware_1.authorize)(["Owner", "Manager"]), report_controller_1.default.getInventoryReport);
router.get("/dashboard", auth_middleware_1.authenticate, (0, authorize_middleware_1.authorize)(["Owner", "Manager"]), report_controller_1.default.getDashboardSummary);
router.get("/sales-trend", auth_middleware_1.authenticate, (0, authorize_middleware_1.authorize)(["Owner", "Manager"]), report_controller_1.default.getSalesTrend);
exports.default = router;
